# KFZ Lagerverwaltung – Benutzerhandbuch

**Version 4.12 · Stand: Dezember 2026**

Dieses Handbuch erklärt Schritt für Schritt, wie du die Lagerverwaltung bedienst. Du brauchst kein Vorwissen. Jeder Abschnitt beginnt mit einer kurzen Erklärung, wofür die Seite da ist, und zeigt dann die einzelnen Handgriffe.

**Welche Kapitel brauche ich?**

| Du bist … | Lies zuerst |
|-----------|-------------|
| Techniker | Kapitel 1–4, 7 (Mein Fahrzeug), 11 (Inventur) |
| Lager-Mitarbeiter | Kapitel 1–6, 8, 9, 10, 11 |
| Administrator / Leitung | alles, besonders Teil C (Verwaltung) |
| IT / Installation | Teil D |

> **Begriffe in diesem Handbuch:** **Buchen** heißt, eine Bestandsänderung im System festhalten. **Einbuchen** erhöht den Bestand, **Ausbuchen** verringert ihn. **Ist** ist der Bestand, der laut System da ist, **Soll** ist der Bestand, der da sein sollte.

---

## Inhaltsverzeichnis

**Teil A – Erste Schritte**
1. [Anmelden und Abmelden](#1-anmelden-und-abmelden)
2. [Der Bildschirm im Überblick](#2-der-bildschirm-im-überblick)
3. [Rollen: Wer darf was?](#3-rollen-wer-darf-was)
4. [Am Handy arbeiten, scannen und offline](#4-am-handy-arbeiten-scannen-und-offline)

**Teil B – Tägliche Arbeit**
5. [Dashboard](#5-dashboard)
6. [Schnellbuchung (Lager)](#6-schnellbuchung-lager)
7. [Mein Fahrzeug (Techniker)](#7-mein-fahrzeug-techniker)
8. [Artikel](#8-artikel)
9. [Bestellungen und Wareneingang](#9-bestellungen-und-wareneingang)
10. [Fahrzeugbestände, Nachschub und Fahrzeugwechsel](#10-fahrzeugbestände-nachschub-und-fahrzeugwechsel)
11. [Inventur](#11-inventur)
12. [Bewegungen und Berichte](#12-bewegungen-und-berichte)

**Teil C – Verwaltung (Administrator)**
13. [Lagerorte](#13-lagerorte)
14. [Lieferanten](#14-lieferanten)
15. [Benutzer, Rollen und Fahrzeuge](#15-benutzer-rollen-und-fahrzeuge)
16. [Niederlassungen](#16-niederlassungen)
17. [Einstellungen](#17-einstellungen)
18. [Datensicherung](#18-datensicherung)
19. [Systemprotokolle](#19-systemprotokolle)
20. [Wartung und Update](#20-wartung-und-update)

**Teil D – Installation und Betrieb (IT)**
21. [Installation und Ersteinrichtung](#21-installation-und-ersteinrichtung)

**Anhang**
22. [Häufige Fragen und Probleme](#22-häufige-fragen-und-probleme)

---

# Teil A – Erste Schritte

## 1. Anmelden und Abmelden

### 1.1 Anmelden

1. Öffne den Browser (am PC z. B. Chrome, Edge oder Firefox, am Handy Chrome oder Safari).
2. Gib die Adresse ein, die dir die Leitung genannt hat, z. B. `https://192.168.3.15`.
3. Gib deinen **Benutzernamen** und dein **Passwort** ein und tippe auf **Anmelden**.
4. Ist für dein Konto die Zwei-Faktor-Anmeldung eingeschaltet, erscheint danach das Feld **Authenticator-Code**. Öffne die Authenticator-App auf deinem Handy, tippe den 6-stelligen Code ab und tippe auf **Bestätigen**.

Nach der Anmeldung landest du auf dem **Dashboard**.

> **Zu viele Fehlversuche:** Nach 10 falschen Passwörtern hintereinander ist das Konto für 15 Minuten gesperrt. Danach kannst du es erneut versuchen.

### 1.2 Passwort vergessen

1. Tippe auf der Anmeldeseite auf **Passwort vergessen?**.
2. Gib deine **E-Mail-Adresse** ein und tippe auf **Passwort zurücksetzen**. Das funktioniert nur, wenn in deinem Benutzerkonto eine E-Mail-Adresse hinterlegt ist und der Mailserver eingerichtet ist (Kapitel 17.2).
3. Öffne den Link in der E-Mail. Er ist nur begrenzt gültig.
4. Gib das **neue Passwort** zweimal ein und tippe auf **Neues Passwort setzen**.

Das neue Passwort muss **mindestens 12 Zeichen** lang sein und **einen Großbuchstaben, eine Zahl und ein Sonderzeichen** enthalten. Die letzten 5 Passwörter dürfen nicht wiederverwendet werden.

Hast du keine E-Mail-Adresse hinterlegt, kann der Administrator dir ein neues Passwort vergeben (Kapitel 15.1).

### 1.3 Zwei-Faktor-Anmeldung einrichten (empfohlen)

Die Zwei-Faktor-Anmeldung schützt dein Konto zusätzlich: Neben dem Passwort brauchst du einen Code von deinem Handy.

1. Installiere auf deinem Handy eine Authenticator-App, z. B. **Google Authenticator**, **Microsoft Authenticator** oder **Aegis**.
2. Tippe oben rechts auf dein **Benutzersymbol** und dann auf **Konto-Sicherheit**.
3. Folge dem Assistenten: **Weiter** → den angezeigten **QR-Code** mit der App scannen → den 6-stelligen Code aus der App eingeben → **Bestätigen & aktivieren**.

Ab jetzt fragt die Anmeldung zusätzlich nach dem Code. Abschalten kannst du die Funktion an derselben Stelle (dazu brauchst du dein Passwort).

### 1.4 Abmelden

Tippe oben rechts auf dein **Benutzersymbol** und dann auf **Abmelden**. Melde dich an gemeinsam genutzten Geräten immer ab.

---

## 2. Der Bildschirm im Überblick

### 2.1 Kopfzeile (oben)

| Element | Wozu |
|---------|------|
| **☰** (links) | Öffnet und schließt das Menü mit allen Seiten |
| **Lagerverwaltung** | Ein Klick bringt dich zum Dashboard |
| **Schnellzugriff-Buttons** (Mitte) | Deine Abkürzungen, z. B. Schnellbuchung, Artikel, Bestellungen. Welche hier stehen, stellst du im Dashboard unter **Dashboard anpassen** ein (Kapitel 5.2). |
| **Farbpalette** | Farbschema der Oberfläche wählen |
| **Sonne/Mond** | Zwischen hellem und dunklem Design wechseln |
| **Glocke** | Benachrichtigungen, z. B. wenn das Lager Teile für dein Fahrzeug bereitgestellt hat. **Alle als gelesen markieren** und **Alle löschen** räumen die Liste auf. |
| **Benutzersymbol** | **Einstellungen** (nur Administratoren), **Konto-Sicherheit** (Zwei-Faktor-Anmeldung), **Abmelden** |

Gibt es eine neue Programmversion, erscheint für Administratoren ein Hinweis **Neue Version verfügbar – jetzt updaten**.

### 2.2 Menü (links)

Das Menü zeigt nur die Seiten, die du mit deinen Rechten benutzen darfst. Typisch:

| Menüpunkt | Für wen | Kapitel |
|-----------|---------|---------|
| Dashboard | alle | 5 |
| Schnellbuchung | Lager, Administrator | 6 |
| Lieferanten | Lager, Administrator | 14 |
| Lagerorte | Lager, Administrator | 13 |
| Artikel | alle | 8 |
| Bestellungen | Lager, Administrator | 9 |
| Bewegungen & Berichte | Administrator | 12 |
| Fahrzeugbestände | Lager, Administrator | 10 |
| Inventur | alle mit Inventur-Recht | 11 |
| Mein Fahrzeug | Techniker | 7 |
| Synchronisierung | Techniker, Administrator | 4.4 |
| Firmendaten, E-Mail Einstellungen, Lagereinstellungen, Systemprotokolle, Benutzer & Fahrzeuge | Administrator | 15, 17, 19 |
| Datensicherung, Niederlassungen, Wartung & Update | nur Super-Administrator | 16, 18, 20 |
| Benutzerhandbuch | alle | – |

Unter **Benutzerhandbuch** findest du eine Kurzfassung dieses Handbuchs direkt im Programm, mit Suche.

### 2.3 Reiter

Jede Seite, die du öffnest, bekommt oben einen **Reiter** (wie im Browser). So springst du schnell zwischen z. B. Inventur und Artikeln hin und her, ohne dass Eingaben verloren gehen. Mit dem **×** am Reiter schließt du ihn.

---

## 3. Rollen: Wer darf was?

Jeder Benutzer hat eine **Rolle**. Sie legt fest, welche Seiten und Knöpfe er sieht.

| Rolle | Typische Aufgaben |
|-------|-------------------|
| **Administrator (MANAGER)** | Alles: Artikel, Bestellungen, Berichte, Benutzer, Einstellungen. Bucht die Inventur. |
| **Super-Administrator** | Ein Administrator **ohne eigene Niederlassung**. Sieht alle Niederlassungen und darf zusätzlich Niederlassungen anlegen, Datensicherungen machen und Updates einspielen. |
| **Lager-Mitarbeiter (WAREHOUSE)** | Schnellbuchung, Artikel, Lagerorte, Lieferanten, Bestellungen, Wareneingang, Fahrzeugbestände, Inventur im eigenen Lager. |
| **Techniker (TECHNICIAN)** | Eigenes Fahrzeug (Mein Fahrzeug), Artikel ansehen und anlegen, Inventur des eigenen Fahrzeugs, Offline-Arbeit. |
| **Eigene Rollen** | Der Administrator kann weitere Rollen anlegen, z. B. „Verwaltung“ (Kapitel 15.3). |

Jeder Benutzer gehört zu einer **Niederlassung** und sieht nur deren Daten (Kapitel 16). Einem Lager-Mitarbeiter können zusätzlich einzelne **Lager** zugeordnet sein; dann sieht er nur diese.

Fehlt dir ein Menüpunkt oder Knopf, fehlt dir das Recht dazu. Wende dich an deinen Administrator.

---

## 4. Am Handy arbeiten, scannen und offline

### 4.1 Als App installieren

Die Lagerverwaltung lässt sich wie eine App auf den Startbildschirm legen. Dann startet sie ohne Browserleiste und funktioniert besser offline.

- **Android (Chrome):** Erscheint unten **Als App installieren**, tippe darauf. Sonst: Menü (⋮) → **App installieren** bzw. **Zum Startbildschirm hinzufügen**.
- **iPhone (Safari):** Teilen-Symbol → **Zum Home-Bildschirm**.

### 4.2 Scannen

Überall, wo ein Feld **Barcode / Suche**, **Artikel** oder ein Kamera-Symbol zu sehen ist, kannst du scannen:

- **Handscanner (USB oder Bluetooth):** Ins Feld tippen und scannen. Der Scanner schreibt den Code ins Feld und drückt automatisch Enter.
- **Handy-Kamera:** Auf das **Kamera-Symbol** bzw. **Kamera-Scanner öffnen** tippen, beim ersten Mal den Kamerazugriff erlauben und den Code in den markierten Bereich halten.
- **Von Hand:** Artikelnummer eintippen und Enter drücken.

Ein Artikel wird über seine **Artikelnummer**, seinen **QR-Code** oder einen seiner **weiteren Codes** (z. B. EAN des Herstellers) gefunden. Ein heller Ton bestätigt einen Treffer, ein tiefer Ton meldet einen Fehler.

> Funktioniert die Kamera nicht, erlaubt der Browser den Zugriff nicht oder das Gerät unterstützt die Erkennung nicht. Dann den Artikel von Hand auswählen.

### 4.3 Ohne Internet (offline)

Techniker können auch ohne Netz weiterarbeiten:

- Oben erscheint **Offline**.
- Buchungen in **Mein Fahrzeug** werden auf dem Gerät gespeichert und später automatisch übertragen.
- Die Anmeldung klappt offline mit den zuletzt benutzten Anmeldedaten.
- Nicht offline möglich sind z. B. das Abholen vom Lager bereitgestellter Teile, Bestellungen, der Hyreka-Import und die Datensicherung.

### 4.4 Synchronisierung

Unter **Synchronisierung** siehst du:

- **Verbindungsstatus** mit **Prüfen**: Ist der Server erreichbar?
- **Ausstehende Bewegungen**: Buchungen, die noch auf dem Gerät liegen. Sie werden automatisch übertragen, sobald wieder Verbindung besteht. Steht dort **Alle Bewegungen sind synchronisiert!**, ist alles übertragen.
- **Neu anmelden**, falls die Anmeldung abgelaufen ist.

Eine Buchung, die der Server auch nach 5 Versuchen ablehnt (z. B. weil zu wenig Bestand da ist), wird verworfen. Prüfe in diesem Fall den Bestand und buche neu.

---

# Teil B – Tägliche Arbeit

## 5. Dashboard

Das Dashboard ist die Startseite. Es zeigt auf einen Blick, was gerade wichtig ist.

### 5.1 Was du siehst

- **Kennzahlen:** **Artikel gesamt** und **Offene Inventuren**. Ein Klick auf **Offene Inventuren** öffnet direkt die laufende Inventur.
- **Offene Anforderungen (Lager):** Welche Teile auf welchem Technikerfahrzeug fehlen (Soll noch nicht erreicht). Über **Techniker filtern** auf einen Techniker eingrenzen. Wie du Teile bereitstellst, steht in Kapitel 10.2.
- **Teileübersicht (Techniker):** Was auf deinem Fahrzeug fehlt und was das Lager schon bereitgestellt hat.
- **Überfällige Bestellungen:** Bestellungen, die seit mehr als 30 Tagen (einstellbar) bestellt, aber nicht vollständig geliefert sind. **Zu den offenen Bestellungen** öffnet die Bestellungen im Reiter **Offen**.
- **Letzte Buchungen:** Die neuesten Ein- und Ausbuchungen mit Artikel, Typ, Menge und Datum.

### 5.2 Dashboard anpassen

1. Tippe auf **Dashboard anpassen**.
2. Unter **Widgets anzeigen** schaltest du einzelne Bereiche ein oder aus. Beim Widget **Überfällige Bestellungen** stellst du die Tage ein (**Bestellung überfällig nach (Tagen)**, 1 bis 365).
3. Unter **Schnellzugriff im Header** legst du die Buttons in der Kopfzeile fest, getrennt für **PC / Desktop** und **Mobil / Tablet**: **Hinzufügen**, dann **Bezeichnung**, **Zielseite** und **Farbe** wählen.
4. **Speichern**.

Die Einstellungen gelten nur für dich und werden auf dem Server gespeichert, also auf jedem Gerät gleich.

---

## 6. Schnellbuchung (Lager)

Mit der Schnellbuchung buchst du Teile im Lager per Scan ein oder aus, z. B. wenn ein Kollege Teile holt oder Ware zurückkommt. Gebucht wird immer auf den **Lagerort des Artikels**.

### 6.1 Die Bereiche der Seite

- **Buchungsart:** **Lagerentnahme** (Ausbuchen) oder **Wareneingang** (Einbuchen).
- **Barcode / Suche:** Hier scannst du den Artikel.
- **Menge:** Wie viele Stück pro Scan. Nach jedem Scan springt sie wieder auf 1.
- **Vorgangsnummer:** Optional eine Auftrags- oder Lieferscheinnummer, zu der die Teile gehören.
- **Liste:** Alle gescannten Artikel, die noch nicht gebucht sind, mit Bestand und Lagerort.

### 6.2 Teile ausbuchen (Lagerentnahme) – Schritt für Schritt

1. **Buchungsart: Lagerentnahme** wählen.
2. Optional die **Vorgangsnummer** scannen oder eintippen.
3. Bei mehreren Stück zuerst die **Menge** eintragen.
4. Den Artikel scannen. Er erscheint in der Liste. Scannst du ihn noch einmal, erhöht sich die Menge in derselben Zeile.
5. Weitere Artikel scannen.
6. Zum Schluss **Übernehmen** tippen. Erst jetzt wird alles gebucht. Es erscheint „X Positionen erfolgreich gebucht“.

Mit **Löschen** verwirfst du die Liste, ohne zu buchen.

Ist nicht genug Bestand da, meldet das Programm „nur noch X Stk. verfügbar“, und der Artikel wird nicht übernommen.

### 6.3 Teile einbuchen (Wareneingang)

Genauso wie oben, nur mit **Buchungsart: Wareneingang**. Für Lieferungen zu einer Bestellung nimm besser den Reiter **Wareneingang** unter **Bestellungen** (Kapitel 9.4), dann wird die Bestellung gleich mit abgehakt.

### 6.4 Sofort buchen

Schaltest du **Sofort buchen** ein, wird jeder Scan sofort gebucht, ohne Liste und ohne **Übernehmen**. Praktisch, wenn du immer nur einzelne Teile buchst. Achte dann besonders auf die richtige Buchungsart.

### 6.5 Arbeiten mit Vorgangsnummer

Unter der Kopfzeile stellst du den Ablauf ein:

- **Workflow: Direkt Artikel** (z. B. Teilelager): Du scannst direkt Artikel. Nach **Übernehmen** springt der Cursor wieder ins Artikelfeld.
- **Workflow: Vorgangsnummer → Artikel** (z. B. Tonerlager): Du scannst zuerst die Vorgangsnummer, dann die Artikel. Nach **Übernehmen** springt der Cursor ins Feld Vorgangsnummer.

Scannst du im Artikelfeld eine Lieferschein- oder Auftragsnummer, erkennt das Programm sie und übernimmt sie als neue Vorgangsnummer.

### 6.6 Duplikat-Warnung

Ist die **Duplikat-Warnung** eingeschaltet, prüft das Programm bei Lagerentnahmen mit Vorgangsnummer, ob derselbe Artikel an denselben Kunden in den letzten 1, 2, 3, 6 oder 12 Monaten schon ausgegeben wurde. Dann erscheint ein Hinweis. Er blockiert nichts und schließt sich nach **Übernehmen** oder mit **✕**.

### 6.7 QR-Aktionscodes

Über **QR-Aktionscodes** druckst du zwei Codes aus, z. B. zum Aufhängen am Packtisch:

- **Übernehmen**: bucht die Liste, als hättest du den Knopf gedrückt.
- **Neue Vorgangsnummer**: leert die Vorgangsnummer, die Artikel bleiben in der Liste.

So musst du zwischendurch nicht auf den Bildschirm tippen.

### 6.8 PC und Handy gleichzeitig

Bist du am PC und am Handy mit demselben Benutzer angemeldet, ist die Liste auf beiden gleich (**Echtzeit-Sync aktiv**). Du kannst also mit dem Handy scannen und am PC übernehmen.

---

## 7. Mein Fahrzeug (Techniker)

Hier verwaltest du den Bestand in deinem Fahrzeug. Die Seite gibt es nur, wenn deinem Benutzer ein Fahrzeug zugeordnet ist. Sonst steht dort „Deinem Benutzer ist kein Fahrzeug zugeordnet“; dann hilft die Leitung.

### 7.1 Bestand ansehen

- Die Liste zeigt jeden Artikel mit **Bestand**, **Soll** und **Fehlt**. Artikel, bei denen etwas fehlt, stehen oben und sind rot markiert.
- Über **Im Wagenbestand suchen** findest du Artikel nach Code, Bezeichnung, Hersteller oder Warengruppe.
- Bei mehr als 25 Artikeln wird die Liste in Seiten aufgeteilt (unten blättern). Suche und Scan finden trotzdem alle Artikel.

### 7.2 Teile per Scan buchen

1. Oben die Richtung wählen: **Ausbuchen** (Teil verbaut), **Einbuchen** (Teil ins Fahrzeug gelegt) oder **Bestand prüfen** (nur nachsehen, nichts buchen).
2. **Scanner starten** tippen und den Code scannen.
3. Jeder Scan bucht sofort **1 Stück** in der gewählten Richtung. Eine kurze Meldung bestätigt das.
4. Fertig? **Scanner stoppen**.

Ohne Kamera: Im Bereich **Bewegungen erfassen** den Artikel auswählen, die **Menge** mit **–** und **+** einstellen und **Ausbuchen** oder **Einbuchen** tippen.

In der Liste kannst du außerdem bei jedem Artikel direkt **1 Stück ausbuchen** oder **1 Stück einbuchen**.

### 7.3 Soll-Bestand festlegen

Der Soll-Bestand ist die Menge, die immer im Fahrzeug sein soll. Fehlt etwas, bekommt das Lager automatisch eine Anforderung.

- In der Liste beim Artikel den **Soll-Bestand** eintragen und speichern.
- Ist ein gescannter Artikel noch gar nicht auf deinem Fahrzeug, erscheint „Dieser Artikel ist noch nicht auf deinem Fahrzeug vorhanden“. Mit **Soll-Bestand setzen** nimmst du ihn auf.

### 7.4 Vom Lager bereitgestellte Teile übernehmen

Hat das Lager Teile für dich bereitgelegt, siehst du beim Artikel **Vom Lager bereitgestellt: X Stück** und bekommst eine Benachrichtigung (Glocke). Hast du die Teile abgeholt, tippe auf den Knopf **+X vom Lager**. Damit sind sie in deinem Fahrzeug eingebucht. Das geht nur mit Internetverbindung.

### 7.5 Artikel aus dem Fahrzeug entfernen

Brauchst du einen Artikel gar nicht mehr im Fahrzeug, tippe beim Artikel auf **Artikel aus Fahrzeug entfernen**. Du wirst gefragt:

- **Nur ausbuchen**: Der Bestand geht auf 0, der Artikel bleibt mit seinem Soll in der Liste.
- **Komplett entfernen**: Der Artikel verschwindet ganz aus deinem Fahrzeug (Bestand und Soll).

### 7.6 Unbekannter Artikel

Scannst du einen Code, den das System nicht kennt, erscheint **Artikel nicht gefunden** mit der Frage, ob du ihn aufnehmen möchtest. Mit **Artikel aufnehmen** legst du ihn an: **Artikelcode**, **Beschreibung**, **Hersteller**, **Warengruppe** und **Soll-Bestand** eintragen und **Anlegen** tippen.

---

## 8. Artikel

Unter **Artikel** stehen alle Teile mit ihren Stammdaten. Techniker sehen hier die Artikel und können neue anlegen, Lager und Administratoren pflegen alles.

### 8.1 Artikel suchen

- Ins Feld **Suche Artikel** Artikelnummer, Bezeichnung oder einen weiteren Code eintippen oder scannen (**Barcode scannen** / **QR-Code scannen**).
- Mit **Hersteller** und **Warengruppe** eingrenzen.
- **Ohne Lagerort** zeigt Artikel, denen noch kein Lagerort zugewiesen ist.

Ein Klick auf einen Artikel öffnet seine Details: Stammdaten, Bestand, Lagerort, Bild und **Letzte Bestellung**.

### 8.2 Neuen Artikel anlegen

1. **Artikel anlegen** tippen.
2. Ausfüllen:

| Feld | Bedeutung |
|------|-----------|
| **Artikelnummer** | Eindeutige Nummer, z. B. die Herstellernummer (Pflicht) |
| **Bezeichnung** | Name des Teils (Pflicht) |
| **Bezeichnung (2) / Zusatz** | Optionale zweite Zeile |
| **Hersteller**, **Warengruppe** | Zum Sortieren und Filtern |
| **Lieferant** | Bei wem bestellt wird. Bestellvorschläge nutzen ihn automatisch. |
| **Lagerort** | Wo das Teil liegt, z. B. „Regal 2 / Fach 4“. Suche nach Code, Name oder Pfad. |
| **QR-Code** | Wert des QR-Etiketts. Leer = Artikelnummer. |
| **Preis (EUR)** | Einkaufspreis netto, optional |
| **Verpackungseinheit** | Stück pro Packung, z. B. 10 |
| **Bestellmenge** | Feste Menge je Bestellung. 0 = automatisch (Soll − Aktuell). |
| **Sollbestand** | Bestand, auf den aufgefüllt wird |
| **Meldebestand** | Fällt der Bestand auf diesen Wert oder darunter, erscheint der Artikel in den Bestellvorschlägen |
| **Mindestbestand** | Absolute Untergrenze / Sicherheitspuffer |
| **Ist-Bestand** | Aktueller Bestand im Lager |
| **Weitere Codes** | Weitere Barcodes, z. B. EAN, getrennt durch Komma oder Leerzeichen. Mit **Code scannen und hinzufügen** direkt einscannen. |

3. Optional ein **Bild** hochladen.
4. **Speichern**.

> **Faustregel:** Mindestbestand ≤ Meldebestand ≤ Sollbestand. Beispiel: Mindestbestand 2, Meldebestand 4, Sollbestand 10.

### 8.3 Bestand von Hand korrigieren

1. Artikel öffnen und **Bearbeiten** tippen.
2. Im Feld **Ist-Bestand** den richtigen Wert eintragen.
3. **Speichern**. Es öffnet sich **Grund für die Bestandsänderung**: einen Grund wählen (**Inventur / Nachzählung**, **Fehlbuchung korrigiert**, **Beschädigt / Ausschuss**, **Verlust / Diebstahl**, **Sonstiger Grund**), optional eine Anmerkung schreiben und **Speichern**.

Das Programm bucht die Differenz automatisch als Ein- oder Ausbuchung. So bleibt nachvollziehbar, warum sich der Bestand geändert hat.

Techniker sehen im Artikel zusätzlich **Im Fahrzeug** (ihr Fahrzeugbestand) und **Im Teilelager** (nur Ansicht).

### 8.4 Artikel löschen

Artikel öffnen → **Löschen** → bestätigen.

> **Achtung:** Mit dem Artikel werden auch seine Buchungen, Bestellpositionen und Codes gelöscht. Das lässt sich nicht rückgängig machen. Nur für falsch angelegte Artikel verwenden.

### 8.5 Artikel importieren (CSV)

Viele Artikel auf einmal anlegen oder ändern:

1. **Artikel importieren** tippen. Der Dialog erklärt den Aufbau der Datei.
2. Die Datei muss **UTF-8** sein, getrennt durch **Komma oder Semikolon**, erste Zeile = Spaltenüberschriften.
3. **Pflichtspalten:** Artikel-Nr., Beschreibung, Hersteller, Warengruppe. **Optional:** Beschreibung_2, Soll, Meldebestand, Mindestbestand, Bestand, Preis, Verpackungseinheit, Bestellmenge, QR-Code, Lieferant (muss schon angelegt sein), Lagerort-Code oder Lagerort-Name, Alternativcodes.
4. Zuerst **Test-Import**: Die Vorschau zeigt pro Zeile, was passieren würde (neu, ändern, Fehler).
5. Passt alles: **Importieren**.

### 8.6 Hyreka Einmalimport

Für die einmalige Übernahme von Artikeln aus Hyreka:

1. **Hyreka Einmalimport** tippen.
2. **Hyreka-CSV auswählen** (Semikolon-getrennt, UTF-8).
3. **Lieferanten beibehalten (Abgleich-Modus)**: Ist das an, behalten Artikel mit Lieferant ihren Lieferanten, nur Artikel ohne Lieferant bekommen den aus Hyreka.
4. Optional einen **Standard-Parent für neue Lagerorte** wählen. Fehlende Lieferanten und Lagerorte (Regal/Fach, Schrank/Schublade) werden automatisch angelegt.
5. Vorschau prüfen und importieren. Funktioniert nur online.

### 8.7 Exportieren und QR-Etiketten

- **Artikel exportieren (CSV)**: die aktuell gefilterte Liste als Datei für Excel.
- **QR-Katalog (PDF)**: QR-Etiketten der gefilterten Artikel zum Ausdrucken. Das Aussehen stellst du unter **Lagereinstellungen → QR-Wagenkatalog Vorlage** ein (Kapitel 17.3).

---

## 9. Bestellungen und Wareneingang

Unter **Bestellungen** gibt es vier Reiter: **Vorschläge**, **Offen**, **Wareneingang** und **Archiv**. Eine Bestellung läuft so:

**Vorschlag** → **Entwurf** → **Bestellt** → (Teil-)Lieferungen im **Wareneingang** → automatisch **Archiviert**, sobald alles geliefert ist.

### 9.1 Bestellvorschläge

Der Reiter **Vorschläge** zeigt alle Artikel, die nachbestellt werden sollten.

| Spalte | Bedeutung |
|--------|-----------|
| **Aktuell** | Bestand jetzt |
| **Soll** | Sollbestand des Artikels |
| **Zulauf** | Schon bestellt, aber noch nicht geliefert |
| **Benötigt** | Fehlmenge zum Soll (Soll − Aktuell); der Zulauf ist schon abgezogen |
| **Menge bestellen** | Vorschlag, den du ändern kannst. Verpackungseinheit und feste Bestellmenge werden berücksichtigt. |

Filter und Optionen:

- **Lager**: nur ein bestimmtes Lager.
- **Lieferant filtern**.
- **Nur Mindestbestand unterschritten**: nur dringende Artikel.
- **Bestand anderer Niederlassungen**: zeigt, ob eine andere Niederlassung den Artikel hat (vielleicht lohnt sich ein Umlagern statt Bestellen).
- **Reichweite-Basis** (30 bis 365 Tage): Zeitraum, aus dessen Verbrauch die Reichweite berechnet wird.

**Artikel ohne Lieferant** sind „nicht bestellbar“. Über **Artikeldaten öffnen** trägst du den Lieferanten nach.

### 9.2 Bestellung erstellen – Schritt für Schritt

1. Im Reiter **Vorschläge** die Mengen prüfen und anpassen (0 = nicht bestellen).
2. **Bestellungen erstellen** tippen. Pro Lieferant entsteht eine eigene Bestellung.
3. Im Fenster **Positionen prüfen** noch einmal kontrollieren. Netto-Preis und MwSt. sind optional. Dann **Bestellung aufgeben**.
4. Wähle, was passieren soll:
   - **Bestellen und PDF herunterladen**: Die Bestellung bekommt eine Bestellnummer, Status **Bestellt**, und das PDF wird heruntergeladen.
   - **Bestellen und im Mailprogramm öffnen**: Wie oben, zusätzlich öffnet sich dein E-Mail-Programm (z. B. Outlook) mit einer vorbereiteten Mail an den Lieferanten. Die E-Mail-Adresse kannst du vorher prüfen. **Das PDF musst du selbst an die Mail anhängen** – es liegt in deinem Download-Ordner. Das Programm verschickt keine E-Mails selbst.
   - **Als Entwurf speichern**: Die Bestellung wird nur gespeichert (Status **Entwurf**), z. B. um sie später zu ergänzen.

**Artikel bestellen, der nicht in den Vorschlägen steht:** **Manuell bestellen** → Artikel suchen und hinzufügen → **Weiter zum Wizard** → wie oben.

### 9.3 Offene Bestellungen

Der Reiter **Offen** zeigt alle Bestellungen, die noch nicht archiviert sind. Filter: **Status** (Entwurf, Bestellt, Eingegangen, Storniert), **Lieferant**, **Jahr**, **Sortierung**. Überfällige Bestellungen sind gelb markiert und zeigen „seit X Tagen“.

Pro Bestellung:

- **Bearbeiten**: Bestellnummer, Status, Notiz und Positionen ändern (**Artikel hinzufügen**, **Position entfernen**, Menge, Netto-Preis, MwSt.). So machst du z. B. aus einem Entwurf eine Bestellung (Status **Bestellt**).
- **PDF herunterladen**.
- **Archivieren**: z. B. eine Bestellung, die nie vollständig geliefert wird.
- **Löschen**: nur bei Fehlern, lässt sich nicht rückgängig machen.

### 9.4 Wareneingang buchen – Schritt für Schritt

1. Reiter **Wareneingang** öffnen. Dort stehen alle bestellten, noch nicht vollständig gelieferten Bestellungen.
2. Bei der passenden Bestellung **Eingang** tippen.
3. Optional die **Lieferschein-Nr.** eintragen.
4. Jeden Artikel aus dem Paket scannen (**Barcode / Artikelnummer**). Das Programm schlägt die offene Menge vor. Mit **OK übernehmen** bestätigen (oder den **CONFIRM-QR** scannen).
5. Kam alles vollständig: **Rest für alle** setzt bei allen Positionen die komplette offene Menge.
6. Die Spalte **Jetzt eingehend** prüfen und **Buchen** tippen. Ohne Lieferscheinnummer fragt das Programm noch einmal nach (**Ohne Nummer buchen** oder nachtragen).

Was passiert dann:

- Die Teile werden auf den **Lagerort des jeweiligen Artikels** eingebucht.
- Ist alles geliefert, wird die Bestellung automatisch **archiviert**.
- Fehlt noch etwas, bleibt sie **Bestellt**. Kommt der Rest später, öffnest du sie wieder mit **Eingang** und buchst die nächste Teillieferung, mit eigener Lieferscheinnummer.

Unterbrichst du einen Wareneingang, merkt sich das Programm die gescannten Positionen (**Vorgemerkter Entwurf geladen**). Sie sind erst nach **Buchen** eingebucht.

**CONFIRM-QR:** Über **CONFIRM – QR-Code drucken** druckst du einen Code, der „OK übernehmen“ auslöst. Aufgehängt am Wareneingang sparst du dir das Tippen.

### 9.5 Archiv

Im Reiter **Archiv** stehen alle abgeschlossenen Bestellungen mit Bestell- und Empfangsdatum. **PDF im Browser anzeigen**, **PDF herunterladen**, **Wiederherstellen** (zurück nach **Offen**) oder **Endgültig löschen**.

---

## 10. Fahrzeugbestände, Nachschub und Fahrzeugwechsel

### 10.1 Fahrzeugbestände ansehen

Unter **Fahrzeugbestände** siehst du, was auf jedem Technikerfahrzeug ist.

1. Über **Techniker auswählen** oder **Fahrzeug auswählen** eingrenzen, oder in **Suche** nach Artikelcode, Beschreibung oder Kennzeichen suchen.
2. Jede Zeile zeigt **Ist**, **Soll** und den **Status**:

| Status | Bedeutung |
|--------|-----------|
| **Fehlbestand** (rot) | Nichts mehr da, obwohl ein Soll eingetragen ist |
| **Unterbestand** (orange) | Weniger als Soll |
| **OK** (grün) | Soll erreicht |
| **Überbestand** (blau) | Mehr als Soll |

Den Soll-Bestand ändert der Techniker selbst in **Mein Fahrzeug** (Kapitel 7.3).

### 10.2 Nachschub: Teile für Techniker bereitstellen

Fällt ein Fahrzeugartikel unter sein Soll, entsteht automatisch eine **Anforderung**. So arbeitest du sie ab:

1. Im **Dashboard** unter **Offene Anforderungen (Lager)** stehen Fahrzeug, Techniker, Artikel, Lagerort, **Fehlt** und **Im Lager**.
2. Teile aus dem Lager holen und für den Techniker hinlegen.
3. Bei der Anforderung die Menge eintragen und **Bereitstellen** tippen, oder **Alles** für die komplette Fehlmenge. Der Status wechselt auf **Bereitgestellt**. Mit **Rückgängig** machst du das zurück.
4. Der Techniker bekommt eine Benachrichtigung, holt die Teile ab und tippt in **Mein Fahrzeug** auf **+X vom Lager** (oder im Dashboard in seiner Teileübersicht auf **Erhalten**). Damit ist die Anforderung **erledigt** und der Bestand stimmt.

### 10.3 Fahrzeugwechsel: Ein Techniker bekommt ein neues Fahrzeug

Bekommt ein Techniker ein neues Fahrzeug, sollen die Teile aus dem alten Wagen mit umziehen, die alten Inventuren aber erhalten bleiben. Dafür gibt es **Fahrzeug ersetzen**. Es erledigt in einem Schritt, was sonst viele Handgriffe wären: neues Fahrzeug anlegen, Bestand umbuchen, Techniker umstellen und das alte Fahrzeug stilllegen.

**Wer darf das?** Benutzer mit den Rechten **Fahrzeuge anlegen**, **Fahrzeuge bearbeiten** und **Bestand verwalten/klonen**, also normalerweise der Administrator. Ohne diese Rechte erscheint das Symbol nicht.

#### Wann nehme ich was?

| Situation | Richtig ist |
|-----------|-------------|
| Techniker bekommt einen anderen Wagen, die Teile ziehen mit um | **Fahrzeug ersetzen** (dieses Kapitel) |
| Fahrzeug wird ohne Nachfolger abgegeben, z. B. Techniker scheidet aus | **Fahrzeug stilllegen** (Kapitel 10.4) |
| Kennzeichen wurde falsch eingetippt | Fahrzeug **Bearbeiten** und Kennzeichen korrigieren |
| Neuer, zusätzlicher Kollege mit eigenem Wagen | **Fahrzeug anlegen** (Kapitel 15.4), optional **Bestand klonen** für die Soll-Mengen |
| Fahrzeug wurde versehentlich angelegt und nie benutzt | **Löschen** |

#### Vorher: Inventur des alten Fahrzeugs buchen

Läuft gerade eine Inventur, in der das alte Fahrzeug schon gezählt wurde, muss diese Zählung **gebucht** sein (Kapitel 11.4, **Prüfen & buchen** beim Techniker). Sonst würden die Differenzen später auf ein stillgelegtes Fahrzeug gebucht. Die App prüft das selbst: Gibt es noch ungebuchte Differenzen, lehnt sie den Wechsel ab und nennt die Inventur.

Bereits gebuchte oder abgeschlossene Inventuren stören nicht.

#### Schritt für Schritt

1. **Benutzer & Fahrzeuge** → Reiter **Fahrzeuge**.
2. In der Zeile des **alten** Fahrzeugs auf das Pfeil-Symbol ⇄ **Fahrzeug ersetzen** tippen.
3. Im Fenster **Neues Kennzeichen** eintragen. Die **Beschreibung** ist mit der des alten Fahrzeugs vorbelegt und kann geändert werden (z. B. „Busche – Sprinter 2027“).
4. **Ersetzen und Bestand umbuchen** tippen.
5. Oben erscheint eine grüne Meldung, z. B. „H-RR 1471 wurde durch H-RR 1472 ersetzt: 38 Positionen (412 Stück) umgebucht, 1 Techniker umgestellt.“
6. Den Techniker bitten, die App einmal **neu zu laden** (am Handy: App schließen und wieder öffnen). Danach sieht er unter **Mein Fahrzeug** das neue Kennzeichen mit seinem kompletten Bestand.

#### Was genau passiert

| | Altes Fahrzeug | Neues Fahrzeug |
|---|---|---|
| **Ist-Bestand** | geht auf 0 | übernimmt jeden Artikel mit derselben Menge |
| **Soll-Mengen** | – | werden übernommen |
| **Offene Anforderungen (Fehlteile)** | – | hängen jetzt am neuen Fahrzeug, bereitgestellte Teile bleiben bereitgestellt |
| **Techniker** | – | jeder Benutzer, dem das alte Fahrzeug zugeordnet war, bekommt das neue |
| **Inventuren** | bleiben vollständig erhalten, mit altem Kennzeichen | starten ab jetzt hier |
| **Bewegungshistorie** | alle alten Buchungen bleiben | neue Buchungen ab dem Wechsel |
| **Status** | **archiviert** (stillgelegt) | aktiv |

**In der Bewegungshistorie** (Kapitel 12.1) steht der Wechsel als zwei **Korrektur**-Buchungen pro Artikel mit Quelle **Fahrzeugwechsel** und der Notiz „Fahrzeugwechsel H-RR 1471 → H-RR 1472“: eine mit minus aus dem alten, eine mit plus in das neue Fahrzeug. Diese Buchungen zählen in den Berichten **nicht als Verbrauch**.

#### Das alte Fahrzeug nach dem Wechsel

- Es verschwindet aus allen Auswahllisten (Fahrzeugbestände, Benutzer, Inventur, Bestand klonen), damit niemand versehentlich darauf bucht.
- Es lässt sich nicht mehr bearbeiten, damit sein Kennzeichen in den alten Inventuren stimmt.
- In alten Inventuren steht der Techniker in der Übersicht **pro Mitarbeiter** weiter mit dem alten Kennzeichen, Prüfen und Export zeigen die alten Zählungen.
- Sein Kennzeichen ist wieder frei und kann später einem anderen Fahrzeug gegeben werden (siehe „Kennzeichen kommt wieder“ unten).
- Ansehen: unter der Fahrzeugliste das Häkchen **Ersetzte und stillgelegte (archivierte) Fahrzeuge anzeigen** setzen. Die Liste zeigt Kennzeichen, Beschreibung, **Ersetzt durch** (oder „stillgelegt“) und **Archiviert am**.

**Handy war offline?** Hat das Handy des Technikers noch Buchungen oder Inventur-Zählungen für das alte Fahrzeug gespeichert, landen sie beim Synchronisieren automatisch auf dem neuen Fahrzeug. Es geht nichts verloren.

#### Meldungen und was sie bedeuten

| Meldung | Was tun |
|---------|---------|
| „Für H-RR 1471 gibt es noch … nicht gebuchte Inventur-Position(en) (Inventur …)“ | Die genannte Inventur öffnen, beim Techniker **Prüfen & buchen**, dann erneut ersetzen. |
| „Kennzeichen bereits vergeben“ | Ein anderes **aktives** Fahrzeug hat dieses Kennzeichen schon. Kennzeichen prüfen. Archivierte Fahrzeuge blockieren ein Kennzeichen nicht. |
| „Dieses Fahrzeug wurde bereits ersetzt.“ | Der Wechsel ist schon passiert, z. B. von einem Kollegen. Liste neu laden. |

#### Häufige Fragen

**Kann ich einen Wechsel rückgängig machen?** Nicht über die App. Deshalb vor dem Tippen auf **Ersetzen und Bestand umbuchen** das Kennzeichen prüfen. Im Notfall die IT fragen.

**Der neue Wagen behält das alte Kennzeichen. Was nun?** Bleiben Techniker und Teile gleich und ändert sich nur der Wagen, ist kein Wechsel in der App nötig: Fahrzeug **Bearbeiten** und die Beschreibung anpassen.

**Sind die Teile wirklich im neuen Wagen?** Die App bucht genau den Bestand um, der im System stand. Weicht das ab, beim nächsten Mal in der Inventur zählen.

> **Das alte Fahrzeug nie löschen.** Beim Löschen verlieren seine Inventuren die Fahrzeug-Zuordnung, Bestand, Inventur-Status und Lagerort gehen verloren. **Auch nicht einfach das Kennzeichen umbenennen**, wenn es ein anderer Wagen ist: Sonst steht die ganze alte Historie samt Inventuren plötzlich unter dem neuen Kennzeichen.

### 10.4 Fahrzeug stilllegen (ohne Nachfolger)

Wird ein Fahrzeug abgegeben und kommt kein neues dafür, z. B. weil ein Techniker ausscheidet, legst du es **still**. Wie beim Ersetzen wird es archiviert, nicht gelöscht: Inventuren und Buchungen bleiben erhalten.

**Wer darf das?** Benutzer mit den Rechten **Fahrzeuge bearbeiten** und **Bestand verwalten/klonen**.

**Vorher:** Wie beim Ersetzen müssen gezählte, aber noch nicht gebuchte Inventur-Positionen des Fahrzeugs erst gebucht werden (Kapitel 11.4).

**Schritt für Schritt:**

1. **Benutzer & Fahrzeuge** → Reiter **Fahrzeuge**.
2. In der Zeile des Fahrzeugs auf das Ein/Aus-Symbol ⏻ **Fahrzeug stilllegen** tippen.
3. Wählen, was mit den Teilen passiert:
   - **Teile ins Lager zurückbuchen** (Standard): Lager auswählen. Das **Teilelager** ist vorausgewählt, wenn es so heißt. Jeder Artikel geht auf seinen eigenen Lagerplatz, wenn der in diesem Lager liegt (z. B. Regal TL-R1), sonst direkt ins Lager.
   - **Teile auf dem Fahrzeug lassen**: Der Bestand bleibt beim stillgelegten Fahrzeug stehen, z. B. wenn der Wagen mit Teilen verkauft oder später ausgeräumt wird.
4. **Stilllegen** tippen. Die grüne Meldung zeigt, wie viele Teile zurückgebucht wurden oder auf dem Fahrzeug bleiben.

**Was passiert:**

| | Teile ins Lager | Teile bleiben auf dem Fahrzeug |
|---|---|---|
| **Ist-Bestand** | geht ins gewählte Lager, Fahrzeug steht auf 0 | bleibt beim Fahrzeug |
| **Soll-Mengen** | entfallen | werden auf 0 gesetzt |
| **Offene Anforderungen** | werden entfernt | werden entfernt |
| **Techniker** | verliert die Fahrzeug-Zuordnung | verliert die Fahrzeug-Zuordnung |
| **Bewegungshistorie** | pro Artikel zwei Korrektur-Buchungen „Fahrzeug stillgelegt“ (minus Fahrzeug, plus Lager) | keine Buchung |
| **Inventuren** | bleiben erhalten | bleiben erhalten |

Das Kennzeichen ist danach wieder frei.

> **Hinweis:** Die Übersicht **pro Mitarbeiter** einer alten Inventur listet nur Mitarbeiter, die gerade ein Fahrzeug oder Lager haben, oder die der Inventur fest zugeordnet waren. Ein ausgeschiedener Techniker ohne Fahrzeug fehlt dort dann. Seine Zählungen sind trotzdem da: in der Gesamtansicht der Inventur und im Export.

### 10.5 Kennzeichen kommt wieder

Ein Kennzeichen ist nur unter den **aktiven** Fahrzeugen einer Niederlassung eindeutig. Ist ein Kennzeichen ein paar Jahre weg und kommt dann an einem anderen Fahrzeug mit einem anderen Techniker zurück, legst du einfach ein neues Fahrzeug mit diesem Kennzeichen an (Kapitel 15.4). Das ist ein eigener Datensatz:

- Die alten Inventuren und Buchungen bleiben beim archivierten Fahrzeug.
- Das neue Fahrzeug startet leer, mit eigener Historie.
- In der Liste der archivierten Fahrzeuge und in alten Inventuren unterscheidest du beide über **Beschreibung** und **Archiviert am**.

> **Tipp:** Schreib in die **Beschreibung** immer Techniker und Fahrzeugtyp, z. B. „Müller – Caddy“. Dann sind zwei Fahrzeuge mit gleichem Kennzeichen auch Jahre später klar auseinanderzuhalten.

### 10.6 Wie lange bleiben archivierte Fahrzeuge? Endgültig löschen

Inventuren und Buchungen müssen **10 Jahre** aufbewahrt werden (HGB/GoBD). Deshalb gilt für archivierte Fahrzeuge:

- Die App löscht sie **nie von selbst**.
- Löschen kann sie ein Administrator (Recht **Fahrzeuge löschen**) von Hand, aber erst **10 Jahre nach der letzten Buchung oder Inventur** des Fahrzeugs. Gezählt wird ab dem spätesten dieser Daten: letzte Buchung auf dem Fahrzeug, letzte Inventur, in der es gezählt wurde, oder Archivierung.

**So siehst du die Frist:** Häkchen **Ersetzte und stillgelegte (archivierte) Fahrzeuge anzeigen**. Die Liste zeigt pro Fahrzeug **Letzte Buchung/Inventur** und **Löschbar ab**. Vorher ist der Löschen-Knopf ausgegraut, der Hinweis beim Darüberfahren nennt das Datum.

**Endgültig löschen:**

1. In der Archivliste beim Fahrzeug auf 🗑 **Endgültig löschen** tippen (nur aktiv, wenn „Löschbar ab“ erreicht ist).
2. Das Fenster zeigt, was gelöscht wird, und **Endgültig löschen** bestätigen.

**Was dabei gelöscht wird:**

| Wird gelöscht | Bleibt erhalten |
|---------------|-----------------|
| Das Fahrzeug und sein Fahrzeug-Lagerort | Die Inventuren selbst (Name, Datum, Status) |
| Seine Inventurzeilen und sein Inventur-Status | Die Zeilen aller anderen Fahrzeuge und Lager in diesen Inventuren |
| Alle Buchungen dieses Fahrzeugs in der Bewegungshistorie | Buchungen anderer Fahrzeuge und der Lager |
| Ein noch auf dem Fahrzeug stehender Restbestand | Ein Nachfolger-Fahrzeug (verliert nur den Verweis auf den Vorgänger) |

Das Löschen lässt sich **nicht rückgängig** machen. Wer die Daten länger braucht, macht vorher eine Datensicherung (Kapitel 18).

> **Warum nicht einfach früher löschen?** Die App lässt es nicht zu: Vor Ablauf der Frist antwortet sie mit „Archivierte Fahrzeuge müssen 10 Jahre aufbewahrt werden. … kann ab … gelöscht werden.“ **Aktive** Fahrzeuge lassen sich weiter sofort löschen, das ist aber nur für versehentlich angelegte gedacht. Ein benutztes Fahrzeug immer **ersetzen** oder **stilllegen**.

---

## 11. Inventur

Aufruf unter **Inventur** oder über die Dashboard-Kachel **Offene Inventuren** (ein Klick öffnet die laufende Inventur, Desktop und App).

Mehrere Mitarbeiter zählen gleichzeitig in einer Inventur. Jeder zählt nur seinen eigenen **Bereich**, der Manager prüft und bucht pro Mitarbeiter.

### 11.1 Sitzung erstellen (Manager)

1. Unter **Inventur-Sitzungen** auf **Neue Inventur starten** tippen.
2. **Inventur-Name** eingeben, z. B. „Inventur 2026“.
3. Optional **Warenort / Bereich** eintragen, z. B. „Lagerhalle Nord“ (nur zur Beschriftung).
4. Unter **Zugewiesen an (optional)** die Mitarbeiter auswählen, die zählen sollen (Techniker, Lager-Mitarbeiter). Bleibt das Feld leer, sehen alle Benutzer der Niederlassung die Inventur.
5. **Starten**. Die Inventur steht jetzt bei allen zugeordneten Mitarbeitern als offen, im Dashboard unter **Offene Inventuren**.

**Niederlassungen:** Jede Inventur gehört zu genau einer Niederlassung. Benutzer sehen nur Inventuren ihrer eigenen Niederlassung. Manager können nur Mitarbeiter der eigenen Niederlassung zuordnen. Startet der Super-Administrator eine Inventur, bekommt sie die Niederlassung der zugeordneten Mitarbeiter. Er muss deshalb Mitarbeiter zuordnen, sonst sieht nur er selbst die Inventur. Mitarbeiter aus verschiedenen Niederlassungen in einer Inventur sind nicht möglich: pro Niederlassung eine eigene Inventur starten.

### 11.2 Bereiche: wer zählt was?

| Benutzer | Inventurbereich |
|----------|-----------------|
| Techniker | Nur das eigene Fahrzeug. Ein zusätzlich zugeordnetes Lager (z. B. Teilelager zum Entnehmen von Teilen) gehört **nicht** dazu. |
| Lager-Mitarbeiter | Die zugeordneten Lager inklusive aller Unter-Lagerorte (Regale, Fächer). |
| Manager | Sieht alle Bereiche und alle Positionen. |

- Mitarbeiter sehen nur die Positionen ihres eigenen Bereichs und die, die sie selbst erfasst haben – nicht die der Kollegen.
- Lager-Mitarbeiter sehen keinen Fahrzeug-Status, Techniker nur den ihres eigenen Fahrzeugs.

### 11.3 Inventur durchführen (Mitarbeiter)

**Am Handy:**

1. Die Inventur öffnen (Dashboard → **Offene Inventuren** oder Menü → **Inventur**).
2. **Scannen** tippen und den Artikel scannen.
3. Im Fenster **Menge erfassen** die gezählte Stückzahl eingeben und **Übernehmen** tippen.
4. Den nächsten Artikel scannen.

**Am PC:**

1. Unter **Neue Position erfassen** den **Artikel** auswählen oder die **Artikelnummer manuell** eingeben und **Manuell übernehmen** tippen.
2. Die **Gezählte Menge** eintragen. Die **Erwartete Menge** ist schon vorbelegt.
3. Optional eine **Notiz** schreiben.
4. **Position erfassen** tippen.

Gut zu wissen:
- **Soll-Menge:** Bei Fahrzeugen ist das Soll immer der Bestand dieses Fahrzeugs. Ist der Artikel laut System nicht auf dem Fahrzeug, ist das Soll 0 (nicht der Regalbestand).
- **Artikel an mehreren Orten:** Wird ein schon gezählter Artikel erneut gescannt oder gewählt (z. B. Fahrzeug und Tasche), erscheint „Dieser Artikel wurde bereits gezählt: X Stk.". Dann:
  - **Dazuzählen** (Standard, auch per Enter): bisherige Menge + neue Menge
  - **Ersetzen**: die neue Menge ersetzt die alte (zum Korrigieren)
  
  Das gilt am Handy und am Desktop. Die Summe wird vorab angezeigt.
- **Fortschritt:** „X / Y erfasst" und „Z fehlen" beziehen sich auf den eigenen Bereich.
- **Fehlende Artikel:** Ein Klick auf „Z fehlen" öffnet die Liste aller Artikel mit Bestand im eigenen Bereich, die noch nicht gezählt sind: Lagerort, Artikelnummer, Bezeichnung, Hersteller, Warengruppe und Bestand. Mit Suche und **Als CSV exportieren**.
- **Einreichen:** Wenn alles gezählt ist, „Fertig (zur Prüfung)" bzw. **Einreichen**. Danach kann der Mitarbeiter bis zur Freigabe nichts mehr ändern. Lager-Mitarbeiter reichen nur ihren eigenen Lagerbereich ein, die anderen zählen weiter.

> Mitarbeiter buchen nie selbst. Gebucht wird ausschließlich vom Manager.

### 11.4 Prüfen und buchen pro Mitarbeiter (Manager)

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

### 11.5 Erfasste Positionen und Export

- Manager sehen in „Erfasste Positionen" die Spalte **Erfasst von** und können **Nach Benutzer gruppieren**. Positionen aus der Zeit vor v4.10 erscheinen als „Unbekannt". Gespeichert wird nur die Benutzer-ID (DSGVO); angezeigt wird der aktuelle Anzeigename.
- **Benutzer für Export:** Der Export enthält genau den Bereich des gewählten Mitarbeiters. Ohne Auswahl wird alles exportiert. Techniker exportieren nur ihr eigenes Fahrzeug. CSV nur für Manager, Excel für alle.

### 11.6 Finalisieren (Manager)

- **Finalisieren & buchen** schließt die Inventur ab und bucht nur noch, was nicht schon pro Mitarbeiter gebucht wurde.
- Abgeschlossene Inventuren unterliegen der Aufbewahrungspflicht (§ 257 HGB, § 147 AO) und können nicht manuell gelöscht werden.
- In der Liste **Inventur-Sitzungen** gibt es pro Inventur drei Export-Symbole: **Als Excel exportieren**, **Als CSV exportieren (nur Manager)** und **Protokoll mit Buchungen (Excel)**.

### 11.7 Inventur-Vorlage: Aussehen der Excel-Liste

Die **Inventur-Vorlage** legt fest, **wie die Excel-Liste aussieht**, die du beim Export bekommst: Kopfbereich mit Logo und Firmenname, welche Spalten in welcher Reihenfolge stehen, Summen und Fußbereich. Sie bestimmt **nicht**, welche Artikel gezählt werden.

So richtest du sie ein (Menü → **Lagereinstellungen** → Reiter **Inventur-Vorlage**, Recht „Inventur-Vorlagen verwalten“):

1. In Excel eine Datei gestalten, wie die fertige Liste aussehen soll (Logo, Überschrift, Kopfdaten).
2. **Genau eine Tabellenzeile** anlegen, in der für jede Spalte ein Platzhalter steht, z. B. `{{line.item.code}}` (Artikelnummer), `{{line.item.description}}` (Bezeichnung), `{{line.expected}}` (Soll), `{{line.counted}}` (gezählt) und `{{line.difference}}` (Differenz). Diese Zeile wird beim Export **für jede erfasste Position wiederholt**.
3. Im Kopf- oder Fußbereich weitere Platzhalter einsetzen, z. B. `{{session.name}}` (Name der Inventur), `{{company.name}}` (Firmenname) oder `{{totals.counted}}` (Summe gezählt). Die vollständige Liste steht unten auf der Seite unter **Platzhalter-Legende**.
4. Die Datei als `.xlsx` speichern und mit **Neue Vorlage hochladen** hochladen.
5. Beim nächsten Excel-Export aus der Inventur wird die Liste nach dieser Vorlage gefüllt.

Mit **Vorlage herunterladen** holst du die aktive Vorlage zum Bearbeiten zurück, mit **Vorlage löschen** entfernst du sie.

---

## 12. Bewegungen und Berichte

Unter **Bewegungen & Berichte** (Administrator) gibt es zwei Reiter.

### 12.1 Bewegungshistorie

Hier steht jede einzelne Buchung: wann, welcher Artikel, wie viel, von wem, mit **Quelle** und **Notiz**.

**Filtern:**

1. Oben die Filter setzen: **Lager**, **Artikel (Suche)**, **Fahrzeug**, **Benutzer**, **Typ** (Einbuchung/Ausbuchung), Zeitraum **Von** / **Bis** und **Vorgangsnummer / Quelle**.
2. **Fahrzeugbuchungen einschließen** zeigt zusätzlich die Buchungen in Technikerfahrzeugen.
3. Darüber stehen die Summen **Einbuchungen** und **Ausbuchungen** für den gewählten Zeitraum.

In der Spalte **Quelle** steht, woher eine Buchung kommt, z. B. die Bestellnummer beim Wareneingang, „Bereitgestellt für H-RR 1965“, **Fahrzeugwechsel** bei einem ersetzten (Kapitel 10.3) oder **Fahrzeug stillgelegt** bei einem stillgelegten Fahrzeug (Kapitel 10.4). Gibt es zu einer Vorgangsnummer einen Lieferschein, öffnest du ihn über **Lieferschein öffnen**.

**Bereinigung (Manager):** Alte Bewegungen löschen (**Lösche Bewegungen vor** einem Datum, optional nur einen **Typ**). Achtung: Buchungen sind steuerlich 10 Jahre aufzubewahren (GoBD). Nur nutzen, wenn du dir sicher bist.

### 12.2 Berichte & Analysen

Oben wählst du **Lager**, **Fahrzeugbuchungen einschließen** und darunter einen Bericht:

| Bericht | Was er zeigt |
|---------|--------------|
| **Artikel-Auswertung** | Pro Artikel: Entnahmen und Eingänge (Anzahl und Menge) und die letzte Bewegung, für einen Zeitraum **Von**/**Bis**. Filter nach **Hersteller** und **Produktgruppe**, Export mit **CSV Export**. |
| **Verbrauchstrend** | Wie sich der Verbrauch über 30 Tage, 90 Tage, 6 Monate oder 1 Jahr entwickelt, optional für einen Artikel. |
| **Slow-Mover / Dead-Stock** | Artikel, die lange nicht bewegt wurden (**Schwellwert** in Tagen einstellbar). Kandidaten zum Abbauen. |
| **Verbrauchsprognose** | Für 7 bis 365 Tage: Verbrauch, Ø pro Tag, erwarteter Bedarf, wie viel bestellt werden müsste und wie viele Tage der Bestand reicht. **Nur Bedarf** zeigt nur Artikel, bei denen es knapp wird. Export mit **CSV**. |

**GDPdU-Export:** Für die Betriebsprüfung (§ 147 AO) lädt der Knopf mit dem ZIP-Symbol alle Bewegungen des Zeitraums als prüfungsgerechtes ZIP herunter.

---

# Teil C – Verwaltung (Administrator)

## 13. Lagerorte

Lagerorte bilden ab, wo Teile physisch liegen. Sie sind als Baum aufgebaut:

```
Teilelager            (Typ: Lager)
├── Regal 1 / Fach 1  (Typ: Regal/Fach)
├── Regal 1 / Fach 2
└── Schrank 8 / Schublade 5  (Typ: Schrank/Schublade)
Tonerlager            (Typ: Lager)
└── Regal 4 / Fach 4
```

### 13.1 Lagerort anlegen

1. **Lagerorte** → **Lagerort anlegen**.
2. **Typ** wählen:
   - **Lager**: ein ganzes Lager, z. B. „Teilelager“.
   - **Regal/Fach**: Gib **Regal Nummer** und **Fach Nummer** ein. Der Name „Regal X / Fach Y“ wird automatisch gebildet.
   - **Schrank/Schublade**: Gib **Schrank Nummer** und **Schublade Nummer** ein. Der Name wird automatisch gebildet.
3. **Übergeordneter Lagerort**: Bei Regalen und Schränken das Lager wählen, zu dem sie gehören.
4. **Speichern**.

Mit **Standard-Parent für neue Lagerorte** legst du fest, welches Lager beim Anlegen automatisch vorausgewählt ist.

### 13.2 Warum die Zuordnung wichtig ist

- Benutzer, denen ein **Lager** zugeordnet ist, sehen nur Artikel, Bestände und Bestellvorschläge dieses Lagers inklusive aller Regale darunter.
- In der Inventur zählt ein Lager-Mitarbeiter alles in seinem Lager und allen Unter-Lagerorten.
- Hängt ein Regal unter dem falschen Lager, landet es in den falschen Bestellvorschlägen und der falschen Inventur.

Ändern mit **Bearbeiten**, entfernen mit **Löschen**. Vorher die Artikel einem anderen Lagerort zuweisen.

---

## 14. Lieferanten

1. **Lieferanten** → **Lieferant anlegen**.
2. Ausfüllen: **Name**, **Lager-Zuweisung** (für welches Lager er liefert, oder „Kein Lager“), **Kontaktperson**, **Telefon**, **E-Mail** (wird für die Bestell-Mail vorgeschlagen), **Kundennummer** (deine Nummer beim Lieferanten), Adresse und **Notizen**.
3. **Speichern**.

Danach im Artikel unter **Lieferant** auswählen (Kapitel 8.2). Bestellvorschläge gruppieren automatisch nach Lieferant.

---

## 15. Benutzer, Rollen und Fahrzeuge

Alles unter **Benutzer & Fahrzeuge** mit den Reitern **Benutzer**, **Rollen verwalten**, **Rollenrechte-Matrix**, **Benutzer-Overrides** und **Fahrzeuge**.

### 15.1 Benutzer anlegen und ändern

1. Reiter **Benutzer** → **Benutzer anlegen**.
2. Ausfüllen:

| Feld | Bedeutung |
|------|-----------|
| **Benutzername** | Zum Anmelden |
| **Anzeigename** | So erscheint der Name überall im Programm |
| **E-Mail (optional)** | Für „Passwort vergessen“ |
| **Passwort** | Mindestens 8 Zeichen. Der Benutzer sollte es danach über „Passwort vergessen“ selbst ändern. |
| **Rolle** | Administrator, Lager, Techniker oder eine eigene Rolle |
| **Niederlassung** | Zu welcher Niederlassung der Benutzer gehört. Leer = Super-Administrator (nur für die IT). |
| **Lager (Mehrfachauswahl)** | Lager, die der Benutzer sieht und in der Inventur zählt. Leer = alle Lager der Niederlassung. Bei Technikern nur das Lager, aus dem sie Teile holen; ihre Inventur ist immer nur das Fahrzeug. |
| **Fahrzeug (optional)** | Das Fahrzeug des Technikers |

3. **Speichern**.

**Passwort zurücksetzen:** Benutzer **Bearbeiten**, ins Feld **Neues Passwort** ein neues eintragen, **Speichern**. Leer lassen = Passwort bleibt.

**Benutzer löschen:** **Löschen** und bestätigen. Seine Buchungen bleiben erhalten, zeigen aber keinen Benutzer mehr. Für einen Mitarbeiter, der nur vorübergehend nicht arbeitet, besser das Passwort ändern statt löschen.

### 15.2 Rechte anpassen

- **Rollenrechte-Matrix**: Alle Rollen und Rechte auf einen Blick. Ein Klick auf eine Zelle schaltet ein Recht für die ganze Rolle an oder aus.
- **Benutzer-Overrides**: Abweichungen für einzelne Benutzer. Ein Klick auf ein blaues Rollenrecht **entzieht** es diesem Benutzer, ein Klick auf ein leeres Feld gibt ihm ein Recht **zusätzlich**.

Wichtige Rechte für die Inventur: „Inventuren durchführen“ (zählen), „Inventuren verwalten“, „Inventuren abschließen“, „Inventur-Vorlagen verwalten“.

### 15.3 Eigene Rollen

Reiter **Rollen verwalten** → **Rolle anlegen** → **Name** und **Beschreibung** → **Speichern**. Danach in der **Rollenrechte-Matrix** die Rechte setzen. Die System-Rollen (Administrator, Lager, Techniker) lassen sich nicht umbenennen oder löschen.

### 15.4 Fahrzeuge

**Fahrzeug anlegen:**

1. Reiter **Fahrzeuge** → **Fahrzeug anlegen**.
2. **Kennzeichen** (wird automatisch groß geschrieben) und **Beschreibung** eintragen, z. B. den Namen des Technikers.
3. Nur als **Super-Administrator** (ohne eigene Niederlassung): **Niederlassung** wählen, zu der das Fahrzeug gehört. Gibt es nur eine Niederlassung, ist sie schon ausgewählt. Alle anderen Benutzer legen Fahrzeuge automatisch in ihrer eigenen Niederlassung an und sehen das Feld nicht.
4. **Speichern**.
5. Dem Techniker das Fahrzeug zuordnen: Reiter **Benutzer** → Techniker **Bearbeiten** → Feld **Fahrzeug**.

Kann ein Fahrzeug nicht gespeichert werden, zeigt das Fenster den Grund an, z. B. „Kennzeichen bereits vergeben“ oder „Bitte eine Niederlassung für das Fahrzeug wählen.“

**Symbole in der Fahrzeugliste:**

| Symbol | Funktion |
|--------|----------|
| ✎ **Bearbeiten** | Kennzeichen oder Beschreibung ändern. Kennzeichen nur bei Tippfehlern ändern. |
| ⇄ **Fahrzeug ersetzen** | Fahrzeugwechsel eines Technikers mit Umbuchung des Bestands, siehe Kapitel 10.3 |
| ⏻ **Fahrzeug stilllegen** | Fahrzeug ohne Nachfolger abgeben, Teile ins Lager oder auf dem Fahrzeug lassen, siehe Kapitel 10.4 |
| 🗑 **Löschen** | Nur für versehentlich angelegte, nie benutzte Fahrzeuge. Bestand und Inventur-Zuordnung gehen verloren. Archivierte Fahrzeuge erst nach 10 Jahren, siehe Kapitel 10.6. |

**Bestand klonen**: kopiert die Soll-Mengen eines Fahrzeugs auf ein anderes, z. B. für einen neuen Kollegen mit gleichem Einsatzgebiet. Mit **Ist-Mengen mitkopieren** auch die Mengen, das alte Fahrzeug behält seine aber trotzdem. Für einen Fahrzeugwechsel deshalb immer **Fahrzeug ersetzen** nutzen.

**Ersetzte und stillgelegte (archivierte) Fahrzeuge anzeigen**: Häkchen unter der Liste. Zeigt archivierte Fahrzeuge mit Nachfolger und Datum (Kapitel 10.3 bis 10.6).

Jedes Kennzeichen gibt es unter den **aktiven** Fahrzeugen einer Niederlassung nur einmal. Das Kennzeichen eines archivierten Fahrzeugs kann neu vergeben werden (Kapitel 10.5).

### 15.5 Datenschutz (DSGVO)

- Gespeichert wird nur, was für die Arbeit nötig ist: Benutzername, Anzeigename, optional E-Mail, Rolle, Zuordnungen und Einstellungen. Bei Buchungen und Inventur-Positionen wird nur die Benutzer-ID gespeichert, angezeigt wird der aktuelle Anzeigename.
- Möchte ein Mitarbeiter wissen, welche Daten gespeichert sind, oder sein Konto anonymisieren lassen, wendet er sich an den Administrator. Die Anonymisierung ersetzt Namen und E-Mail durch „Gelöschter Benutzer“; Buchungen bleiben für die Buchführung erhalten (§ 257 HGB). Sie ist unwiderruflich und wird derzeit von der IT über die Schnittstelle ausgeführt.
- Systemprotokolle im Archiv enthalten keine Benutzernamen, nur die Benutzer-ID.

---

## 16. Niederlassungen

Hat die Firma mehrere Standorte, bekommt jeder eine eigene **Niederlassung**. Die Daten sind strikt getrennt: Jede Niederlassung hat eigene Artikelbestände, Lager, Fahrzeuge, Bestellungen und Inventuren. Benutzer sehen nur ihre eigene Niederlassung. Nur der Super-Administrator sieht alle.

Anlegen (nur Super-Administrator):

1. **Niederlassungen** → **Neue Niederlassung**.
2. **Name**, optional **Niederlassungsnummer** (z. B. 400) und **Adresse**, **Niederlassung aktiv** anhaken.
3. Speichern. Danach die Benutzer unter **Benutzer & Fahrzeuge** dieser Niederlassung zuordnen.

In den Bestellvorschlägen kann die Option **Bestand anderer Niederlassungen** zeigen, ob ein Teil woanders vorrätig ist. Sonst gibt es keine niederlassungsübergreifenden Auswertungen.

---

## 17. Einstellungen

### 17.1 Firmendaten

Menü → **Firmendaten**:

- **Firmenname**, Adresse, **Telefon**, **E-Mail**: erscheinen auf Bestell-PDFs.
- **Standard-MwSt. (%)**: wird bei neuen Bestellpositionen vorbelegt und bleibt pro Position änderbar.
- **App-Logo**: erscheint im Programm und als App-Symbol auf dem Handy. Empfohlen: quadratisches PNG, z. B. 512 × 512.
- **Scan-Töne**: eigene Töne für erfolgreiche und fehlerhafte Scans hochladen, mit **Test** anhören, mit **Zurück zum Standard-Ton** zurücksetzen.

### 17.2 E-Mail Einstellungen

Der Mailserver wird für „Passwort vergessen“ und Benachrichtigungen gebraucht. Bestellungen verschickst du über dein eigenes Mailprogramm (Kapitel 9.2).

1. Menü → **E-Mail Einstellungen**.
2. **SMTP Host**, **Port**, **Benutzername**, **Passwort** (leer lassen = unverändert), **Absender-Adresse** und **SSL/TLS verwenden** eintragen. Die Daten bekommst du von deinem E-Mail-Anbieter oder der IT.
3. Unter **Test-Empfänger** deine Adresse eintragen und eine Testmail schicken.
4. Speichern. Änderungen gelten sofort.

### 17.3 Lagereinstellungen

Menü → **Lagereinstellungen**, vier Reiter:

- **E-Mail-Vorlagen**: Betreff und Text der Bestell-Mail, die sich in deinem Mailprogramm öffnet.
- **Bestell-PDF Designer**: Aussehen des Bestell-PDFs (Logo, Kopf- und Fußzeile, Spalten). Preis-Spalten sind standardmäßig ausgeblendet und müssen bewusst eingeblendet werden.
- **QR-Wagenkatalog Vorlage**: Aussehen der QR-Etiketten bzw. des QR-Katalogs (Größe, Felder, Logo).
- **Inventur-Vorlage**: Aussehen der Excel-Liste beim Inventur-Export, siehe Kapitel 11.7.

---

## 18. Datensicherung

Nur der Super-Administrator. Menü → **Datensicherung**.

### 18.1 Backup von Hand erstellen

Unter **Backup erstellen** drei Arten:

- **JSON-Backup**: alle Datenbankdaten (Artikel, Fahrzeuge, Benutzer, Bestände, Buchungen, Lagerorte, Niederlassungen …).
- **Vollständiges Archiv (ZIP)**: zusätzlich Bilder und PDFs. **Für den Ernstfall diese Variante nehmen.**
- **MySQL-Dump**: für die IT.

Die Datei wird heruntergeladen. Bewahre sie an einem sicheren Ort auf, nicht nur auf dem Server. Passwörter sind aus Sicherheitsgründen nicht im Backup enthalten.

### 18.2 Automatisches Backup

Unter **Automatisches Backup**: **Aktiviert** anhaken, **Frequenz** (Täglich, Wöchentlich, Monatlich), **Uhrzeit**, **Aufbewahrung (Tage)** und **Max. Anzahl Backups** wählen, **Speichern**. Die Backups liegen dann unter **Gespeicherte Backups (Server)**, von dort **Herunterladen**, **Für Wiederherstellung laden** oder **Löschen**.

### 18.3 Wiederherstellen

> **Vorher immer ein aktuelles Backup erstellen.** Eine Wiederherstellung lässt sich nicht rückgängig machen.

1. Unter **Wiederherstellung** die Datei wählen (**JSON-Backup auswählen** oder **ZIP-Archiv wiederherstellen**).
2. Entweder:
   - **Vollständige Wiederherstellung**: löscht **alle** aktuellen Daten und ersetzt sie durch das Backup. Mit **Ja, alles wiederherstellen** bestätigen.
   - **Selektive Wiederherstellung**: nur bestimmte Bereiche, z. B. eine Niederlassung, ein Fahrzeug (**Fahrzeugfilter**) oder ein Lager (**Lagerfilter**). Nicht gewählte Daten bleiben unverändert.
3. Nach einer Wiederherstellung müssen die Passwörter neu vergeben werden (Kapitel 15.1).

---

## 19. Systemprotokolle

Menü → **Systemprotokolle**. Hier steht, wer wann was gemacht hat: Anmeldungen, Buchungen, Inventur-Buchungen, Änderungen an Benutzern, Fehler.

- **Suchen (Aktion, Benutzer…)**, Stufe (**Fehler**, **Warnung**, **Sicherheit**) und Zeitraum **Von** / **Bis**.
- Ein Klick auf einen Eintrag zeigt die **Ereignis-Details**.
- Export als **CSV** oder **JSON**.

Für den Super-Administrator:

- **Log-Verwaltung**: **Aktiv-Aufbewahrung** (wie viele Tage Einträge in der Liste bleiben, Standard 90). Ältere Einträge werden jede Nacht automatisch verschlüsselt archiviert, mit **In Archiv verschieben** sofort.
- Reiter **Protokoll-Archiv**: archivierte Tage ansehen, herunterladen und nach Ablauf der Aufbewahrung (mindestens 10 Jahre, § 147 AO) löschen.
- Sucht man mit **Von** weit in die Vergangenheit, werden archivierte Einträge automatisch mit angezeigt (Chip **Archiv**, ohne Benutzername).

Einträge der Stufe **Sicherheit** lassen sich nicht löschen.

---

## 20. Wartung und Update

Nur der Super-Administrator. Menü → **Wartung & Update**.

### 20.1 Update einspielen

1. Unter **Software-Update** auf **Prüfen** tippen. Du siehst **Installierte Version**, **Neueste Version (GitHub)** und **Was hat sich geändert?**.
2. Update starten. Das Programm verlangt vorher ein Backup: **Backup erstellen & herunterladen**.
3. Danach läuft das Update. Alle Dienste werden neu gestartet, das dauert 30 bis 60 Sekunden. Die Seite lädt danach von selbst neu.

Datenbank-Änderungen laufen beim Start automatisch, vorher wird automatisch ein Backup angelegt.

**Wenn das Update fehlschlägt:** Die Fehlermeldung und das **Update-Log** bleiben auf der Seite stehen. Häufige Ursachen und Lösungen:

- „Helper-Container fehlgeschlagen“: Im Update-Log stehen die Zeilen mit `[helper]`. Sie zeigen, ob der Download oder der Neustart gescheitert ist. Ab v4.10.3 braucht die App keine Leserechte mehr auf den Projektordner: Download und Neustart laufen in einem kurzlebigen Hilfs-Container.
- „Der Docker-Socket-Proxy verbietet NETWORKS/VOLUMES“: Die aktuelle `docker-compose.main.yml` auf den Server kopieren und einmal von Hand aktualisieren (Kapitel 21.3).

Das Update lädt nur die Programm-Images (backend, frontend) neu und startet nur diese beiden Dienste neu. Änderungen an der `docker-compose.main.yml` oder an Caddy spielt die IT von Hand ein.

### 20.2 Weitere Werkzeuge

- **Datenbank-Wartung**: prüft auf Unstimmigkeiten und zeigt sie mit Schweregrad an.
- **Bestellarchiv bereinigen**: löscht alte, abgeschlossene Bestellungen nach Ablauf der Aufbewahrungsfrist (**Vorschau anzeigen** zuerst).
- **Datenbank-Statistiken**: Größe der Tabellen.
- **Buchungshistorie-Aufbewahrung**: automatische Bereinigung alter Bewegungen (täglich 04:00 Uhr). GoBD beachten.
- **Lager zurücksetzen** / **Einzelnes Lager zurücksetzen**: löscht Artikel, Bestände, Buchungen und Lagerorte einer Niederlassung bzw. eines Lagers. **Unwiderruflich**, mit doppelter Bestätigung. Nur für Testdaten oder einen kompletten Neustart.

---

# Teil D – Installation und Betrieb (IT)

## 21. Installation und Ersteinrichtung

### 21.0 Voraussetzungen

| Komponente | Mindestversion | Hinweis |
|------------|----------------|---------|
| Docker | 24+ | inkl. Docker Compose v2 |
| RAM | 2 GB | 4 GB empfohlen für NAS-Betrieb |
| Speicher | 5 GB | für Images, DB und Dateiablage |
| Netzwerk | LAN | HTTPS über selbstsigniertes Zertifikat (Caddy) |

> **Windows/Mac lokal:** Docker Desktop installieren. **Synology NAS:** Paket „Container Manager" im Paketcenter installieren.

---

### 21.1 Erstinstallation auf dem NAS (Synology)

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
   | `PUPPETEER_DISABLE_SANDBOX` | Optional. Nicht gesetzt: Chromium versucht die Sandbox und läuft ohne weiter, wenn der Host sie verweigert (z. B. UGREEN/Synology). `true`: nie Sandbox, `false`: Sandbox erzwingen | `true` |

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

   Ist noch kein Benutzer vorhanden, erscheint beim ersten Aufruf die **Erstkonfiguration**: Benutzername, Anzeigename und Passwort des ersten Administrators eingeben und **Setup abschließen**. Andernfalls mit dem Benutzer `admin` (bzw. `DEFAULT_ADMIN_USERNAME`) und dem `DEFAULT_ADMIN_PASSWORD` aus der `.env` anmelden und das Passwort sofort ändern.

   Danach in dieser Reihenfolge einrichten:
   1. **Niederlassungen** anlegen (Kapitel 16), falls es mehrere Standorte gibt
   2. **Firmendaten** und **E-Mail Einstellungen** (Kapitel 17)
   3. **Lagerorte** (Kapitel 13) und **Lieferanten** (Kapitel 14)
   4. **Artikel** importieren (Kapitel 8.5 oder 8.6)
   5. **Fahrzeuge** und **Benutzer** anlegen (Kapitel 15)

---

### 21.2 Lokale Installation (Entwicklung / Test)

```bash
git clone https://github.com/Thomas-Busche/Lagerverwaltung.git
cd Lagerverwaltung
cp .env.example .env
# .env nach Bedarf anpassen (Standard-Werte funktionieren lokal)
docker compose up -d --build
```

App erreichbar unter: `https://localhost:8443`

---

### 21.3 Update auf eine neue Version

1. Neue Dateien auf die NAS kopieren (ZIP von GitHub herunterladen und entpacken)
2. **`.env` beibehalten** – die bestehende Datei wird nicht überschrieben
3. Update-Skript ausführen:
   ```bash
   sudo ./deploy/start.sh
   ```
   Das Skript baut neue Images, führt Datenbankmigrationen aus und startet die Container neu. Vor jeder Migration wird **automatisch ein Backup** erstellt.

Alternativ kann das Update direkt über die Web-Oberfläche ausgelöst werden:  
**Wartung & Update → Software-Update** (nur Super-Administrator, Kapitel 20)

> **Wichtig ab v4.10.3:** Das Update aus der Web-Oberfläche braucht die `docker-compose.main.yml` ab v4.10.1 (Socket-Proxy mit `NETWORKS: 1` und `VOLUMES: 1`). Rechte auf den Projektordner oder die `.env` sind nicht nötig. Version 4.10.3 selbst einmalig von Hand einspielen:
> ```bash
> sudo docker compose -f docker-compose.main.yml pull
> sudo docker compose -f docker-compose.main.yml up -d
> ```

> **Wichtig ab v4.8:** `docker-compose.main.yml` und `deploy/caddy/Caddyfile.main` gehören zusammen und müssen **immer gemeinsam** auf die NAS kopiert werden, nie nur eine der beiden Dateien.
>
> **Neu in v4.8:**
> - Der MySQL-Port 3306 wird nicht mehr auf dem NAS-Host veröffentlicht (Zugriff nur noch innerhalb des Docker-Netzes bzw. per `docker exec`).
> - phpMyAdmin startet nicht mehr automatisch. Bei Bedarf: `sudo docker compose -f docker-compose.main.yml --profile admin up -d phpmyadmin`, danach wieder stoppen.
> - Schlägt eine Datenbankmigration beim Start fehl, bricht der Start jetzt ab (statt mit halber Migration weiterzulaufen). Notfall-Ausnahme: Umgebungsvariable `ALLOW_START_ON_MIGRATION_FAILURE=true`.
> - Steht ein weiterer Proxy vor Caddy, muss `TRUST_PROXY_HOPS` entsprechend gesetzt werden (Standard: 1).

---

### 21.4 Container-Übersicht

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

### 21.5 Datensicherung der Volumes

Alle persistenten Daten liegen in den konfigurierten Host-Pfaden (siehe Schritt 3) oder in Docker Named Volumes. Für ein vollständiges NAS-Backup reicht es, das Verzeichnis `/volume1/docker/Lagerverwaltung/` zu sichern.

Zusätzlich gibt es in der App unter **Datensicherung** Backups von Hand und automatisch (Kapitel 18).

---

# Anhang

## 22. Häufige Fragen und Probleme

**Ich sehe einen Menüpunkt oder Knopf nicht, den ein Kollege hat.**
Dir fehlt das Recht dazu. Der Administrator kann es unter **Benutzer & Fahrzeuge → Benutzer-Overrides** freischalten (Kapitel 15.2).

**Ich komme nicht mehr rein, das Konto ist gesperrt.**
Nach 10 falschen Passwörtern ist das Konto 15 Minuten gesperrt. Warten oder über **Passwort vergessen?** ein neues setzen (Kapitel 1.2).

**Die Kamera startet nicht.**
Im Browser den Kamerazugriff für die Seite erlauben (Schloss-Symbol neben der Adresse). Die Seite muss über `https://` geöffnet sein. Ohne Kamera den Artikel von Hand suchen.

**Der Scanner findet einen Artikel nicht.**
Der Code ist im Artikel nicht hinterlegt. Artikel suchen, **Bearbeiten** und den Code unter **Weitere Codes** mit **Code scannen und hinzufügen** ergänzen.

**Eine Buchung ist doppelt.**
Am Handy kann ein Doppel-Tipp zwei Buchungen auslösen. Unter **Synchronisierung** prüfen, ob noch Buchungen ausstehen. Den Fehler mit einer Gegenbuchung oder über **Ist-Bestand** im Artikel korrigieren (Kapitel 8.3).

**Ich sehe Artikel eines anderen Lagers in meinen Bestellvorschlägen.**
Unter **Lagerorte** prüfen, ob das Regal unter dem richtigen Lager hängt (Kapitel 13.2), und im Benutzer, welche Lager zugeordnet sind.

**Ein Artikel taucht nicht in den Bestellvorschlägen auf.**
Prüfen: Ist ein **Meldebestand** bzw. **Sollbestand** eingetragen? Ist schon genug bestellt (**Zulauf**)? Hat der Artikel einen **Lieferanten**?

**Die Bestell-Mail hat kein PDF im Anhang.**
Das Programm öffnet nur dein Mailprogramm. Das PDF liegt in deinem Download-Ordner und muss von Hand angehängt werden (Kapitel 9.2).

**„Prüfen & buchen“ in der Inventur meldet zu wenig Bestand.**
Seit Version 4.10 bricht die Buchung dann nicht mehr ab: Es wird nur der vorhandene Bestand ausgebucht, die betroffenen Artikel werden angezeigt. Das Soll bei Fahrzeugen kommt immer aus dem Fahrzeugbestand.

**Ein Mitarbeiter sieht in der Inventur die Positionen eines Kollegen.**
Seit Version 4.10 sieht jeder nur seinen eigenen Bereich. Prüfe im Benutzer, welches Fahrzeug bzw. welche Lager zugeordnet sind (Kapitel 11.2 und 15.1).

**Nach einer Wiederherstellung kann sich niemand anmelden.**
Passwörter sind nicht im Backup. Der Administrator vergibt sie unter **Benutzer & Fahrzeuge** neu.

**Meine Dashboard-Einstellungen sind weg.**
Sie werden auf dem Server gespeichert. Einmal ab- und wieder anmelden.

**Ein Lieferschein-PDF wird nicht angezeigt.**
Die Datei muss im eingestellten Ordner liegen (`{NL-CODE}_{Name}/{JJJJ}/{MM}/`) und die Auftragsnummer im Dateinamen enthalten. Der Ordner wird jede Minute geprüft. Die IT prüft `DELIVERY_NOTES_STORAGE_HOST_PATH` in der `.env`.

**Das Bestell-PDF oder der QR-Code-Katalog lässt sich im Container nicht erzeugen.**
Seit 4.12.1 fällt der PDF-Export automatisch auf „ohne Sandbox“ zurück, wenn der NAS die Chromium-Sandbox nicht erlaubt (im Log steht dann einmal eine Warnung `Chromium-Sandbox auf diesem Host nicht verfügbar`). Steht `PUPPETEER_DISABLE_SANDBOX=false` in der `.env`, ist dieser Rückfall abgeschaltet: Zeile entfernen und neu starten.
