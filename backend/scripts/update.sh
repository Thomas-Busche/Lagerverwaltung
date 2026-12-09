#!/bin/sh
# =============================================================
# Lagerverwaltung – Update Helper Script
# Laeuft innerhalb eines Sibling-Containers mit Docker-Socket-Zugriff.
# Wird vom Backend automatisch ausgefuehrt wenn ein In-App-Update
# eingespielt wird.
# =============================================================

set -e

PROJECT_PATH="$1"
PROJECT_NAME="${COMPOSE_PROJECT_NAME:-lagerverwaltung}"
COMPOSE_FILE="${PROJECT_PATH}/docker-compose.main.yml"

log() { echo "[update] $*"; }

log "================================================="
log "Lagerverwaltung Update Helper gestartet"
log "Pfad:    ${PROJECT_PATH}"
log "Projekt: ${PROJECT_NAME}"
log "Datei:   ${COMPOSE_FILE}"
log "================================================="

# ── Compose-Befehl ermitteln (v2 hat Vorrang) ──────────────────
DC=""
if docker compose version >/dev/null 2>&1; then
    DC="docker compose"
    log "docker compose v2 erkannt"
elif docker-compose --version >/dev/null 2>&1; then
    DC="docker-compose"
    log "docker-compose v1 erkannt"
else
    log "FEHLER: Weder 'docker compose' noch 'docker-compose' verfuegbar!"
    exit 1
fi

# ── Compose-Datei pruefen ─────────────────────────────────────
if [ ! -f "${COMPOSE_FILE}" ]; then
    log "FEHLER: Compose-Datei nicht gefunden: ${COMPOSE_FILE}"
    log "Verzeichnisinhalt:"
    ls -la "${PROJECT_PATH}" 2>/dev/null || log "(Verzeichnis nicht lesbar)"
    exit 1
fi
log "Compose-Datei gefunden."

# ── Neue Images laden ──────────────────────────────────────────
# Laeuft hier im Helper (als root), nicht im Backend: Das Backend laeuft als
# uid 1001 und darf den Projektordner auf dem Host oft nicht lesen.
# Nur backend und frontend - mysql/caddy aendern sich mit einem Release nicht.
log "Lade neue Images fuer backend und frontend..."
if ! ${DC} \
    -p "${PROJECT_NAME}" \
    -f "${COMPOSE_FILE}" \
    --project-directory "${PROJECT_PATH}" \
    pull backend frontend \
    2>&1; then
    log "FEHLER: Download der Images fehlgeschlagen."
    exit 1
fi
log "Images bereit."

# ── Container neu starten ─────────────────────────────────────
# Nur backend und frontend neu erstellen (--no-deps): Nur deren Images aendern
# sich mit einem Release. Frueher lief "up -d --force-recreate" fuer alle
# Dienste und erstellte dabei auch den socket-proxy neu, ueber den dieser
# Helper selbst mit Docker spricht - das brach das Update mittendrin ab.
# Auch ohne --force-recreate kann eine andere Compose-Version im Container
# den Proxy als "geaendert" ansehen, darum werden die Dienste explizit genannt.
log "Starte backend und frontend mit den neuen Images neu..."

UP_OK=0
for ATTEMPT in 1 2 3; do
    if ${DC} \
        -p "${PROJECT_NAME}" \
        -f "${COMPOSE_FILE}" \
        --project-directory "${PROJECT_PATH}" \
        up -d \
        --no-deps \
        backend frontend \
        2>&1; then
        UP_OK=1
        break
    fi
    log "Versuch ${ATTEMPT} fehlgeschlagen, neuer Versuch in 5 Sekunden..."
    sleep 5
done

if [ "${UP_OK}" = "1" ]; then
    log "Alle Container erfolgreich neu gestartet."
else
    log "FEHLER: 'up -d' schlug dreimal fehl."
    log "Versuche Fallback: direkten 'docker restart' fuer jeden Container..."

    # Fallback: Container einzeln per docker restart neu starten
    # Benennung: <projektname>-<service>-1 (docker compose v2) oder <projektname>_<service>_1 (v1)
    for SERVICE in backend frontend caddy; do
        for CNAME in \
            "${PROJECT_NAME}-${SERVICE}-1" \
            "${PROJECT_NAME}_${SERVICE}_1" \
            "lager-${SERVICE}"; do
            if docker inspect "${CNAME}" >/dev/null 2>&1; then
                log "Starte ${CNAME} neu..."
                docker restart "${CNAME}" && break
            fi
        done
    done
    log "Fallback abgeschlossen."
    exit 1
fi

log "================================================="
log "Update Helper fertig."
log "================================================="
