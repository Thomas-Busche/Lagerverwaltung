import { NotificationsService } from "./notifications.service";

jest.mock("../logging/services/logging.service", () => ({ LoggingService: class {} }));
jest.mock("web-push", () => ({
  setVapidDetails: jest.fn(),
  generateVAPIDKeys: jest.fn(),
  sendNotification: jest.fn(),
}));

const subscription = (endpoint: string) => ({ endpoint, keys: { p256dh: "p", auth: "a" } });

function createService(initial: Record<string, string>) {
  const store = new Map(Object.entries(initial));
  const loggingService = {
    getConfig: jest.fn((key: string) => Promise.resolve(store.get(key) ?? null)),
    setConfig: jest.fn((key: string, value: string) => {
      store.set(key, value);
      return Promise.resolve();
    }),
    findConfigsByKeyPrefix: jest.fn((prefix: string) =>
      Promise.resolve([...store.entries()].filter(([key]) => key.startsWith(prefix)).map(([key, value]) => ({ key, value }))),
    ),
  };
  process.env.VAPID_PUBLIC_KEY = "pub";
  process.env.VAPID_PRIVATE_KEY = "priv";
  const service = new NotificationsService(loggingService as never);
  const endpointsOf = (userId: string) =>
    (JSON.parse(store.get(`push.subscription.${userId}`) ?? "[]") as { endpoint: string }[]).map((s) => s.endpoint);
  return { service, endpointsOf };
}

describe("NotificationsService device ownership", () => {
  afterAll(() => {
    delete process.env.VAPID_PUBLIC_KEY;
    delete process.env.VAPID_PRIVATE_KEY;
  });

  it("moves a shared device to the user who subscribes last", async () => {
    const { service, endpointsOf } = createService({
      "push.subscription.tech": JSON.stringify([subscription("https://push/phone"), subscription("https://push/own")]),
    });

    await service.saveSubscription("other-tech", subscription("https://push/phone"));

    expect(endpointsOf("tech")).toEqual(["https://push/own"]);
    expect(endpointsOf("other-tech")).toEqual(["https://push/phone"]);
  });

  it("removes a device from every user when it is released", async () => {
    const { service, endpointsOf } = createService({
      "push.subscription.tech": JSON.stringify([subscription("https://push/phone")]),
    });

    await service.removeEndpoint("https://push/phone");

    expect(endpointsOf("tech")).toEqual([]);
  });
});
