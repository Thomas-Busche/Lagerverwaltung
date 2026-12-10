import { unregisterPushEndpoint } from "./api";
import useNotificationStore from "../store/useNotificationStore";
import useRestockStore from "../store/useRestockStore";

// Several people can use one device (e.g. the Tonerlager PC after a technician tested there).
// Everything the app keeps per device must belong to the user who is signed in now, otherwise
// one warehouse sees the other warehouse's or a technician's data and notifications.

const DEVICE_OWNER_KEY = "lv-device-data-owner";
// Must match the cache names in sw.js.
const USER_DATA_CACHE_PREFIXES = ["kfz-offline-data-", "kfz-api-"];
const USER_LOCAL_STORAGE_PREFIXES = ["lv-dashboard-stock-"];

interface DeviceUser {
  id: string;
  vehicleId?: string | null;
}

async function clearServiceWorkerDataCaches(): Promise<void> {
  if (typeof caches === "undefined") return;
  const names = await caches.keys();
  await Promise.all(
    names
      .filter((name) => USER_DATA_CACHE_PREFIXES.some((prefix) => name.startsWith(prefix)))
      .map((name) => caches.delete(name)),
  );
}

function clearUserLocalStorage(): void {
  Object.keys(localStorage)
    .filter((key) => USER_LOCAL_STORAGE_PREFIXES.some((prefix) => key.startsWith(prefix)))
    .forEach((key) => localStorage.removeItem(key));
}

/** Restock pushes are only for technicians; any other user must not get them on this device. */
async function detachPushFromDevice(): Promise<void> {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) return;
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  if (!subscription) return;
  const { endpoint } = subscription;
  // Local unsubscribe first: it works offline, and the server drops a dead endpoint on the next push anyway.
  await subscription.unsubscribe();
  await unregisterPushEndpoint(endpoint);
}

async function clearPreviousUserData(): Promise<void> {
  useNotificationStore.getState().clearAll();
  useRestockStore.getState().reset();
  clearUserLocalStorage();
  await clearServiceWorkerDataCaches();
}

export async function claimDeviceForUser(user: DeviceUser): Promise<void> {
  const previousOwner = localStorage.getItem(DEVICE_OWNER_KEY);
  // Without a recorded owner (first start after this update) a technician keeps the offline
  // cache he may need right now; office and warehouse devices are cleared once.
  const mustClear = previousOwner ? previousOwner !== user.id : !user.vehicleId;
  localStorage.setItem(DEVICE_OWNER_KEY, user.id);

  if (mustClear) {
    try {
      await clearPreviousUserData();
    } catch (error) {
      console.warn("[Device] Daten des vorherigen Benutzers konnten nicht entfernt werden:", error);
    }
  }

  if (!user.vehicleId) {
    try {
      await detachPushFromDevice();
    } catch (error) {
      console.warn("[Device] Push-Abmeldung fehlgeschlagen:", error);
    }
  }
}
