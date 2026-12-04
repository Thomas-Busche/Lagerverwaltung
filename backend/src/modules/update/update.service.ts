import { spawn } from "child_process";
import { access, constants } from "fs/promises";
import * as https from "https";
import { hostname } from "os";
import { dirname, join } from "path";

import { Injectable, Logger } from "@nestjs/common";

export type UpdatePhase =
  | "idle"
  | "starting"
  | "pulling"
  | "restarting"
  | "done"
  | "error";

export interface UpdateStatus {
  currentVersion: string;
  latestVersion: string | null;
  updateAvailable: boolean;
  lastChecked: Date | null;
  checking: boolean;
  error: string | null;
  updateRunning: boolean;
  updatePhase: UpdatePhase;
  updateStartedAt: Date | null;
  updateLog: string[];
  /** Error of the last update run. Kept apart from `error` (version check) so a re-check does not hide it. */
  updateError: string | null;
  instanceId: string; // Ändert sich bei jedem Neustart des Backends → Frontend erkennt Neustart
}

const REDIRECT_HOSTS = new Set(["api.github.com", "raw.githubusercontent.com"]);

@Injectable()
export class UpdateService {
  private readonly logger = new Logger(UpdateService.name);
  private readonly GITHUB_REPO = "Thomas-Busche/Lagerverwaltung";
  private readonly CACHE_TTL = 5 * 60 * 1000;

  private cachedStatus: UpdateStatus;
  private lastCheckTime = 0;

  constructor() {
    const currentVersion = process.env.APP_VERSION || "dev";
    const instanceId = Math.random().toString(36).substring(2, 9);
    this.cachedStatus = {
      currentVersion,
      latestVersion: null,
      updateAvailable: false,
      lastChecked: null,
      checking: false,
      error: null,
      updateRunning: false,
      updatePhase: "idle",
      updateStartedAt: null,
      updateLog: [],
      updateError: null,
      instanceId,
    };
  }

  async getStatus(forceRefresh = false): Promise<UpdateStatus> {
    const now = Date.now();
    if (!forceRefresh && now - this.lastCheckTime < this.CACHE_TTL) {
      return this.cachedStatus;
    }

    this.cachedStatus = { ...this.cachedStatus, checking: true, error: null };
    try {
      const latestVersion = await this.fetchLatestTag();
      const current = this.cachedStatus.currentVersion;
      const updateAvailable = current === "dev" || latestVersion !== current;
      this.cachedStatus = {
        ...this.cachedStatus,
        latestVersion,
        updateAvailable,
        lastChecked: new Date(),
        checking: false,
        error: null,
      };
      this.lastCheckTime = now;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      this.cachedStatus = {
        ...this.cachedStatus,
        checking: false,
        error: message || "Unbekannter Fehler beim Update-Check",
      };
    }
    return this.cachedStatus;
  }

  async getChangelog(): Promise<string> {
    const response = await this.httpsGet(
      "raw.githubusercontent.com",
      `/${this.GITHUB_REPO}/master/CHANGELOG.md`,
      {},
      8000,
      "Changelog-Abruf Timeout",
    );
    return response.status === 404 ? "Kein Changelog verfügbar." : response.body;
  }

  /**
   * GET with a bounded number of redirects. GitHub answers 301 for renamed or moved
   * repositories, which made the tag lookup report "no tags" after the repo moved.
   * Redirects are only followed to the two GitHub hosts this service talks to.
   */
  private httpsGet(
    host: string,
    path: string,
    headers: Record<string, string>,
    timeoutMs: number,
    timeoutMessage: string,
    redirectsLeft = 3,
  ): Promise<{ status: number; body: string }> {
    return new Promise((resolve, reject) => {
      const req = https.get(
        { hostname: host, path, headers: { "User-Agent": "Lagerverwaltung-Update-Check/1.0", ...headers } },
        (res) => {
          const status = res.statusCode ?? 0;
          const location = res.headers.location;
          if ([301, 302, 307, 308].includes(status) && location) {
            res.resume();
            let target: URL;
            try {
              target = new URL(location, `https://${host}`);
            } catch {
              reject(new Error("Ungültige Weiterleitung von GitHub"));
              return;
            }
            if (redirectsLeft <= 0 || target.protocol !== "https:" || !REDIRECT_HOSTS.has(target.hostname)) {
              reject(new Error("Unerwartete Weiterleitung von GitHub"));
              return;
            }
            resolve(
              this.httpsGet(target.hostname, `${target.pathname}${target.search}`, headers, timeoutMs, timeoutMessage, redirectsLeft - 1),
            );
            return;
          }
          let body = "";
          res.on("data", (chunk) => (body += chunk));
          res.on("end", () => resolve({ status, body }));
        },
      );
      req.on("error", reject);
      req.setTimeout(timeoutMs, () => {
        req.destroy();
        reject(new Error(timeoutMessage));
      });
    });
  }

  applyUpdate(): { message: string } {
    if (this.cachedStatus.updateRunning) {
      return { message: "Update läuft bereits." };
    }

    const projectName = process.env.COMPOSE_PROJECT_NAME || "lagerverwaltung";

    this.cachedStatus = {
      ...this.cachedStatus,
      updateRunning: true,
      updatePhase: "starting",
      updateStartedAt: new Date(),
      updateLog: [],
      updateError: null,
    };
    this.addLog("Update gestartet…");

    // Sicherheits-Timeout nach 10 Minuten
    setTimeout(() => {
      if (this.cachedStatus.updateRunning) {
        this.logger.warn("Update-Timeout: Status wird zurückgesetzt");
        this.cachedStatus = {
          ...this.cachedStatus,
          updateRunning: false,
          updatePhase: "error",
          updateError: "Update-Timeout nach 10 Minuten – bitte manuell prüfen.",
        };
      }
    }, 10 * 60 * 1000);

    setImmediate(() => {
      void this.runUpdate(projectName);
    });

    return { message: "Update wird eingespielt. Die Container werden in Kürze neu gestartet." };
  }

  private failUpdate(message: string): void {
    this.addLog(`FEHLER: ${message}`);
    this.cachedStatus = {
      ...this.cachedStatus,
      updateRunning: false,
      updatePhase: "error",
      updateError: message,
    };
  }

  /**
   * Checks the two things that broke the in-app update silently before:
   * the compose files must be readable by the non-root app user, and the
   * socket proxy must allow the endpoints "docker compose up" needs.
   */
  private async preflight(): Promise<string | null> {
    const composeFile = process.env.COMPOSE_FILE_PATH || "/workspace/docker-compose.main.yml";
    try {
      await access(composeFile, constants.R_OK);
    } catch {
      return `Compose-Datei ${composeFile} ist im Container nicht lesbar. Im Projektordner auf dem Server prüfen, ob docker-compose.main.yml existiert und lesbar ist.`;
    }
    const envFile = join(dirname(composeFile), ".env");
    const envExists = await access(envFile, constants.F_OK).then(() => true, () => false);
    if (envExists && !(await access(envFile, constants.R_OK).then(() => true, () => false))) {
      return "Die .env im Projektordner ist für die App nicht lesbar (Container-Benutzer 1001). Auf dem Server im Projektordner ausführen: sudo chgrp 1001 .env && sudo chmod 640 .env (auf Synology vorher die Zugriffsliste entfernen: sudo synoacltool -del .env)";
    }
    for (const [cmd, name] of [["docker network ls -q", "NETWORKS"], ["docker volume ls -q", "VOLUMES"]] as const) {
      const { code, stderr } = await this.execShell(`${cmd} >/dev/null`);
      if (code !== 0) {
        if (/403|forbidden/i.test(stderr)) {
          return `Der Docker-Socket-Proxy verbietet ${name}. In docker-compose.main.yml beim Dienst socket-proxy NETWORKS: 1 und VOLUMES: 1 setzen, dann einmal von Hand aktualisieren (sudo docker compose -f docker-compose.main.yml pull && sudo docker compose -f docker-compose.main.yml up -d).`;
        }
        return `Docker ist aus dem Container nicht erreichbar (${cmd}): ${stderr.trim() || `Exit-Code ${code}`}`;
      }
    }
    return null;
  }

  private async runUpdate(projectName: string): Promise<void> {
    // ── Phase 1: Host-Pfad ermitteln ────────────────────────────
    this.addLog("Ermittle Host-Projektpfad…");
    const hostProjectPath = process.env.HOST_PROJECT_PATH || await this.getHostProjectPath();

    if (!hostProjectPath) {
      this.failUpdate("HOST_PROJECT_PATH nicht ermittelbar. Bitte HOST_PROJECT_PATH=/pfad/zum/projekt in .env setzen.");
      return;
    }
    this.addLog(`Host-Pfad: ${hostProjectPath}`);

    this.addLog("Prüfe Voraussetzungen…");
    const preflightError = await this.preflight();
    if (preflightError) {
      this.failUpdate(preflightError);
      return;
    }

    // ── Phase 2: Images pullen ───────────────────────────────────
    this.cachedStatus = { ...this.cachedStatus, updatePhase: "pulling" };
    this.addLog("Neue Images werden von GHCR heruntergeladen…");

    // Only the app images change with a release. Pulling every service also hit
    // Docker Hub for mysql/caddy and failed the whole update on its rate limit.
    const pullOk = await this.runCompose(
      hostProjectPath, projectName,
      ["pull", "backend", "frontend"],
      (line) => this.addLog(line),
    );

    if (!pullOk) {
      const reason = this.cachedStatus.updateLog.slice(-3).join(" · ");
      this.failUpdate(`Image-Pull fehlgeschlagen: ${reason}`);
      return;
    }
    this.addLog("Images bereit.");

    // ── Phase 3: Container neu starten ──────────────────────────
    this.cachedStatus = { ...this.cachedStatus, updatePhase: "restarting" };
    this.addLog("Starte Helper-Container für Neustart…");

    // Alten Helper-Container entfernen (verhindert Namenskonflikt)
    await this.execShell("docker rm -f lager-update-helper 2>/dev/null || true");

    // Helper-Container startet das eigentliche Compose-Up NACHDEM unser Prozess beendet ist.
    // Volume wird am GLEICHEN Pfad wie auf dem Host gemountet → relative Pfade im
    // Compose-File (./deploy/caddy/...) lösen sich korrekt zum Host-Pfad auf.
    // NIS2-002: Kein direkter Socket-Mount – DOCKER_HOST via Socket-Proxy weitergeben.
    const safePath = this.shellEscapePath(hostProjectPath);
    const dockerHost = process.env.DOCKER_HOST ?? "unix:///var/run/docker.sock";
    const { image: backendImage, network: helperNetwork } = await this.getOwnContainerInfo(projectName);
    this.addLog(`Helper: Image ${backendImage}, Netzwerk ${helperNetwork}`);
    // Kein --rm mehr: monitorHelperContainer() braucht den Container nach Ende
    // noch fuer "docker wait"/"docker logs" (Exit-Code + Ausgabe) und raeumt ihn
    // danach selbst per "docker rm -f" auf.
    const helperCmd = [
      "docker run -d",
      // Same network as the socket proxy, otherwise DOCKER_HOST does not resolve.
      `--network ${this.shellEscapePath(helperNetwork)}`,
      `-e DOCKER_HOST=${dockerHost}`,
      `-v ${safePath}:${safePath}:ro`,
      `-e COMPOSE_PROJECT_NAME=${projectName}`,
      "--name lager-update-helper",
      this.shellEscapePath(backendImage),
      `sh /app/update.sh ${safePath}`,
    ].join(" ");

    const { code: helperCode, stderr: helperErr } = await this.execShell(helperCmd);

    if (helperCode === 0) {
      this.addLog("Helper-Container gestartet. Container werden neu gestartet…");
      // Der Helper lief bislang komplett "fire-and-forget" (docker run -d) - seine
      // eigene Ausgabe (z.B. "Compose-Datei nicht gefunden" oder ein Permission-Fehler
      // beim Lesen des gemounteten Pfads) landete NIE im Update-Log, sondern verschwand
      // spurlos. Im Erfolgsfall wird dieser Prozess ohnehin gleich durch den
      // Backend-Neustart beendet, aber falls der Helper VOR dem eigentlichen Neustart
      // scheitert, macht das den echten Fehler jetzt sichtbar statt "kurz was, dann nichts".
      void this.monitorHelperContainer();
    } else {
      this.addLog(`Helper-Start fehlgeschlagen (Code ${helperCode}): ${helperErr.trim()}`);
      this.addLog("Fallback: Direkter detached Neustart…");
      const fallback = spawn("sh", ["-c",
        `sh /app/update.sh ${safePath}`,
      ], { detached: true, stdio: "ignore" });
      fallback.unref();
    }
  }

  /**
   * Sammelt die Ausgabe des detached Helper-Containers ein und traegt sie ins
   * Update-Log ein. Laeuft normalerweise ins Leere, weil der erfolgreiche
   * Helper genau diesen Prozess (Backend-Neustart) beendet - schlaegt der
   * Helper aber VOR dem Neustart fehl (z.B. Compose-Datei nicht lesbar,
   * fehlende Rechte auf den gemounteten Pfad), bleibt dieser Prozess am
   * Leben und kann den Fehler jetzt sauber melden statt ihn verschwinden
   * zu lassen.
   */
  private monitorHelperContainer(): Promise<void> {
    return new Promise((resolve) => {
      const logProcess = spawn("sh", ["-c", "docker logs -f lager-update-helper 2>&1"], {
        stdio: ["ignore", "pipe", "pipe"],
      });
      logProcess.stdout?.on("data", (d: Buffer) => {
        d.toString().split("\n").filter((l) => l.trim()).forEach((l) => this.addLog(`[helper] ${l}`));
      });
      logProcess.stderr?.on("data", (d: Buffer) => {
        d.toString().split("\n").filter((l) => l.trim()).forEach((l) => this.addLog(`[helper] ${l}`));
      });

      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        logProcess.kill();
        resolve();
      };

      const timeout = setTimeout(finish, 90_000);

      // "docker wait" blockiert bis der Container beendet ist und gibt dessen
      // Exit-Code auf STDOUT aus (nicht ueber den eigenen Prozess-Exit-Code!).
      const waitProcess = spawn("sh", ["-c", "docker wait lager-update-helper"], {
        stdio: ["ignore", "pipe", "ignore"],
      });
      let waitOutput = "";
      waitProcess.stdout?.on("data", (d: Buffer) => (waitOutput += d.toString()));
      waitProcess.on("close", () => {
        const exitCode = parseInt(waitOutput.trim(), 10);
        // Nur relevant, falls dieser Prozess ueberhaupt noch laeuft (= Neustart nie
        // erfolgt). Im Erfolgsfall ist dieser Node-Prozess laengst beendet worden,
        // bevor "docker wait" hier ueberhaupt zurueckkehren konnte.
        if (this.cachedStatus.updateRunning && Number.isFinite(exitCode) && exitCode !== 0) {
          this.addLog(`Helper-Container beendet mit Exit-Code ${exitCode} - Update fehlgeschlagen.`);
          this.cachedStatus = {
            ...this.cachedStatus,
            updateRunning: false,
            updatePhase: "error",
            updateError: `Helper-Container fehlgeschlagen (Exit-Code ${exitCode}). Siehe Update-Log für Details.`,
          };
        }
        void this.execShell("docker rm -f lager-update-helper 2>/dev/null || true");
        finish();
      });
      waitProcess.on("error", finish);
    });
  }

  /**
   * Führt einen Docker-Compose-Befehl aus. Erkennt automatisch ob
   * 'docker compose' (v2) oder 'docker-compose' (v1) verfügbar ist.
   */
  private runCompose(
    projectPath: string,
    projectName: string,
    args: string[],
    onLog?: (line: string) => void,
  ): Promise<boolean> {
    return new Promise((resolve) => {
      // Compose-Datei: Container-interner Pfad (via Volume-Mount /workspace)
      const composeFile = process.env.COMPOSE_FILE_PATH || `/workspace/docker-compose.main.yml`;

      // Beim Pull kein --project-directory nötig (keine relativen Pfade relevant)
      // Beim Up/Down: --project-directory setzen damit ./deploy/caddy korrekt aufgelöst wird
      const needsProjectDir = args.some(a => ['up', 'down', 'restart'].includes(a));
      const projectDirFlag = needsProjectDir ? `--project-directory "${projectPath}"` : '';

      const detectCmd = `
        if docker compose version >/dev/null 2>&1; then
          DC="docker compose"
        elif docker-compose --version >/dev/null 2>&1; then
          DC="docker-compose"
        else
          echo "KEIN_COMPOSE" && exit 1
        fi
        echo "Compose-Befehl: $DC -p ${projectName} -f ${composeFile} ${projectDirFlag} ${args.join(' ')}"
        $DC -p "${projectName}" -f "${composeFile}" ${projectDirFlag} ${args.join(" ")} 2>&1
      `;

      const child = spawn("sh", ["-c", detectCmd], { stdio: ["ignore", "pipe", "pipe"] });

      child.stdout?.on("data", (d: Buffer) => {
        d.toString().split("\n").filter((l) => l.trim()).forEach((l) => onLog?.(l));
      });
      child.stderr?.on("data", (d: Buffer) => {
        d.toString().split("\n").filter((l) => l.trim()).forEach((l) => onLog?.(l));
      });

      child.on("close", (code) => {
        this.logger.log(`Compose ${args.join(" ")} exit=${code}`);
        resolve(code === 0);
      });
      child.on("error", (err) => {
        onLog?.(`Prozess-Fehler: ${err.message}`);
        resolve(false);
      });
    });
  }

  /** Escaped einen Pfad für sichere Verwendung in Single-Quote Shell-Argumenten. */
  private shellEscapePath(p: string): string {
    return `'${p.replace(/'/g, "'\\''")}'`;
  }

  /** Führt einen Shell-Befehl aus und gibt Exit-Code + stderr zurück. */
  private execShell(cmd: string): Promise<{ code: number; stderr: string }> {
    return new Promise((resolve) => {
      const child = spawn("sh", ["-c", cmd], { stdio: ["ignore", "pipe", "pipe"] });
      let stderr = "";
      child.stderr?.on("data", (d: Buffer) => (stderr += d.toString()));
      child.on("close", (code) => resolve({ code: code ?? 1, stderr }));
      child.on("error", (err) => resolve({ code: 1, stderr: err.message }));
    });
  }

  /**
   * Ermittelt den HOST-Pfad des Projektverzeichnisses automatisch über Docker-Labels.
   * docker-compose setzt com.docker.compose.project.working_dir auf den Host-Pfad.
   * Wird für den Sibling-Container-Volume-Mount benötigt.
   */
  private getHostProjectPath(): Promise<string | null> {
    return new Promise((resolve) => {
      const containerId = hostname();
      const child = spawn(
        "sh",
        [
          "-c",
          `docker inspect "${containerId}" --format '{{index .Config.Labels "com.docker.compose.project.working_dir"}}'`,
        ],
        { stdio: ["ignore", "pipe", "ignore"] },
      );
      let out = "";
      child.stdout?.on("data", (d: Buffer) => (out += d.toString()));
      child.on("close", () => {
        const path = out.trim();
        if (path) this.logger.log(`Host-Projektpfad auto-erkannt: ${path}`);
        else this.logger.warn("Host-Projektpfad konnte nicht via Docker-Labels ermittelt werden");
        resolve(path || null);
      });
      child.on("error", () => resolve(null));
    });
  }

  /**
   * Image and socket-proxy network of the running backend container. The helper
   * needs both: the same image (update.sh) and a network where the proxy resolves.
   */
  private async getOwnContainerInfo(projectName: string): Promise<{ image: string; network: string }> {
    const fallbackImage = process.env.BACKEND_IMAGE || "ghcr.io/thomas-busche/lagerverwaltung-backend:latest";
    const fallbackNetwork = `${projectName}_socket_proxy_net`;
    const out = await new Promise<string>((resolve) => {
      const child = spawn(
        "sh",
        ["-c", `docker inspect "${hostname()}" --format '{{.Config.Image}}|{{range $k, $v := .NetworkSettings.Networks}}{{$k}} {{end}}'`],
        { stdio: ["ignore", "pipe", "ignore"] },
      );
      let data = "";
      child.stdout?.on("data", (d: Buffer) => (data += d.toString()));
      child.on("close", () => resolve(data.trim()));
      child.on("error", () => resolve(""));
    });
    const [image, networkList = ""] = out.split("|");
    const networks = networkList.split(" ").filter(Boolean);
    return {
      image: image || fallbackImage,
      network: networks.find((n) => n.includes("socket_proxy")) ?? fallbackNetwork,
    };
  }

  private addLog(line: string): void {
    // Also to stdout, so "docker logs" shows the update even after the page is gone.
    this.logger.log(`[update] ${line}`);
    this.cachedStatus = {
      ...this.cachedStatus,
      updateLog: [...this.cachedStatus.updateLog.slice(-29), line],
    };
  }

  /** Neuesten Git-Tag = Versionsnummer */
  private async fetchLatestTag(): Promise<string> {
    const response = await this.httpsGet(
      "api.github.com",
      `/repos/${this.GITHUB_REPO}/tags`,
      { Accept: "application/vnd.github.v3+json" },
      10_000,
      "GitHub API Timeout",
    );

    let tags: Array<{ name: string }>;
    try {
      tags = JSON.parse(response.body) as Array<{ name: string }>;
    } catch {
      throw new Error("Ungültige GitHub-Antwort");
    }
    if (!Array.isArray(tags) || tags.length === 0) {
      // A non-array body is an API error (rate limit, moved repo), not an empty tag list.
      const reason = Array.isArray(tags) ? "Keine Tags im Repository gefunden" : `GitHub-Antwort ohne Tag-Liste (HTTP ${response.status})`;
      throw new Error(reason);
    }
    return tags[0].name.replace(/^v/, "");
  }
}
