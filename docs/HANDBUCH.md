# KFZ Lagerverwaltung – Benutzerhandbuch

**Version 4.10 · Stand: Dezember 2026**

---

## Inhaltsverzeichnis

0. [Installation & Ersteinrichtung](#0-installation--ersteinrichtung)
1. [Überblick](#1-überblick)
2. [Benutzerrollen](#2-benutzerrollen)
3. [Schnellbuchung](#3-schnellbuchung)
4. [Teile scannen (Fahrzeug-Scanner)](#4-teile-scannen-fahrzeug-scanner)
5. [Artikelverwaltung](#5-artikelverwaltung)
6. [Fahrzeuge & Bestand](#6-fahrzeuge--bestand)
7. [Bestellvorschläge & Einkauf](#7-bestellvorschläge--einkauf)
8. [Berichte & Analysen](#8-berichte--analysen)
9. [Inventur](#9-inventur)
10. [Lagerorte](#10-lagerorte)
11. [Lieferanten](#11-lieferanten)
12. [Backup & Wiederherstellung](#12-backup--wiederherstellung)
13. [Benutzerverwaltung & Zugriffssteuerung](#13-benutzerverwaltung--zugriffssteuerung)
14. [Einstellungen & Konfiguration](#14-einstellungen--konfiguration)
    - [14.5 Log-Archive](#145-log-archive-administration)
15. [Offline-Betrieb](#15-offline-betrieb)
16. [Häufige Fragen (FAQ)](#16-häufige-fragen-faq)

---

## 0. Installation & Ersteinrichtung

### Voraussetzungen

| Komponente | Mindestversion | Hinweis |
|------------|----------------|---------|
| Docker | 24+ | inkl. Docker Compose v2 |
| RAM | 2 GB | 4 GB empfohlen für NAS-Betrieb |
| Speicher | 5 GB | für Images, DB und Dateiablage |
| Netzwerk | LAN | HTTPS über selbstsigniertes Zertifikat (Caddy) |

> **Windows/Mac lokal:** Docker Desktop installieren. **Synology NAS:** Paket „Container Manager" im Paketcenter installieren.

---

### 0.1 Erstinstallation auf dem NAS (Synology)

1. **Projektdateien auf die NAS kopieren**

   Lade das Repository als ZIP von GitHub herunter und entpacke es auf der NAS, z.B. nach:
   ```
   /volume1/docker/Lagerverwaltung/
   ```

2. **Konfigurationsdatei anlegen**

   Im Projektverzeichnis liegt `.env.example`. Diese Datei kopieren und umbenennen:
   ```bash
   cp .env.example .env
   ```

3. **`.env` anpassen** – alle Werte mit `AENDERN_` **müssen** geändert werden:

   | Variable | Beschreibung | Beispiel |
   |----------|-------------|---------|
   | `MYSQL_ROOT_PASSWORD` | Root-Passwort MySQL (min. 20 Zeichen) | zufälliger String |
   | `MYSQL_USER` | DB-Benutzer | `lagerverwaltung` |
   | `MYSQL_PASSWORD` | DB-Passwort (min. 20 Zeichen) | zufälliger String |
   | `BACKEND_JWT_SECRET` | JWT-Signierungsschlüssel (min. 32 Zeichen) | `openssl rand -hex 32` |
   | `INVENTORY_HMAC_SECRET` | Inventur-Checksummen (min. 32 Zeichen) | `openssl rand -hex 32` |
   | `DEFAULT_ADMIN_PASSWORD` | **Pflicht in Production:** Initiales Admin-Passwort (min. 12 Zeichen). Das System startet ohne diesen Wert nicht. | sicheres Passwort |
   | `CADDY_HTTPS_PORT` | HTTPS-Port der App | `8443` |
   | `CADDY_HTTP_PORT` | HTTP-Port (Weiterleitung auf HTTPS) | `8080` |
   | `DB_POOL_SIZE` | Datenbankverbindungen im Pool (Standard: 80, ausreichend für 200 Techniker) | `80` |
   | `JWT_EXPIRES_IN` | Laufzeit der Sitzungs-Tokens (Standard: 15 Minuten, OWASP-Empfehlung) | `15m` |
   | `LOG_ARCHIVE_ENCRYPTION_KEY` | **Empfohlen:** Passphrase für AES-256-GCM-Verschlüsselung der Log-Archive (optional) | beliebiger String |
   | `PUPPETEER_DISABLE_SANDBOX` | Auf `true` setzen wenn Puppeteer im Container keine Sandbox nutzen darf (Synology) | `true` |

   > **Sicherheitshinweis (ab v4.3):** Das System startet ohne korrekt gesetztes `DEFAULT_ADMIN_PASSWORD` in Production-Umgebungen mit einem Fehler. Alle Secrets ohne gesetzten Wert in der `.env` führen ebenfalls zum Abbruch — es gibt keine unsicheren Standardwerte mehr.

   **Dateiablage-Pfade** (optional, aber empfohlen für NAS-Zugriff per SMB):
   ```env
   BACKUP_STORAGE_HOST_PATH=/volume1/docker/Lagerverwaltung/backups
   PURCHASE_ORDER_STORAGE_HOST_PATH=/volume1/docker/Lagerverwaltung/purchase-orders
   DELIVERY_NOTES_STORAGE_HOST_PATH=/volume1/docker/Lagerverwaltung/lieferscheine
   ITEM_IMAGE_STORAGE_HOST_PATH=/volume1/docker/Lagerverwaltung/item-images
   LOG_ARCHIVE_STORAGE_HOST_PATH=/volume1/docker/Lagerverwaltung/log-archives
   ```
   Wenn diese Pfade leer bleiben, verwendet Docker interne Named Volumes (Daten bleiben erhalten, aber nicht per SMB sichtbar).

4. **System starten**

   Per SSH auf der NAS:
   ```bash
   cd /volume1/docker/Lagerverwaltung
   sudo ./deploy/start.sh
   ```
   Das Skript startet alle Container, wartet auf MySQL und richtet die Datenbankstruktur automatisch ein.

5. **App aufrufen**

   Browser öffnen und die NAS-IP mit dem konfigurierten Port aufrufen:
   ```
   https://192.168.1.100:8443
   ```
   Beim ersten Aufruf erscheint eine Browser-Warnung wegen des selbstsignierten Zertifikats → „Erweitert → Trotzdem fortfahren" klicken.

6. **Erstkonfiguration im Browser**

   Beim allerersten Start erscheint der **Einrichtungsassistent**:
   - Administrator-Konto anlegen (Benutzername + sicheres Passwort)
   - Erste Niederlassung anlegen (Name, Standort-Code z.B. `HAN`)
   - Grundeinstellungen (Firmenname, E-Mail)

---

### 0.2 Lokale Installation (Entwicklung / Test)

```bash
git clone https://github.com/Thomas-Busche/Lagerverwaltung.git
cd Lagerverwaltung
cp .env.example .env
# .env nach Bedarf anpassen (Standard-Werte funktionieren lokal)
docker compose up -d --build
```

App erreichbar unter: `https://localhost:8443`

---

### 0.3 Update auf eine neue Version

1. Neue Dateien auf die NAS kopieren (ZIP von GitHub herunterladen und entpacken)
2. **`.env` beibehalten** – die bestehende Datei wird nicht überschrieben
3. Update-Skript ausführen:
   ```bash
   sudo ./deploy/start.sh
   ```
   Das Skript baut neue Images, führt Datenbankmigrationen aus und startet die Container neu. Vor jeder Migration wird **automatisch ein Backup** erstellt.

Alternativ kann das Update direkt über die Web-Oberfläche ausgelöst werden:  
**Administration → Wartung & Update → System aktualisieren** (nur für Super-Admins, ab v4.8)

> **Wichtig ab v4.8:** `docker-compose.main.yml` und `deploy/caddy/Caddyfile.main` gehören zusammen und müssen **immer gemeinsam** auf die NAS kopiert werden, nie nur eine der beiden Dateien.
>
> **Neu in v4.8:**
> - Der MySQL-Port 3306 wird nicht mehr auf dem NAS-Host veröffentlicht (Zugriff nur noch innerhalb des Docker-Netzes bzw. per `docker exec`).
> - phpMyAdmin startet nicht mehr automatisch. Bei Bedarf: `sudo docker compose -f docker-compose.main.yml --profile admin up -d phpmyadmin`, danach wieder stoppen.
> - Schlägt eine Datenbankmigration beim Start fehl, bricht der Start jetzt ab (statt mit halber Migration weiterzulaufen). Notfall-Ausnahme: Umgebungsvariable `ALLOW_START_ON_MIGRATION_FAILURE=true`.
> - Steht ein weiterer Proxy vor Caddy, muss `TRUST_PROXY_HOPS` entsprechend gesetzt werden (Standard: 1).

---

### 0.4 Container-Übersicht

| Container | Aufgabe | Port (intern) |
|-----------|---------|---------------|
| `caddy` | Reverse-Proxy, HTTPS-Termination | 80 / 443 |
| `backend` | NestJS API | 3000 |
| `frontend` | React App (nginx) | 80 |
| `mysql` | Datenbank (nur intern erreichbar, seit v4.8 nicht mehr am Host veröffentlicht) | 3306 |
| `phpmyadmin` | DB-Verwaltung, nur bei Bedarf (`--profile admin`, seit v4.8) | – |
| `socket-proxy` | Docker-Socket-Proxy (ab v4.3) – begrenzt Docker-API-Zugriff für In-App-Updates | 2375 (intern) |

> **Sicherheitshinweis:** Ab v4.3 kommuniziert der Backend-Container mit dem Docker-Daemon ausschließlich über den `socket-proxy`. Der direkte Socket-Mount (`/var/run/docker.sock`) wurde entfernt. Der Proxy erlaubt nur die für In-App-Updates notwendigen API-Endpunkte.

```bash
# Status prüfen
sudo docker compose ps

# Logs anzeigen
sudo docker compose logs -f backend

# Neustart (löst die meisten Probleme)
sudo ./deploy/start.sh
```

---

### 0.5 Datensicherung der Volumes

Alle persistenten Daten liegen in den konfigurierten Host-Pfaden (siehe Schritt 3) oder in Docker Named Volumes. Für ein vollständiges NAS-Backup reicht es, das Verzeichnis `/volume1/docker/Lagerverwaltung/` zu sichern.

Zusätzlich steht in der App unter **Administration → Backup** ein Datenbank-Backup als JSON oder SQL-Dump zur Verfügung.

---

## 1. Überblick

Die KFZ Lagerverwaltung ist eine webbasierte Plattform zur Verwaltung von Ersatzteilen im Fuhrpark. Kernfunktionen:

- **Lagerbestand** erfassen, buchen und in Echtzeit verfolgen
- **Bestellvorschläge** automatisch berechnen (Meldebestand, Soll-Bestand, Reichweitenprognose)
- **QR-/Barcode-Scanning** direkt im Browser (Kamera oder USB-Scanner)
- **Offline-fähig** – Buchungen werden lokal gespeichert und automatisch synchronisiert
- **Mehrere Niederlassungen** mit strikter Datentrennung
- **Rollen & Berechtigungen** – granulare Zugriffssteuerung pro Benutzer

---

## 2. Benutzerrollen

| Rolle | Kurzname | Typische Aufgabe |
|-------|----------|-----------------|
| Super-Administrator | SUPER_ADMIN | Systemweit alle Daten, Wartung, NL-Verwaltung |
| Manager | MANAGER | Niederlassungsleitung, Bestellungen, Berichte |
| Lagermitarbeiter | WAREHOUSE | Wareneingang, Schnellbuchung, Bestellvorschläge |
| Techniker | TECHNICIAN | Teile aus Fahrzeug entnehmen/einbuchen, eigene Codes pflegen |
| Nur-Lesen | VIEWER | Berichte und Bestände einsehen |

Zusätzlich zu Rollen können einzelne Berechtigungen pro Benutzer aktiviert oder entzogen werden (unter **Zugriffssteuerung → Benutzer-Overrides**).

---

## 3. Schnellbuchung

Die Schnellbuchung ist das zentrale Werkzeug für den täglichen Lagerbetrieb. Aufruf über den Menüpunkt **Schnellbuchung**.

### 3.1 Ablauf

1. **Vorgangsnummer eingeben** (oder scannen) – z.B. `LFS/461101/101574/400`
2. **Artikel scannen** – Barcode-Scanner, Kamera oder manuelle Eingabe (ab 2 Zeichen Freitextsuche)
3. Menge anpassen (Standard: 1)
4. Weitere Artikel scannen
5. **Übernehmen** – alle Artikel werden gleichzeitig gebucht

### 3.2 Buchungsarten

| Art | Beschreibung |
|-----|-------------|
| **Lagerentnahme** | Artikel geht raus (z.B. zum Kunden) – reduziert den Lagerbestand |
| **Wareneingang** | Artikel kommt rein (z.B. von Lieferant) – erhöht den Lagerbestand |

### 3.3 Sofort-Buchen

Checkbox „Sofort buchen" aktivieren: Jeder Scan wird sofort gebucht, die Liste wird nicht aufgebaut. Nützlich wenn nur ein Artikel pro Vorgang gebucht wird.

### 3.4 Duplikat-Warnung

Wenn ein Artikel gescannt wird und dieselbe Kundennummer (aus der Vorgangsnummer) innerhalb des konfigurierten Zeitraums denselben Artikel erhalten hat, erscheint eine **gelbe Warnmeldung** auf der Seite:

> ⚠ TB-FC330 – bereits an Kunde 461101 ausgebucht  
> 15.04.2026 · Vorgang: LFS/461101/89999/200 · 2 Stk.

Die Warnung blockiert **nicht** – der Scan-Ablauf läuft normal weiter. Die Warnung kann mit ✕ geschlossen werden.

**Konfiguration** (unter dem Workflow-Toggle auf der Schnellbuchungsseite):
- Toggle ein/aus
- Zeitraum: 1 / 2 / 3 / 6 / 12 Monate

Die Einstellung wird pro Benutzer gespeichert und gilt auf allen Geräten.

### 3.5 Echtzeit-Sync (PC ↔ Handy)

Ist derselbe Benutzer gleichzeitig auf PC und Handy eingeloggt, wird die Buchungsliste in Echtzeit synchronisiert. Ein Scan auf dem Handy erscheint sofort auf dem PC. „Übernehmen" und „Löschen" wirken auf allen Geräten.

### 3.6 Workflow-Einstellung

Toggle „Workflow" direkt im Formular:
- **EIN (Vorgangsnummer → Artikel):** Fokus liegt beim Start auf der Vorgangsnummer (z.B. Tonerlager)
- **AUS (Direkt Artikel):** Fokus liegt beim Start auf dem Barcode-Feld (z.B. Teilelager)

---

## 4. Teile scannen (Fahrzeug-Scanner)

Für Techniker, die Teile direkt vom Fahrzeug buchen. Aufruf unter **Mein Fahrzeug**.

- QR-/Barcode per Kamera scannen oder Code manuell eingeben
- Modus über den **Umschalter** im oberen Bereich wählen:

| Modus | Funktion |
|-------|----------|
| **Ausbuchen** | Artikel aus dem Fahrzeug entnehmen (Bestand sinkt) |
| **Einbuchen** | Artikel ins Fahrzeug einlegen (Bestand steigt) |
| **Bestand prüfen** | Nur Anzeige – kein Buchen. Zeigt aktuellen Fahrzeugbestand für den gescannten Artikel |

- Scanner starten → Modus „Bestand prüfen" → Code scannen → Bestand wird angezeigt (grün = vorhanden, rot = 0)
- Nicht gefundene Artikel können direkt angelegt werden
- Offline-fähig: Buchungen werden bei fehlender Verbindung lokal gespeichert

---

## 5. Artikelverwaltung

Aufruf unter **Artikel**.

### 5.1 Artikelfelder

| Feld | Beschreibung |
|------|-------------|
| **Artikelcode** | Primärer Code (Pflicht, niederlassungsweit eindeutig) |
| **Weitere Codes** | Alternative Codes/Barcodes (werden ebenfalls beim Scannen erkannt) |
| **Bezeichnung 1 / 2** | Beschreibung und optionaler Zusatz |
| **Hersteller** | Herstellername |
| **Warengruppe** | Produktkategorie |
| **Lagerort** | Primärer Lagerort (Regal/Fach) |
| **Soll-Bestand** | Ziel-Bestand nach Auffüllung |
| **Meldebestand** | Ab diesem Wert wird Nachbestellung ausgelöst |
| **Mindestbestand** | Sicherheitspuffer (Filter „Mindestbestand unterschritten") |
| **Verpackungseinheit** | Mindestbestellmenge (packSize) |
| **Bilder** | Fotos per Kamera oder Datei-Upload |

### 5.2 Import

- **CSV-Import:** Spalten `Artikelcode`, `Bezeichnung`, `Hersteller`, `Warengruppe`, `Soll-Bestand` u.a. – vollständige Spaltenliste im Import-Dialog
- **Hyreka-Import:** Direktimport aus Hyreka-Exportdatei; `alarmbes` → Meldebestand, `mindestbes` → Mindestbestand

### 5.3 Artikeldetails

Klick auf einen Artikel öffnet den Detaildialog. Der Umfang hängt von der Rolle ab:

**Manager / Lagermitarbeiter:** Alle Felder editierbar (Stammdaten, Lagerort, Preise, Bestände).

**Techniker:** Der Dialog ist weitgehend schreibgeschützt.
- Stammdaten (Bezeichnung, Hersteller, etc.) sind nur zur Ansicht – grau, nicht änderbar
- **QR-Code** und **Weitere Codes** können Techniker bearbeiten und speichern (eigene Fahrzeugcodes)
- **Im Fahrzeug:** zeigt den eigenen aktuellen Fahrzeugbestand für diesen Artikel
- **Im Teilelager:** zeigt den Lagerbestand (nur Ansicht)
- Kein Zugriff auf Preise, Lagerort, Soll-/Melde-/Mindestbestand

---

## 6. Fahrzeuge & Bestand

### 6.1 Flottenübersicht

Zeigt alle Fahrzeuge mit aktuellem Bestand. Klick auf ein Fahrzeug öffnet die Detailansicht mit allen Artikeln, Beständen und Fehlmengen.

### 6.2 Mein Fahrzeug

Techniker sehen hier ihren persönlichen Fahrzeugbestand. Fehlbestände können direkt als Nachbestellung gemeldet werden. Techniker können nur ihr eigenes Fahrzeug einsehen und buchen (seit v4.8 auch serverseitig erzwungen).

**Bereitstellen im Teilelager (ab v4.8.1):** Bereitstellen, „Alles" und „Rückgängig" buchen den Bestand im Teilelager. Eine Anfrage ist erst erledigt, wenn der Techniker „Erhalten" bestätigt; einen separaten „Abschließen"-Button gibt es nicht mehr (ab v4.8.3). Beim Bereitstellen werden die Teile ausgebucht („Bereitstellung"), bei „Rückgängig" oder einer verringerten Menge kommen sie als „Bereitstellung reduziert/storniert" (Quelle: Bereitstellung-Ruecknahme) zurück ins Teilelager. Das ist so gewollt und kein Fehler. Während eine Aktion läuft, sind die Buttons der Anfrage gesperrt; mehrfaches Klicken erzeugt keine zusätzlichen Buchungen mehr. Die Bewegungshistorie zeigt weiterhin jede einzelne Bereitstellung und Rücknahme.

**Aktualisierung am Handy (ab v4.8.2):** Dashboard und „Mein Fahrzeug" aktualisieren sich automatisch, sobald das Teilelager etwas bereitstellt, und laden neu, wenn du die App aus dem Hintergrund wieder öffnest. Bereitstellungen werden nie aus dem Offline-Zwischenspeicher angezeigt: ohne Verbindung erscheint dafür kein (veralteter) Stand. Der Fahrzeugbestand bleibt offline verfügbar.

**Bereitgestellte Teile übernehmen („Erhalten"):** Hat das Teilelager Teile bereitgestellt, bestätigt der Techniker die Abholung im Dashboard mit **Erhalten**. Die Buchung ins Fahrzeug erfolgt genau einmal; der Button ist während der Buchung gesperrt, und ein wiederholter Klick oder Netzwerk-Retry bucht nichts doppelt (bis v4.7 konnte das den Ist-Bestand über den Soll-Wert erhöhen und die Anfrage im Teilelager offen lassen).

**Bestand prüfen (Scan):** Der Modus-Umschalter oben bietet neben Ein-/Ausbuchen auch „Bestand prüfen". Scanner starten → Artikel scannen → Fahrzeugbestand wird sofort angezeigt, ohne zu buchen. Nützlich um schnell nachzusehen wie viele Stück eines Teils noch im Wagen sind.

### 6.3 Bestand buchen

- **CHECK_OUT:** Artikel aus Fahrzeug entnehmen
- **CHECK_IN:** Artikel ins Fahrzeug einlegen
- **ADJUSTMENT:** Bestandskorrektur (nur Manager/Admin)

---

## 7. Bestellvorschläge & Einkauf

### 7.1 Bestellvorschläge

Aufruf unter **Bestellungen → Bestellvorschläge**.

Das System berechnet Bestellvorschläge für alle Artikel, bei denen der Bestand den Meldebestand unterschreitet oder der Soll-Bestand nicht erreicht wird.

**Angezeigte Informationen je Artikel:**
| Spalte | Bedeutung |
|--------|-----------|
| Aktueller Bestand | Aktueller Lagerbestand |
| Meldebestand | Schwellwert für Nachbestellung |
| Soll-Bestand | Ziel nach Auffüllung |
| Benötigt | Differenz (Soll – Ist – Zulauf) |
| Zulauf | Bereits bestellte, noch nicht eingegangene Menge |
| Reichweite | Voraussichtliche Reichweite in Tagen (aus Verbrauchsdaten) |
| Verfügbar bei anderen NL | Chips zeigen Bestand in anderen Niederlassungen |

**Filter:**
- Nur Meldebestand unterschritten
- Nur Mindestbestand unterschritten
- Nach Lager filtern

Klick auf die Artikelnummer öffnet den Artikeldialog direkt.

### 7.2 Bestellungen erstellen

1. Bestellvorschläge auswählen oder manuell Artikel hinzufügen
2. Lieferant auswählen
3. Bestellung bestätigen → PDF wird generiert und gespeichert
4. **Status-Flow:** ENTWURF → BESTELLT → ARCHIVIERT

### 7.3 Wareneingang

1. Bestellung öffnen → Button **„Eingang"**
2. Lieferscheinnummer eingeben (optional, bei Fehlen erscheint ein Bestätigungsdialog)
3. Artikel scannen oder Menge manuell eingeben
4. Scan-Treffer mit **„OK übernehmen"** oder per **CONFIRM-QR-Code** bestätigen
5. Am Ende **„Wareneingang buchen"** klicken
6. Bei vollständigem Eingang wird die Bestellung automatisch archiviert

**Ablauf mit Handscanner (empfohlene Methode):**

| Schritt | Aktion |
|---------|--------|
| 1 | Artikel-Barcode scannen → Scan-Treffer erscheint mit Vorschlagsmenge **und dem Lagerort**, an den der Artikel geräumt wird (ab v4.9; ohne hinterlegten Lagerort steht dort „kein Lagerort hinterlegt") |
| 2 | Menge prüfen (ggf. anpassen) |
| 3 | **CONFIRM-QR-Code** scannen → bestätigt den Treffer (= „OK übernehmen") |
| 4 | Nächsten Artikel scannen |
| 5 | „Wareneingang buchen" manuell klicken |

**CONFIRM-QR-Code drucken:**
- Im Wareneingang-Dialog auf **„CONFIRM-QR"** (Drucker-Symbol) klicken
- QR-Code-Dialog öffnet sich → **„Drucken"** → A6-Ausdruck
- Ausgedruckten Code im Lager aufhängen oder am Scanner-Arbeitsplatz anbringen
- Der CONFIRM-Code bestätigt **nur den aktuellen Scan-Treffer** — er löst **nicht** die Gesamtbuchung aus

**Draft-Persistenz (Tab-Wechsel):**
- Vorgemerkte Positionen (nach „OK übernehmen") werden automatisch zwischengespeichert
- Bei Tab-Wechsel oder Navigation zu einer anderen Seite bleibt der Stand erhalten
- Nach Rückkehr: Orange-Banner **„Vorgemerkter Entwurf geladen"** erscheint
- In der Bestellungsliste zeigt ein Chip **„Vorgemerkt"** an, welche Bestellung einen offenen Entwurf hat
- Der Entwurf wird erst nach erfolgreichem **„Wareneingang buchen"** automatisch gelöscht

---

## 8. Berichte & Analysen

Aufruf unter **Berichte & Analysen**.

### 8.1 Bewegungshistorie

Alle Ein- und Ausbuchungen mit Filtern nach:
- Zeitraum
- Artikel
- Fahrzeug / Lager
- Buchungstyp
- Vorgangsnummer (Suche via SQL-LIKE)
- Fahrzeugbuchungen ein-/ausblenden

Klick auf das PDF-Icon neben einer Buchung öffnet den zugehörigen Lieferschein (falls vorhanden).

**Pagination:** Standard 50 Zeilen, wählbar 25 / 50 / 100.

### 8.2 Lagerbestand-Bericht

Tabellarischer Überblick aller Artikel mit aktuellem Bestand, Soll-Bestand, Fehlmenge. Export als Excel möglich.

### 8.3 Verbrauchsprognose

- Zeiträume: 7 / 30 / 60 / 90 / 180 / 365 Tage
- Zeigt: Verbrauch gesamt, Verbrauch pro Tag, Reichweite in Tagen
- Datenqualitäts-Warnung wenn Datenbasis zu gering für zuverlässige Prognose

### 8.4 Artikel-Auswertung

- Verbrauch nach Warengruppe und Hersteller
- Klick auf einen Artikel öffnet Detailansicht mit vollständiger Buchungshistorie im gewählten Zeitraum

---

## 9. Inventur

Aufruf unter **Inventur** oder über die Dashboard-Kachel **Offene Inventuren** (ein Klick öffnet die laufende Inventur, Desktop und App).

Mehrere Mitarbeiter zählen gleichzeitig in einer Inventur. Jeder zählt nur seinen eigenen **Bereich**, der Manager prüft und bucht pro Mitarbeiter.

### 9.1 Sitzung erstellen (Manager)

1. „Neue Inventur" starten und einen Namen vergeben
2. Mitarbeiter zuordnen, die zählen sollen (Techniker, Lager-Mitarbeiter)
3. Starten – die Inventur steht dann bei allen zugeordneten Mitarbeitern als offen

**Niederlassungen:** Jede Inventur gehört zu genau einer Niederlassung. Benutzer sehen nur Inventuren ihrer eigenen Niederlassung. Manager können nur Mitarbeiter der eigenen Niederlassung zuordnen. Startet der Super-Administrator eine Inventur, bekommt sie die Niederlassung der zugeordneten Mitarbeiter; Mitarbeiter aus verschiedenen Niederlassungen in einer Inventur sind nicht möglich (pro Niederlassung eine eigene Inventur starten).

### 9.2 Bereiche: wer zählt was?

| Benutzer | Inventurbereich |
|----------|-----------------|
| Techniker | Nur das eigene Fahrzeug. Ein zusätzlich zugeordnetes Lager (z. B. Teilelager zum Entnehmen von Teilen) gehört **nicht** dazu. |
| Lager-Mitarbeiter | Die zugeordneten Lager inklusive aller Unter-Lagerorte (Regale, Fächer). |
| Manager | Sieht alle Bereiche und alle Positionen. |

- Mitarbeiter sehen nur die Positionen ihres eigenen Bereichs und die, die sie selbst erfasst haben – nicht die der Kollegen.
- Lager-Mitarbeiter sehen keinen Fahrzeug-Status, Techniker nur den ihres eigenen Fahrzeugs.

### 9.3 Inventur durchführen (Mitarbeiter)

- Artikel scannen oder manuell auswählen und die gezählte Menge eintragen.
- **Soll-Menge:** Bei Fahrzeugen ist das Soll immer der Bestand dieses Fahrzeugs. Ist der Artikel laut System nicht auf dem Fahrzeug, ist das Soll 0 (nicht der Regalbestand).
- **Artikel an mehreren Orten:** Wird ein schon gezählter Artikel erneut gescannt oder gewählt (z. B. Fahrzeug und Tasche), erscheint „Dieser Artikel wurde bereits gezählt: X Stk.". Dann:
  - **Dazuzählen** (Standard, auch per Enter): bisherige Menge + neue Menge
  - **Ersetzen**: die neue Menge ersetzt die alte (zum Korrigieren)
  
  Das gilt am Handy und am Desktop. Die Summe wird vorab angezeigt.
- **Fortschritt:** „X / Y erfasst" und „Z fehlen" beziehen sich auf den eigenen Bereich.
- **Fehlende Artikel:** Ein Klick auf „Z fehlen" öffnet die Liste aller Artikel mit Bestand im eigenen Bereich, die noch nicht gezählt sind: Lagerort, Artikelnummer, Bezeichnung, Hersteller, Warengruppe und Bestand. Mit Suche und **Als CSV exportieren**.
- **Einreichen:** Wenn alles gezählt ist, „Fertig (zur Prüfung)" bzw. **Einreichen**. Danach kann der Mitarbeiter bis zur Freigabe nichts mehr ändern. Lager-Mitarbeiter reichen nur ihren eigenen Lagerbereich ein, die anderen zählen weiter.

> Mitarbeiter buchen nie selbst. Gebucht wird ausschließlich vom Manager.

### 9.4 Prüfen und buchen pro Mitarbeiter (Manager)

In der laufenden Inventur zeigt der Bereich **Status pro Mitarbeiter** jeden zugeordneten Mitarbeiter mit seinem Bereich und Status:

| Status | Bedeutung |
|--------|-----------|
| Nicht gestartet | Noch keine Position erfasst |
| Läuft | Mindestens eine Position erfasst |
| Eingereicht | Mitarbeiter ist fertig und wartet auf Prüfung |
| Gebucht | Differenzen wurden gebucht |

Aktionen pro Mitarbeiter:

- **Prüfen & buchen:** zeigt die offenen Differenzen (Soll, gezählt, Differenz) und bucht sie sofort auf das Fahrzeug bzw. den Lagerort. Ein Mitarbeiter kann gebucht werden, während andere noch zählen.
- **Fehlende Artikel:** dieselbe Liste wie beim Mitarbeiter, mit CSV-Export.
- **Freigeben:** Der Mitarbeiter darf wieder zählen (z. B. für Nachzählungen). Eine spätere Buchung bucht nur die Änderung seit der letzten Buchung.

Wichtig beim Buchen:

- **Keine Doppelbuchung:** Jede Position bucht nur die Änderung seit ihrer letzten Buchung. Die Buchung läuft ganz oder gar nicht – bei einem Fehler wird nichts gebucht.
- **Nicht gezählte Artikel** werden nur angezeigt und exportiert, aber **nie automatisch auf 0 gebucht**. Ihr Bestand bleibt unverändert.
- **Zu wenig Bestand:** Soll mehr ausgebucht werden als vorhanden ist (z. B. weil seit dem Zählen Teile verbraucht wurden), wird nur der vorhandene Bestand ausgebucht (Bestand danach 0). Die betroffenen Artikel werden nach dem Buchen angezeigt.
- Buchen und Freigeben werden im Systemprotokoll festgehalten.

### 9.5 Erfasste Positionen und Export

- Manager sehen in „Erfasste Positionen" die Spalte **Erfasst von** und können **Nach Benutzer gruppieren**. Positionen aus der Zeit vor v4.10 erscheinen als „Unbekannt". Gespeichert wird nur die Benutzer-ID (DSGVO); angezeigt wird der aktuelle Anzeigename.
- **Benutzer für Export:** Der Export enthält genau den Bereich des gewählten Mitarbeiters. Ohne Auswahl wird alles exportiert. Techniker exportieren nur ihr eigenes Fahrzeug. CSV nur für Manager, Excel für alle.

### 9.6 Finalisieren (Manager)

- **Finalisieren & buchen** schließt die Inventur ab und bucht nur noch, was nicht schon pro Mitarbeiter gebucht wurde.
- Abgeschlossene Inventuren unterliegen der Aufbewahrungspflicht (§ 257 HGB, § 147 AO) und können nicht manuell gelöscht werden.
- Excel-Export und Inventurprotokoll stehen weiterhin zur Verfügung.

---

## 10. Lagerorte

Aufruf unter **Einstellungen → Lagerorte**.

### Hierarchie

```
Lager (Typ: WAREHOUSE)
└── Regal (Typ: SHELF)
    └── Fach (Typ: BIN)
```

- Benutzer können einem oder mehreren Lagern zugewiesen werden
- Ein Benutzer ohne Lagerzuweisung sieht alle Lager seiner Niederlassung
- Strikte Isolation: Artikel, Bestellvorschläge und Berichte filtern nach dem zugewiesenen Lager
- Ab v4.8 gilt die Niederlassungs-Isolation auch beim Ändern und Löschen von Lagerorten sowie bei der Wahl des übergeordneten Lagerorts: Lagerorte anderer Niederlassungen sind nicht erreichbar.
- Super-Admins (ohne feste Niederlassung) können Lagerorte nur mit angegebener Niederlassung anlegen. Die Oberfläche bietet dafür noch keine Auswahl: Ohne Angabe erscheint jetzt eine klare Fehlermeldung statt eines Serverfehlers. Lagerorte daher bitte mit einem Niederlassungs-Konto anlegen.

---

## 11. Lieferanten

Aufruf unter **Lieferanten**.

- Stammdaten: Name, Kontakt, Adresse, Lieferzeit, Mindestbestellwert
- Zuweisung zu einem Lager (Teilelager / Tonerlager)
- Verknüpfung mit Bestellvorschlägen: Lieferant wird beim Erstellen einer Bestellung vorausgewählt

---

## 12. Backup & Wiederherstellung

Aufruf unter **Administration → Backup**.

### 12.1 Backup erstellen

- **Vollständiges Backup:** alle Daten inkl. Artikel, Bestände, Buchungshistorie, Bestellungen, Benutzer
- **MySQL SQL-Dump:** direkter Download als `.sql.gz` – für manuelle Sicherung oder Migration

Vor jedem Datenbankupdate (Migration) wird automatisch ein Backup erstellt.

Backup-Download, Wiederherstellung (vollständig, selektiv, aus Archiv), SQL-Dump und das Löschen von Backups werden seit v4.8 im Audit-Log (Kategorie SECURITY) protokolliert (Benutzer-ID, Zeitpunkt, Ergebnis).

> **Hinweis:** Backups sind nicht verschlüsselt. Backup-Dateien nur auf geschützten Laufwerken ablegen.

> **Sicherheitshinweis:** Passwort-Hashes werden **nicht** in das JSON-Backup exportiert. Nach einem Restore sind alle Benutzerkonten gesperrt – der Administrator muss die Passwörter über **Benutzer → Passwort zurücksetzen** für alle Benutzer neu vergeben.

### 12.2 Backup wiederherstellen

1. Backup-Datei hochladen
2. Datenkategorien auswählen (granulare Wiederherstellung – jede Kategorie einzeln aktivierbar)
3. Restore starten – vollständige Transaktion, automatischer Rollback bei Fehler
4. **Passwörter zurücksetzen** – nach einem vollständigen Restore alle Benutzerpasswörter neu vergeben

Beim Restore aus einem ZIP-Archiv gelten Größengrenzen (seit v4.8): höchstens 500 MB je Datei, 2 GB gesamt (einstellbar über `MAX_RESTORE_ARCHIVE_BYTES`) und 50.000 Einträge. Größere Archive werden abgelehnt.

---

## 13. Benutzerverwaltung & Zugriffssteuerung

### 13.1 Benutzer anlegen

Aufruf unter **Benutzer**.

- Benutzername, Passwort, Rolle, Niederlassung, Fahrzeug-/Lager-Zuweisung
- E-Mail für Benachrichtigungen

**Niederlassungs-Grenzen (ab v4.8):** Ein Manager einer Niederlassung sieht und ändert nur Benutzer der **eigenen** Niederlassung. Er kann keine Benutzer in andere Niederlassungen verschieben und keine niederlassungsübergreifenden Super-Admins anlegen. Das bleibt Super-Admins vorbehalten. Wird das Passwort eines Benutzers durch einen Admin geändert, werden dessen angemeldete Sitzungen (Refresh-Tokens) beendet.

### 13.2 Rollen & Berechtigungen

Aufruf unter **Zugriffssteuerung**.

**Tabs:**
| Tab | Funktion |
|-----|----------|
| Benutzer | Benutzerliste mit Rollenübersicht |
| Rollen verwalten | Rollen anlegen und benennen |
| Rollenrechte-Matrix | Alle Rechte pro Rolle tabellarisch ein-/ausschalten |
| Benutzer-Overrides | Einzelne Rechte für bestimmte Benutzer aktivieren (GRANT) oder entziehen (DENY) |
| Fahrzeuge | Fahrzeug-Zuweisung je Benutzer |

**Benutzer-Overrides (DENY-Mechanismus):**
- GRANT: Recht zusätzlich zur Rolle gewähren
- DENY: Recht trotz Rolle entziehen (auch für Manager möglich)

---

### 13.3 Zwei-Faktor-Authentifizierung (MFA)

MFA ist **optional** und kann von jedem Benutzer selbst aktiviert werden. Empfohlen für alle Administrator-Konten.

**MFA aktivieren (eingeloggt):**
1. Profil → **Sicherheit → MFA einrichten**
2. QR-Code mit einer Authenticator-App scannen (z.B. Google Authenticator, Authy, 1Password)
3. Einmalcode eingeben und bestätigen → MFA ist aktiv
4. Bei jedem Login: nach Passwort-Eingabe zusätzlich den aktuellen 6-stelligen Code eingeben

**MFA einrichten ohne aktiven Login (Bootstrap-Flow für neue Admin-Konten):**

Falls ein neues Administrator-Konto angelegt wurde und noch kein Login möglich ist, um MFA einzurichten:
1. Login mit Benutzername + Passwort starten
2. Falls der Server `requiresMfaSetup: true` zurückgibt → Weiterleitung zum MFA-Einrichtungsassistenten
3. QR-Code scannen, Code eingeben → vollständige Sitzung wird ausgestellt

**MFA deaktivieren:**
- Profil → **Sicherheit → MFA deaktivieren** (Passwort-Bestätigung erforderlich)
- Nur Super-Admins können MFA anderer Benutzer deaktivieren (über Benutzerverwaltung)

**Schutz vor Raten (ab v4.8):** Die Code-Eingabe ist auf wenige Versuche pro 15 Minuten begrenzt. Ein MFA-Zwischenschritt-Token (nach der Passwort-Eingabe) gilt ausschließlich für die Code-Eingabe und lässt sich nicht mehr als normale Anmeldung verwenden.

---

### 13.4 DSGVO – Datenschutzrechte der Benutzer

#### Recht auf Auskunft & Datenportabilität (Art. 15 / Art. 20 DSGVO)

Jeder Benutzer kann seine eigenen Daten als JSON-Datei herunterladen:
- Profil → **Datenschutz → Meine Daten exportieren**
- Die Datei enthält alle gespeicherten personenbezogenen Daten (Profil, Einstellungen, Aktivitäten)

#### Recht auf Vergessenwerden (Art. 17 DSGVO)

Benutzer können ihr Konto anonymisieren lassen:
- Profil → **Datenschutz → Konto anonymisieren**
- Der Benutzername, die E-Mail-Adresse und alle personenbezogenen Felder werden durch anonyme Werte ersetzt
- Das Konto selbst und alle zugehörigen Buchungen bleiben für die Buchführung erhalten (§257 HGB), sind jedoch nicht mehr einer Person zuordenbar
- **Super-Admins** können beliebige Konten anonymisieren (unter **Benutzer → Konto anonymisieren**)

> **Hinweis:** Die Anonymisierung ist unwiderruflich. Ein anonymisiertes Konto kann nicht wiederhergestellt werden.

---

## 14. Einstellungen & Konfiguration

### 14.1 Allgemeine Einstellungen

Aufruf unter **Einstellungen**.

- Firmenname und Logo
- E-Mail-Konfiguration (SMTP) – niederlassungsspezifisch
- Benachrichtigungsregeln (Push/E-Mail bei Fehlbestand)

### 14.2 PDF-Vorlagen

Aufruf unter **Einstellungen → PDF-Vorlage**.

- Bestellungs-PDF: Felder pro Element einzeln konfigurierbar (Artikelnummer, Bezeichnung, Menge, Preis u.a.)
- QR-Code-Etikett: Layout und Felder konfigurierbar
- Layout wird niederlassungsspezifisch gerendert

### 14.3 Scan-Töne

Aufruf unter **Einstellungen → Scan-Töne**.

- Eigene Töne für Erfolg und Fehler hochladbar (WAV/MP3/OGG, max. 2 MB)
- Standard-Töne: deutlich hörbar auch in lauter Umgebung

### 14.4 Benutzer-Einstellungen (persönlich)

Jeder Benutzer kann eigene Präferenzen speichern (serverseitig, geräteübergreifend):
- **Theme:** Hell / Dunkel / Systemstandard + Farbschema
- **Schnellbuchung-Workflow:** Vorgangsnummer zuerst oder direkt Artikel
- **Duplikat-Warnung:** Ein/Aus + Zeitraum
- **Dashboard-Widgets:** Sichtbarkeit und Reihenfolge. Das Widget **Überfällige Bestellungen** (ab v4.9) erscheint nur, wenn Bestellungen mit Status „Bestellt" seit mehr als 30 Tagen (ab Bestelldatum) noch nicht vollständig geliefert sind. Die Tage stellst du unter **Dashboard anpassen** beim Widget ein („Bestellung überfällig nach (Tagen)", 1 bis 365, gilt für dein eigenes Dashboard). Es zeigt Bestellnummer, Lieferant, Alter und die noch offene Menge, ein Klick öffnet die Bestellungen direkt im Reiter „Offen". Dort sind überfällige Bestellungen gelb hervorgehoben und tragen den Chip „seit X Tagen". Sichtbar für Benutzer mit dem Recht „Bestellungen ansehen", nur für das eigene Lager bzw. die eigene Niederlassung.
- **Schnellzugriff-Buttons:** Konfigurierbar für Desktop und Mobil

Alle Einstellungen werden serverseitig gespeichert und sind nach Reload (F5) oder erneutem Anmelden sofort wiederhergestellt.

### 14.5 Log-Archive (Administration)

Aufruf unter **Administration → Logs → Archiv**.

Ältere Logs werden automatisch in tagesweise JSON-Dateien archiviert und aus der Datenbank entfernt. Der Archivierungszeitraum ist konfigurierbar.

> **GoBD-Pflicht (ab v4.3):** Die Mindest-Aufbewahrungsfrist ist auf **10 Jahre (3650 Tage)** festgelegt und kann nicht unterschritten werden. Konfigurationswerte unterhalb dieser Grenze werden beim Archivierungslauf automatisch auf das Minimum angehoben (§147 AO, GoBD). Buchungsrelevante Logs dürfen nicht gelöscht werden.

**Logs manuell löschen (deleteAllLogs):**  
Diese Funktion ist ausschließlich Super-Admins vorbehalten. Jede Löschung wird als unwiderruflicher `SECURITY`-Log-Eintrag dokumentiert, der selbst nicht gelöscht werden kann. Sicherheits-relevante Einträge (Logins, Passwortänderungen, MFA-Ereignisse) werden von der Massenbereinigung nicht entfernt.

**Verschlüsselung (empfohlen):**  
Wenn `LOG_ARCHIVE_ENCRYPTION_KEY` in der `.env` gesetzt ist, werden neu erstellte Archive mit AES-256-GCM verschlüsselt gespeichert. Ältere Plaintext-Archive bleiben weiterhin lesbar. Die Entschlüsselung erfolgt automatisch beim Abrufen über die Oberfläche.

> DSGVO-Hinweis: Archive enthalten keine Benutzernamen, IP-Adressen oder User-Agent-Strings. Nur pseudonymisierte User-IDs und Aktionsbeschreibungen werden gespeichert.

---

## 15. Offline-Betrieb

Die App ist als **Progressive Web App (PWA)** konzipiert und bleibt bei fehlendem Netzwerk funktionsfähig.

### Was funktioniert offline?

- **Schnellbuchung:** Buchungen werden lokal in einer Queue gespeichert (IndexedDB)
- **Teile scannen:** Buchungen werden ebenfalls offline gespeichert
- **Artikelstamm:** Zuletzt geladene Artikel stehen offline zur Verfügung
- **Inventur:** Offline-Erfassung möglich

### Synchronisation

- Beim Wiederherstellen der Netzwerkverbindung wird die Queue **automatisch** synchronisiert
- Manuell: Button „Bewegungen synchronisieren" auf der Scanner-Seite
- **Race-Condition-Schutz:** Das `isSyncing`-Flag verhindert parallele Sync-Versuche

### App auf dem Homescreen installieren

In Chrome/Safari: Browser-Menü → „Zum Startbildschirm hinzufügen" – die App verhält sich dann wie eine native App.

---

## 16. Häufige Fragen (FAQ)

**F: Ich sehe Artikel eines anderen Lagers in meinen Bestellvorschlägen.**  
A: Prüfe unter **Lagerorte**, ob die Regale korrekt dem richtigen Lager (Typ=WAREHOUSE) zugeordnet sind. Ein Regal, das dem falschen Lager zugeordnet ist, erscheint in den falschen Bestellvorschlägen.

**F: Die Duplikat-Warnung erscheint dauernd bei einem Großkunden mit mehreren Standorten.**  
A: Das ist bewusstes Verhalten – die Warnung zeigt, dass dieser Kunde den Artikel kürzlich erhalten hat. Sie kann manuell per ✕ geschlossen werden. Alternativ den Zeitraum auf einen kürzeren Wert (z.B. 1 Monat) reduzieren oder die Funktion für diesen Workflow deaktivieren.

**F: Buchungen tauchen doppelt auf.**  
A: Auf Mobilgeräten können Doppel-Taps zwei Buchungen auslösen. Seit v3.10 gibt es einen Debounce-Schutz. Falls das Problem weiterhin auftritt, prüfe ob die Offline-Queue noch ausstehende Buchungen enthält (Sync-Button auf der Scanner-Seite).

**F: Der Bestand auf der Berichtsseite weicht vom Artikel-Dialog ab.**  
A: Der Bericht zählt nur den primären Lagerort des Artikels. Wenn Bestand auf mehreren Lagerorten liegt, kann es Abweichungen geben. Seit v3.10 ist dies angeglichen.

**F: Ein Lieferschein-PDF wird nicht angezeigt.**  
A: Die PDF-Datei muss im konfigurierten Ordner liegen (`{NL-CODE}_{Name}/{YYYY}/{MM}/`) und der Dateiname muss die Auftragsnummer enthalten. Der Ordner-Watcher prüft jede Minute. Prüfe außerdem ob `DELIVERY_NOTES_STORAGE_HOST_PATH` in der `.env` korrekt gesetzt ist.

**F: Nach einem Hyreka-Import ist der Bestand weg.**  
A: Der Import erstellt neue Artikel-UUIDs. Bestehende Backups müssen nach dem Import über die Backup-Seite wiederhergestellt werden; das System mappt Bestände automatisch über den Artikelcode.

**F: „Prüfen & buchen" meldet „Nicht genug Bestand auf dem Fahrzeug".**  
A: Seit v4.10 bricht die Buchung in diesem Fall nicht mehr ab: Es wird nur der vorhandene Bestand ausgebucht und die betroffenen Artikel werden angezeigt. Das Soll bei Fahrzeugen kommt immer aus dem Fahrzeugbestand. Bei älteren Versionen wurde nichts gebucht (die Buchung läuft ganz oder gar nicht).

**F: Ein Mitarbeiter sieht in der Inventur die Positionen eines Kollegen.**  
A: Seit v4.10 sieht jeder nur seinen eigenen Bereich (Techniker: Fahrzeug, Lager-Mitarbeiter: zugeordnete Lager inkl. Unter-Lagerorte). Prüfe unter **Benutzer**, welches Fahrzeug bzw. welche Lager dem Mitarbeiter zugeordnet sind.

**F: Wie viele Benutzer / Artikel werden unterstützt?**  
A: Das System ist für bis zu ~200 gleichzeitige Benutzer und ~200.000 Artikel optimiert (DB-Indizes, Connection-Pool, Eager→Lazy Loading). Bei höherer Last empfiehlt sich Redis für Socket.io-Scaling.

**F: Meine Dashboard-Einstellungen gehen nach dem Reload verloren.**  
A: Seit v4.1 werden alle Einstellungen (Dashboard-Widgets, Schnellzugriff-Buttons, Theme, Farben) serverseitig gespeichert und sind geräteübergreifend verfügbar. Falls weiterhin Probleme auftreten, bitte einmal ab- und wieder anmelden.

**F: Nach einem Backup-Restore sind alle Passwörter gesperrt.**  
A: Das ist beabsichtigt. Seit v4.1 werden Passwort-Hashes nicht mehr im Backup gespeichert. Nach einem Restore müssen alle Passwörter vom Administrator unter **Benutzer → Passwort zurücksetzen** neu vergeben werden.

**F: Der PDF-Export (Bestellungs-PDF) schlägt im Docker-Container fehl.**  
A: Auf manchen NAS-Systemen (z.B. Synology) fehlt die Sandbox-Unterstützung für Chromium. Lösung: `PUPPETEER_DISABLE_SANDBOX=true` in der `.env` setzen und Container neu starten.
