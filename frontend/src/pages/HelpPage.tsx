import React, { useState, useMemo } from "react";
import {
  Box,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  InputAdornment,
  Chip,
  Stack,
  Alert,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  useTheme,
} from "@mui/material";
import {
  ExpandMore,
  Search,
  Dashboard,
  QrCodeScanner,
  Inventory,
  Inventory2,
  Storefront,
  LocalShipping,
  TableChart,
  DirectionsCar,
  Assignment,
  Build,
  Sync,
  Settings as SettingsIcon,
  CloudDownload,
  Analytics,
  AdminPanelSettings,
  CorporateFare,
  CheckCircleOutline,
  TipsAndUpdates,
  WarningAmber,
} from "@mui/icons-material";

interface HelpSection {
  id: string;
  title: string;
  icon: React.ReactElement;
  roles: Array<"MANAGER" | "WAREHOUSE" | "TECHNICIAN">;
  keywords: string[];
  content: React.ReactNode;
}

const ROLE_LABELS: Record<string, string> = {
  MANAGER: "Administrator",
  WAREHOUSE: "Lager",
  TECHNICIAN: "Techniker",
};

const ROLE_COLORS: Record<string, "primary" | "secondary" | "success"> = {
  MANAGER: "primary",
  WAREHOUSE: "secondary",
  TECHNICIAN: "success",
};

const Step: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ListItem sx={{ py: 0.25, alignItems: "flex-start" }}>
    <ListItemIcon sx={{ minWidth: 28, mt: 0.5 }}>
      <CheckCircleOutline fontSize="small" color="primary" />
    </ListItemIcon>
    <ListItemText primary={children} primaryTypographyProps={{ variant: "body2" }} />
  </ListItem>
);

const Tip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Alert severity="info" icon={<TipsAndUpdates fontSize="small" />} sx={{ mt: 1.5, mb: 0.5, py: 0.5 }}>
    <Typography variant="body2">{children}</Typography>
  </Alert>
);

const Warn: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Alert severity="warning" icon={<WarningAmber fontSize="small" />} sx={{ mt: 1.5, mb: 0.5, py: 0.5 }}>
    <Typography variant="body2">{children}</Typography>
  </Alert>
);

const SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Typography variant="subtitle2" sx={{ mt: 2, mb: 0.5, fontWeight: 700, color: "text.secondary", textTransform: "uppercase", letterSpacing: 0.5, fontSize: "0.72rem" }}>
    {children}
  </Typography>
);

const SECTIONS: HelpSection[] = [
  {
    id: "erste-schritte",
    title: "Erste Schritte: Anmelden, Bildschirm, Handy",
    icon: <CheckCircleOutline />,
    roles: ["MANAGER", "WAREHOUSE", "TECHNICIAN"],
    keywords: ["anmelden", "login", "passwort", "vergessen", "2fa", "authenticator", "menü", "kopfzeile", "handy", "app", "installieren", "scannen", "kamera", "offline", "abmelden"],
    content: (
      <Box>
        <SectionTitle>Anmelden</SectionTitle>
        <List dense disablePadding>
          <Step>Adresse im Browser öffnen, <strong>Benutzername</strong> und <strong>Passwort</strong> eingeben, <strong>Anmelden</strong>.</Step>
          <Step>Ist die Zwei-Faktor-Anmeldung an: den 6-stelligen Code aus der Authenticator-App eingeben und <strong>Bestätigen</strong>.</Step>
          <Step><strong>Passwort vergessen?</strong> → E-Mail-Adresse eingeben → Link in der E-Mail öffnen → neues Passwort setzen (mind. 12 Zeichen mit Großbuchstabe, Zahl und Sonderzeichen; die letzten 5 Passwörter sind gesperrt).</Step>
          <Step>Abmelden: oben rechts <strong>Benutzersymbol</strong> → <strong>Abmelden</strong>.</Step>
        </List>
        <Warn>Nach 10 falschen Passwörtern ist das Konto 15 Minuten gesperrt.</Warn>
        <SectionTitle>Zwei-Faktor-Anmeldung einrichten</SectionTitle>
        <List dense disablePadding>
          <Step>Authenticator-App aufs Handy laden (z. B. Google Authenticator, Microsoft Authenticator, Aegis).</Step>
          <Step>Benutzersymbol → <strong>Konto-Sicherheit</strong> → <strong>Weiter</strong> → QR-Code mit der App scannen → Code eingeben → <strong>Bestätigen &amp; aktivieren</strong>.</Step>
        </List>
        <SectionTitle>Der Bildschirm</SectionTitle>
        <List dense disablePadding>
          <Step><strong>☰</strong> oben links öffnet das Menü. Es zeigt nur Seiten, für die du ein Recht hast.</Step>
          <Step>In der Kopfzeile: deine <strong>Schnellzugriff-Buttons</strong>, Farbschema, Hell/Dunkel, <strong>Glocke</strong> (Benachrichtigungen) und das <strong>Benutzersymbol</strong>.</Step>
          <Step>Jede geöffnete Seite bekommt oben einen <strong>Reiter</strong>. So wechselst du ohne Datenverlust zwischen Seiten; mit × schließen.</Step>
        </List>
        <SectionTitle>Am Handy</SectionTitle>
        <List dense disablePadding>
          <Step>Als App installieren: Android → <strong>Als App installieren</strong> bzw. Menü ⋮ → „App installieren“; iPhone → Teilen → „Zum Home-Bildschirm“.</Step>
          <Step>Scannen: ins Feld tippen und mit dem Handscanner scannen, oder das Kamera-Symbol tippen und Kamerazugriff erlauben. Gefunden wird über Artikelnummer, QR-Code oder „Weitere Codes“.</Step>
          <Step>Ohne Netz erscheint oben <strong>Offline</strong>. Buchungen in „Mein Fahrzeug“ werden gespeichert und später automatisch übertragen.</Step>
        </List>
        <Tip>Fehlt dir ein Menüpunkt oder Knopf, fehlt das Recht dazu. Der Administrator kann es freischalten.</Tip>
      </Box>
    ),
  },
  {
    id: "rollen",
    title: "Rollen & Berechtigungen",
    icon: <AdminPanelSettings />,
    roles: ["MANAGER", "WAREHOUSE", "TECHNICIAN"],
    keywords: ["rollen", "berechtigungen", "rechte", "manager", "lager", "techniker", "zugriff", "super-admin"],
    content: (
      <Box>
        <Typography variant="body2" gutterBottom>
          Jeder Benutzer hat eine Rolle. Sie bestimmt, welche Seiten und Knöpfe er sieht. Außerdem gehört jeder zu einer Niederlassung und sieht nur deren Daten.
        </Typography>
        <List dense disablePadding>
          <Step><strong>Administrator (MANAGER):</strong> alles in seiner Niederlassung – Artikel, Bestellungen, Berichte, Benutzer, Einstellungen. Bucht die Inventur.</Step>
          <Step><strong>Super-Administrator:</strong> Administrator ohne eigene Niederlassung. Sieht alle Niederlassungen, legt Niederlassungen an, macht Datensicherungen und Updates.</Step>
          <Step><strong>Lager (WAREHOUSE):</strong> Schnellbuchung, Artikel, Lagerorte, Lieferanten, Bestellungen, Wareneingang, Fahrzeugbestände, Inventur im eigenen Lager.</Step>
          <Step><strong>Techniker (TECHNICIAN):</strong> Mein Fahrzeug, Artikel ansehen/anlegen, Inventur des eigenen Fahrzeugs, Offline-Arbeit.</Step>
          <Step><strong>Eigene Rollen</strong> (z. B. „Verwaltung“) legt der Administrator unter „Benutzer &amp; Fahrzeuge → Rollen verwalten“ an.</Step>
        </List>
        <Tip>Rechte pro Rolle: „Rollenrechte-Matrix“. Abweichungen für einzelne Personen: „Benutzer-Overrides“ (beides unter „Benutzer &amp; Fahrzeuge“).</Tip>
      </Box>
    ),
  },
  {
    id: "dashboard",
    title: "Dashboard",
    icon: <Dashboard />,
    roles: ["MANAGER", "WAREHOUSE", "TECHNICIAN"],
    keywords: ["dashboard", "übersicht", "startseite", "kennzahlen", "anforderungen", "überfällig", "schnellzugriff", "anpassen"],
    content: (
      <Box>
        <Typography variant="body2" gutterBottom>
          Die Startseite zeigt, was gerade wichtig ist.
        </Typography>
        <SectionTitle>Bereiche</SectionTitle>
        <List dense disablePadding>
          <Step><strong>Artikel gesamt</strong> und <strong>Offene Inventuren</strong> – ein Klick auf „Offene Inventuren“ öffnet die laufende Inventur.</Step>
          <Step><strong>Offene Anforderungen (Lager):</strong> Teile, die auf Technikerfahrzeugen fehlen. Menge eintragen und <strong>Bereitstellen</strong> oder <strong>Alles</strong>; <strong>Rückgängig</strong> nimmt es zurück.</Step>
          <Step><strong>Teileübersicht</strong> (Techniker): was auf deinem Fahrzeug fehlt; bereitgestellte Teile nach dem Abholen mit <strong>Erhalten</strong> übernehmen.</Step>
          <Step><strong>Überfällige Bestellungen:</strong> seit mehr als 30 Tagen (einstellbar) bestellt und nicht komplett geliefert. Klick öffnet Bestellungen → Offen.</Step>
          <Step><strong>Letzte Buchungen:</strong> die neuesten Ein- und Ausbuchungen.</Step>
        </List>
        <SectionTitle>Anpassen</SectionTitle>
        <List dense disablePadding>
          <Step><strong>Dashboard anpassen</strong> → unter „Widgets anzeigen“ Bereiche ein-/ausschalten, bei „Überfällige Bestellungen“ die Tage einstellen.</Step>
          <Step>Unter „Schnellzugriff im Header“ Buttons für die Kopfzeile anlegen, getrennt für PC und Handy: <strong>Hinzufügen</strong> → Bezeichnung, Zielseite, Farbe → <strong>Speichern</strong>.</Step>
        </List>
        <Tip>Die Einstellungen gelten nur für dich und sind auf allen Geräten gleich.</Tip>
      </Box>
    ),
  },
  {
    id: "quick-booking",
    title: "Schnellbuchung",
    icon: <QrCodeScanner />,
    roles: ["MANAGER", "WAREHOUSE"],
    keywords: ["schnellbuchung", "scannen", "barcode", "qr", "einbuchen", "ausbuchen", "lagerentnahme", "wareneingang", "übernehmen", "vorgangsnummer", "sofort", "duplikat"],
    content: (
      <Box>
        <Typography variant="body2" gutterBottom>
          Teile im Lager per Scan aus- oder einbuchen. Gebucht wird immer auf den Lagerort des Artikels.
        </Typography>
        <SectionTitle>Teile ausbuchen – Schritt für Schritt</SectionTitle>
        <List dense disablePadding>
          <Step><strong>Buchungsart: Lagerentnahme</strong> wählen (Einbuchen = <strong>Wareneingang</strong>).</Step>
          <Step>Optional die <strong>Vorgangsnummer</strong> (Auftrag/Lieferschein) scannen.</Step>
          <Step>Bei mehreren Stück zuerst die <strong>Menge</strong> eintragen; nach jedem Scan springt sie auf 1 zurück.</Step>
          <Step>Artikel scannen – er landet in der Liste. Nochmal scannen erhöht die Menge in derselben Zeile.</Step>
          <Step>Zum Schluss <strong>Übernehmen</strong>: Erst jetzt wird alles gebucht. <strong>Löschen</strong> verwirft die Liste.</Step>
        </List>
        <SectionTitle>Einstellungen auf der Seite</SectionTitle>
        <List dense disablePadding>
          <Step><strong>Sofort buchen:</strong> jeder Scan wird sofort gebucht, ohne Liste.</Step>
          <Step><strong>Workflow:</strong> „Direkt Artikel“ (z. B. Teilelager) oder „Vorgangsnummer → Artikel“ (z. B. Tonerlager). Danach springt der Cursor ins passende Feld.</Step>
          <Step><strong>Duplikat-Warnung:</strong> meldet bei Lagerentnahmen mit Vorgangsnummer, wenn derselbe Kunde den Artikel in den letzten 1–12 Monaten schon bekam. Blockiert nichts.</Step>
          <Step><strong>QR-Aktionscodes:</strong> Codes für „Übernehmen“ und „Neue Vorgangsnummer“ ausdrucken und aufhängen – dann ohne Tippen arbeiten.</Step>
        </List>
        <Tip>Am PC und Handy mit demselben Benutzer ist die Liste auf beiden gleich (Echtzeit-Sync): mit dem Handy scannen, am PC übernehmen.</Tip>
        <Tip>Lieferungen zu einer Bestellung besser über Bestellungen → Wareneingang buchen, dann wird die Bestellung mit abgehakt.</Tip>
        <Warn>Vor dem Scannen prüfen, ob die richtige Buchungsart gewählt ist.</Warn>
      </Box>
    ),
  },
  {
    id: "my-vehicle",
    title: "Mein Fahrzeug",
    icon: <Build />,
    roles: ["TECHNICIAN"],
    keywords: ["mein fahrzeug", "techniker", "scanner", "soll", "ist", "ausbuchen", "einbuchen", "bereitgestellt", "vom lager", "entfernen"],
    content: (
      <Box>
        <Typography variant="body2" gutterBottom>
          Bestand in deinem Fahrzeug. Die Seite gibt es nur, wenn deinem Benutzer ein Fahrzeug zugeordnet ist.
        </Typography>
        <SectionTitle>Teile buchen</SectionTitle>
        <List dense disablePadding>
          <Step>Richtung wählen: <strong>Ausbuchen</strong> (verbaut), <strong>Einbuchen</strong> (ins Fahrzeug gelegt) oder <strong>Bestand prüfen</strong> (nur ansehen).</Step>
          <Step><strong>Scanner starten</strong> und scannen: Jeder Scan bucht sofort <strong>1 Stück</strong>. Fertig → <strong>Scanner stoppen</strong>.</Step>
          <Step>Ohne Kamera: unter „Bewegungen erfassen“ Artikel wählen, Menge mit – / + einstellen, <strong>Ausbuchen</strong> oder <strong>Einbuchen</strong>.</Step>
          <Step>In der Liste geht es auch direkt: „1 Stück ausbuchen“ / „1 Stück einbuchen“.</Step>
        </List>
        <SectionTitle>Soll-Bestand und Nachschub</SectionTitle>
        <List dense disablePadding>
          <Step>Den <strong>Soll-Bestand</strong> (was immer im Auto sein soll) trägst du in der Liste selbst ein. Fehlt etwas, bekommt das Lager automatisch eine Anforderung.</Step>
          <Step>Hat das Lager Teile bereitgelegt, steht „Vom Lager bereitgestellt: X Stück“. Nach dem Abholen <strong>+X vom Lager</strong> tippen (nur online).</Step>
        </List>
        <SectionTitle>Sonstiges</SectionTitle>
        <List dense disablePadding>
          <Step>Artikel nicht mehr gebraucht: <strong>Artikel aus Fahrzeug entfernen</strong> → „Nur ausbuchen“ (Bestand 0, Soll bleibt) oder „Komplett entfernen“.</Step>
          <Step>Unbekannter Code: „Artikel nicht gefunden“ → <strong>Artikel aufnehmen</strong> → Daten eintragen → <strong>Anlegen</strong>.</Step>
          <Step>Mehr als 25 Artikel werden seitenweise gezeigt; Suche und Scan finden trotzdem alle.</Step>
        </List>
        <Tip>Ohne Netz wird weiter gebucht. Unter „Synchronisierung“ siehst du, ob noch Buchungen ausstehen.</Tip>
      </Box>
    ),
  },
  {
    id: "items",
    title: "Artikel",
    icon: <Inventory />,
    roles: ["MANAGER", "WAREHOUSE", "TECHNICIAN"],
    keywords: ["artikel", "items", "anlegen", "bearbeiten", "löschen", "barcode", "codes", "meldebestand", "sollbestand", "mindestbestand", "ist-bestand", "import", "hyreka", "export", "qr-katalog"],
    content: (
      <Box>
        <SectionTitle>Artikel anlegen</SectionTitle>
        <List dense disablePadding>
          <Step><strong>Artikel anlegen</strong> → Artikelnummer und Bezeichnung (Pflicht), Hersteller, Warengruppe, Lieferant und Lagerort.</Step>
          <Step><strong>Sollbestand</strong> = Ziel beim Auffüllen, <strong>Meldebestand</strong> = ab hier erscheint der Artikel in den Bestellvorschlägen, <strong>Mindestbestand</strong> = Sicherheitspuffer. Faustregel: Mindest ≤ Melde ≤ Soll.</Step>
          <Step><strong>Verpackungseinheit</strong> (Stück pro Packung) und <strong>Bestellmenge</strong> (0 = automatisch Soll − Aktuell) steuern die Vorschlagsmenge. Preis ist optional.</Step>
          <Step><strong>Weitere Codes</strong>: zusätzliche Barcodes (z. B. EAN), mit „Code scannen und hinzufügen“ direkt einscannen.</Step>
          <Step>Optional ein Bild, dann <strong>Speichern</strong>.</Step>
        </List>
        <SectionTitle>Bestand korrigieren</SectionTitle>
        <List dense disablePadding>
          <Step>Artikel → <strong>Bearbeiten</strong> → <strong>Ist-Bestand</strong> ändern → <strong>Speichern</strong>.</Step>
          <Step>Grund wählen (z. B. „Inventur / Nachzählung“, „Beschädigt / Ausschuss“) und speichern. Die Differenz wird automatisch gebucht.</Step>
        </List>
        <SectionTitle>Import und Export</SectionTitle>
        <List dense disablePadding>
          <Step><strong>Artikel importieren</strong>: CSV (UTF-8, Komma oder Semikolon). Pflicht: Artikel-Nr., Beschreibung, Hersteller, Warengruppe. Erst <strong>Test-Import</strong>, dann <strong>Importieren</strong>.</Step>
          <Step><strong>Hyreka Einmalimport</strong>: einmalige Übernahme aus Hyreka; legt fehlende Lieferanten und Lagerorte an. Nur online.</Step>
          <Step><strong>Artikel exportieren (CSV)</strong> und <strong>QR-Katalog (PDF)</strong> nutzen die aktuell gefilterte Liste.</Step>
        </List>
        <Tip>Suche nach Code, Bezeichnung oder weiterem Code; Filter nach Hersteller/Warengruppe; „Ohne Lagerort“ zeigt Artikel ohne Lagerort.</Tip>
        <Warn>Löschen entfernt auch Buchungen, Bestellpositionen und Codes des Artikels – nicht rückgängig zu machen.</Warn>
      </Box>
    ),
  },
  {
    id: "orders",
    title: "Bestellungen & Wareneingang",
    icon: <LocalShipping />,
    roles: ["MANAGER", "WAREHOUSE"],
    keywords: ["bestellung", "bestellvorschlag", "vorschläge", "bestellen", "pdf", "mail", "wareneingang", "lieferschein", "archiv", "entwurf", "zulauf"],
    content: (
      <Box>
        <Typography variant="body2" gutterBottom>
          Ablauf: Vorschlag → Entwurf → Bestellt → Wareneingang (auch in Teillieferungen) → automatisch archiviert, sobald alles da ist.
        </Typography>
        <SectionTitle>Bestellen – Schritt für Schritt</SectionTitle>
        <List dense disablePadding>
          <Step>Reiter <strong>Vorschläge</strong>: Artikel unter Meldebestand mit Aktuell, Soll, <strong>Zulauf</strong> (schon bestellt) und <strong>Benötigt</strong>. Menge bei „Menge bestellen“ anpassen.</Step>
          <Step><strong>Bestellungen erstellen</strong> (eine Bestellung pro Lieferant) → Positionen prüfen → <strong>Bestellung aufgeben</strong>.</Step>
          <Step>Wählen: <strong>Bestellen und PDF herunterladen</strong>, <strong>Bestellen und im Mailprogramm öffnen</strong> oder <strong>Als Entwurf speichern</strong>.</Step>
          <Step>Nicht vorgeschlagener Artikel: <strong>Manuell bestellen</strong> → Artikel hinzufügen → <strong>Weiter zum Wizard</strong>.</Step>
        </List>
        <Warn>Das Programm verschickt keine Mails selbst. Es öffnet dein Mailprogramm; das heruntergeladene PDF musst du selbst anhängen.</Warn>
        <SectionTitle>Wareneingang buchen</SectionTitle>
        <List dense disablePadding>
          <Step>Reiter <strong>Wareneingang</strong> → bei der Bestellung <strong>Eingang</strong>.</Step>
          <Step>Optional Lieferschein-Nr. eintragen, dann jeden Artikel scannen und mit <strong>OK übernehmen</strong> bestätigen (oder CONFIRM-QR scannen). Alles komplett? <strong>Rest für alle</strong>.</Step>
          <Step><strong>Buchen</strong>. Die Teile kommen auf den Lagerort des Artikels. Ist alles geliefert, wird die Bestellung automatisch archiviert, sonst bleibt sie „Bestellt“ für die nächste Teillieferung.</Step>
        </List>
        <SectionTitle>Offen und Archiv</SectionTitle>
        <List dense disablePadding>
          <Step><strong>Offen</strong>: Filter nach Status, Lieferant, Jahr. Überfällige sind gelb markiert. <strong>Bearbeiten</strong> (Status, Positionen, Preise), <strong>PDF herunterladen</strong>, <strong>Archivieren</strong>, <strong>Löschen</strong>.</Step>
          <Step><strong>Archiv</strong>: PDF ansehen/herunterladen, <strong>Wiederherstellen</strong> oder endgültig löschen.</Step>
        </List>
        <Tip>„Bestand anderer Niederlassungen“ in den Vorschlägen zeigt, ob ein Teil woanders vorrätig ist. Artikel ohne Lieferant sind „nicht bestellbar“ – Lieferant im Artikel nachtragen.</Tip>
      </Box>
    ),
  },
  {
    id: "fleet",
    title: "Fahrzeugbestände & Nachschub",
    icon: <DirectionsCar />,
    roles: ["MANAGER", "WAREHOUSE"],
    keywords: ["fahrzeug", "fleet", "bestand", "kennzeichen", "techniker", "nachschub", "anforderung", "bereitstellen", "klonen", "neues fahrzeug", "fahrzeugwechsel", "ersetzen", "umbuchen", "archiviert", "stilllegen", "stillgelegt", "kennzeichen wieder"],
    content: (
      <Box>
        <SectionTitle>Bestände ansehen</SectionTitle>
        <List dense disablePadding>
          <Step>Nach Techniker oder Fahrzeug filtern oder suchen. Jede Zeile zeigt Ist, Soll und Status: <strong>Fehlbestand</strong> (rot), <strong>Unterbestand</strong> (orange), <strong>OK</strong> (grün), <strong>Überbestand</strong> (blau).</Step>
          <Step>Den Soll-Bestand pflegt der Techniker in „Mein Fahrzeug“.</Step>
        </List>
        <SectionTitle>Nachschub bereitstellen</SectionTitle>
        <List dense disablePadding>
          <Step>Fällt ein Fahrzeugartikel unter sein Soll, erscheint er im Dashboard unter „Offene Anforderungen (Lager)“.</Step>
          <Step>Teile hinlegen, Menge eintragen, <strong>Bereitstellen</strong> (oder <strong>Alles</strong>). Der Techniker wird benachrichtigt.</Step>
          <Step>Der Techniker übernimmt mit <strong>+X vom Lager</strong> bzw. <strong>Erhalten</strong> – damit ist der Bestand gebucht.</Step>
        </List>
        <SectionTitle>Fahrzeugwechsel: Techniker bekommt ein neues Fahrzeug</SectionTitle>
        <Typography variant="body2" sx={{ mb: 0.5 }}>
          <strong>Fahrzeug ersetzen</strong> bucht den Wagenbestand auf das neue Fahrzeug um, stellt den Techniker um und
          legt das alte Fahrzeug still. Die Inventuren des alten Fahrzeugs bleiben vollständig erhalten. Nötig sind die Rechte
          „Fahrzeuge anlegen“, „Fahrzeuge bearbeiten“ und „Bestand verwalten/klonen“.
        </Typography>
        <List dense disablePadding>
          <Step><strong>Vorher:</strong> Wurde das alte Fahrzeug in einer laufenden Inventur gezählt, dort beim Techniker <strong>Prüfen &amp; buchen</strong>. Sonst lehnt die App den Wechsel ab und nennt die Inventur.</Step>
          <Step>Benutzer &amp; Fahrzeuge → Reiter <strong>Fahrzeuge</strong> → in der Zeile des <strong>alten</strong> Fahrzeugs das Pfeil-Symbol ⇄ <strong>Fahrzeug ersetzen</strong>.</Step>
          <Step><strong>Neues Kennzeichen</strong> eintragen, Beschreibung prüfen (ist vom alten vorbelegt), <strong>Ersetzen und Bestand umbuchen</strong>.</Step>
          <Step>Die grüne Meldung zeigt, wie viele Positionen und Stück umgebucht und wie viele Techniker umgestellt wurden.</Step>
          <Step>Den Techniker bitten, die App einmal neu zu laden. Danach sieht er in „Mein Fahrzeug“ das neue Kennzeichen mit seinem Bestand.</Step>
        </List>
        <SectionTitle>Was beim Wechsel passiert</SectionTitle>
        <List dense disablePadding>
          <Step><strong>Bestand und Soll-Mengen</strong> ziehen komplett auf das neue Fahrzeug, das alte steht danach auf 0.</Step>
          <Step><strong>Offene Anforderungen</strong> (Fehlteile) hängen jetzt am neuen Fahrzeug, bereitgestellte Teile bleiben bereitgestellt.</Step>
          <Step><strong>Techniker</strong>, denen das alte Fahrzeug zugeordnet war, bekommen das neue.</Step>
          <Step><strong>Bewegungshistorie:</strong> pro Artikel zwei Korrektur-Buchungen mit Quelle „Fahrzeugwechsel“ (minus alt, plus neu). Sie zählen nicht als Verbrauch.</Step>
          <Step><strong>Altes Fahrzeug:</strong> archiviert, nicht gelöscht. Es verschwindet aus allen Auswahllisten und ist nicht mehr bearbeitbar. Alte Inventuren zeigen weiter das alte Kennzeichen, auch in der Übersicht pro Mitarbeiter.</Step>
          <Step><strong>Ansehen:</strong> unter der Fahrzeugliste „Ersetzte und stillgelegte (archivierte) Fahrzeuge anzeigen“ (mit Nachfolger und Datum). Archivierte Fahrzeuge löscht die App nie von selbst.</Step>
          <Step><strong>Endgültig löschen:</strong> erst 10 Jahre nach der letzten Buchung oder Inventur (Spalte „Löschbar ab“ in der Archivliste). Dann löscht der Papierkorb das Fahrzeug mit seinen Inventurzeilen und Buchungen; die Inventuren selbst und die Zeilen anderer bleiben.</Step>
          <Step><strong>Offline-Handy:</strong> Buchungen und Zählungen, die noch für das alte Fahrzeug gespeichert sind, landen beim Synchronisieren auf dem neuen.</Step>
        </List>
        <SectionTitle>Fahrzeug stilllegen (ohne Nachfolger)</SectionTitle>
        <List dense disablePadding>
          <Step>Für ein Fahrzeug, das abgegeben wird, ohne dass ein neues kommt, z. B. wenn ein Techniker ausscheidet. Inventur-Zählungen vorher buchen.</Step>
          <Step>Fahrzeuge → Ein/Aus-Symbol ⏻ <strong>Fahrzeug stilllegen</strong> → wählen: <strong>Teile ins Lager zurückbuchen</strong> (Teilelager ist vorausgewählt; jeder Artikel geht auf seinen Lagerplatz, wenn der in diesem Lager liegt) oder <strong>Teile auf dem Fahrzeug lassen</strong>.</Step>
          <Step>Das Fahrzeug wird archiviert, der Techniker verliert die Zuordnung, Soll-Mengen und offene Anforderungen entfallen. Inventuren bleiben erhalten.</Step>
        </List>
        <SectionTitle>Kennzeichen kommt wieder</SectionTitle>
        <List dense disablePadding>
          <Step>Ein Kennzeichen muss nur unter den <strong>aktiven</strong> Fahrzeugen eindeutig sein. Kommt es nach Jahren an einem anderen Fahrzeug zurück, einfach neu anlegen: eigener Datensatz, die alten Inventuren bleiben beim archivierten Fahrzeug.</Step>
          <Step>Tipp: in die Beschreibung immer Techniker und Fahrzeugtyp schreiben, z. B. „Müller – Caddy“, dann sind gleiche Kennzeichen klar unterscheidbar.</Step>
        </List>
        <Tip>Nur ein Tippfehler im Kennzeichen? Dann <strong>Bearbeiten</strong> statt ersetzen. Ein zusätzlicher Kollege mit eigenem Wagen? <strong>Fahrzeug anlegen</strong> und optional <strong>Bestand klonen</strong>. Der Wechsel lässt sich in der App nicht rückgängig machen, also das neue Kennzeichen vorher prüfen.</Tip>
        <Warn>Das alte Fahrzeug nie löschen: Seine Inventuren verlieren sonst die Fahrzeug-Zuordnung, Bestand und Inventur-Status gehen verloren. Auch nicht einfach das Kennzeichen umbenennen, wenn es ein anderer Wagen ist, sonst steht die ganze alte Historie unter dem neuen Kennzeichen.</Warn>
      </Box>
    ),
  },
  {
    id: "inventory",
    title: "Inventur",
    icon: <Assignment />,
    roles: ["MANAGER", "WAREHOUSE", "TECHNICIAN"],
    keywords: ["inventur", "zählen", "inventursitzung", "session", "abgleich", "differenz", "inventurvorlage", "buchen", "fehlende artikel", "dazuzählen", "mitarbeiter"],
    content: (
      <Box>
        <Typography variant="body2" gutterBottom>
          Mit der Inventur erfasst du den tatsächlichen Bestand. Mehrere Mitarbeiter zählen gleichzeitig, jeder nur in seinem eigenen Bereich. Der Manager prüft und bucht pro Mitarbeiter.
        </Typography>
        <SectionTitle>Inventur starten (Manager)</SectionTitle>
        <List dense disablePadding>
          <Step>„Neue Inventur“ → Name vergeben und die Mitarbeiter zuordnen, die zählen sollen.</Step>
          <Step>Jede Inventur gehört zu einer Niederlassung. Andere Niederlassungen sehen sie nicht.</Step>
          <Step>Über die Dashboard-Kachel „Offene Inventuren“ kommt man direkt in die laufende Inventur.</Step>
        </List>
        <SectionTitle>Wer zählt was?</SectionTitle>
        <List dense disablePadding>
          <Step><strong>Techniker:</strong> nur das eigene Fahrzeug (ein zugeordnetes Teilelager gehört nicht dazu).</Step>
          <Step><strong>Lager-Mitarbeiter:</strong> die zugeordneten Lager inkl. aller Unter-Lagerorte.</Step>
          <Step>Jeder sieht nur die Positionen seines Bereichs. Manager sehen alles.</Step>
        </List>
        <SectionTitle>Artikel zählen (Mitarbeiter)</SectionTitle>
        <List dense disablePadding>
          <Step>Artikel scannen oder auswählen und die gezählte Menge eintragen.</Step>
          <Step>Schon gezählt? Es erscheint „Dieser Artikel wurde bereits gezählt“ mit <strong>Dazuzählen</strong> (Standard, Enter) oder <strong>Ersetzen</strong> – am Handy und am Desktop.</Step>
          <Step>Ein Klick auf „X fehlen“ zeigt alle noch nicht gezählten Artikel im eigenen Bereich mit Lagerort, Suche und CSV-Export.</Step>
          <Step>Fertig? „Einreichen“ bzw. „Fertig (zur Prüfung)“. Danach sind keine Änderungen mehr möglich, bis der Manager freigibt.</Step>
        </List>
        <SectionTitle>Prüfen &amp; buchen (Manager)</SectionTitle>
        <List dense disablePadding>
          <Step>„Status pro Mitarbeiter“: Nicht gestartet, Läuft, Eingereicht oder Gebucht.</Step>
          <Step><strong>Prüfen &amp; buchen</strong> zeigt die offenen Differenzen eines Mitarbeiters und bucht sie. Andere können dabei weiterzählen.</Step>
          <Step><strong>Fehlende Artikel</strong> zeigt, was im Bereich noch nicht gezählt ist. <strong>Freigeben</strong> lässt den Mitarbeiter weiterzählen.</Step>
          <Step>„Finalisieren“ schließt die Inventur ab und bucht nur, was noch nicht gebucht ist.</Step>
        </List>
        <Warn>Nur der Manager bucht. Nicht gezählte Artikel werden nie automatisch auf 0 gebucht, ihr Bestand bleibt unverändert.</Warn>
        <Tip>Jede Position bucht nur die Änderung seit ihrer letzten Buchung, Doppelbuchungen sind ausgeschlossen. Fehlt beim Ausbuchen Bestand, wird nur der vorhandene Bestand ausgebucht und die Artikel werden angezeigt.</Tip>
        <Tip>Bei Fahrzeugen ist das Soll immer der Fahrzeugbestand. Liegt ein Artikel laut System nicht auf dem Fahrzeug, ist das Soll 0.</Tip>
      </Box>
    ),
  },
  {
    id: "movements",
    title: "Bewegungen & Berichte",
    icon: <TableChart />,
    roles: ["MANAGER"],
    keywords: ["bewegung", "buchung", "historie", "bericht", "auswertung", "verbrauch", "prognose", "slow-mover", "gdpdu", "csv", "filter"],
    content: (
      <Box>
        <SectionTitle>Bewegungshistorie</SectionTitle>
        <List dense disablePadding>
          <Step>Jede Buchung mit Datum, Menge, Artikel, <strong>Quelle</strong> (z. B. Bestellnummer, „Bereitgestellt für …“) und Notiz.</Step>
          <Step>Filter: Lager, Artikel, Fahrzeug, Benutzer, Typ, Von/Bis, Vorgangsnummer. „Fahrzeugbuchungen einschließen“ zeigt auch Buchungen in Fahrzeugen.</Step>
          <Step>Zu Vorgangsnummern mit Lieferschein: Symbol „Lieferschein öffnen“.</Step>
        </List>
        <SectionTitle>Berichte &amp; Analysen</SectionTitle>
        <List dense disablePadding>
          <Step><strong>Artikel-Auswertung</strong>: Entnahmen und Eingänge pro Artikel im Zeitraum, mit CSV-Export.</Step>
          <Step><strong>Verbrauchstrend</strong>: Verlauf über 30 Tage bis 1 Jahr.</Step>
          <Step><strong>Slow-Mover / Dead-Stock</strong>: lange nicht bewegte Artikel (Schwellwert einstellbar).</Step>
          <Step><strong>Verbrauchsprognose</strong>: Ø pro Tag, Bedarf, Bestellvorschlag und Reichweite in Tagen; „Nur Bedarf“ zeigt knappe Artikel.</Step>
          <Step><strong>GDPdU-Export</strong> (ZIP-Symbol): alle Bewegungen für die Betriebsprüfung (§ 147 AO).</Step>
        </List>
        <Warn>„Bereinigung (Manager)“ löscht alte Bewegungen endgültig. Buchungen sind 10 Jahre aufzubewahren (GoBD).</Warn>
      </Box>
    ),
  },
  {
    id: "locations",
    title: "Lagerorte",
    icon: <Inventory2 />,
    roles: ["MANAGER", "WAREHOUSE"],
    keywords: ["lagerort", "lager", "regal", "fach", "schrank", "schublade", "parent", "struktur"],
    content: (
      <Box>
        <Typography variant="body2" gutterBottom>
          Lagerorte bilden ab, wo Teile liegen: ein <strong>Lager</strong> (z. B. Teilelager) mit Regalen/Fächern oder Schränken/Schubladen darunter.
        </Typography>
        <SectionTitle>Lagerort anlegen</SectionTitle>
        <List dense disablePadding>
          <Step><strong>Lagerort anlegen</strong> → Typ wählen: Lager, Regal/Fach oder Schrank/Schublade.</Step>
          <Step>Bei Regal/Fach bzw. Schrank/Schublade nur die Nummern eingeben – der Name „Regal 1 / Fach 2“ entsteht automatisch.</Step>
          <Step>Unter <strong>Übergeordneter Lagerort</strong> das Lager wählen, zu dem es gehört. <strong>Speichern</strong>.</Step>
        </List>
        <Tip>Benutzer mit zugeordnetem Lager sehen nur dieses Lager mit allen Regalen darunter – in Artikeln, Bestellvorschlägen und Inventur. Hängt ein Regal am falschen Lager, landet es dort.</Tip>
      </Box>
    ),
  },
  {
    id: "suppliers",
    title: "Lieferanten",
    icon: <Storefront />,
    roles: ["MANAGER", "WAREHOUSE"],
    keywords: ["lieferant", "kontakt", "email", "kundennummer", "bestellung"],
    content: (
      <Box>
        <List dense disablePadding>
          <Step><strong>Lieferant anlegen</strong> → Name, Lager-Zuweisung, Kontaktperson, Telefon, E-Mail, Kundennummer, Adresse, Notizen → <strong>Speichern</strong>.</Step>
          <Step>Im Artikel den Lieferanten auswählen. Bestellvorschläge werden danach pro Lieferant gebündelt.</Step>
        </List>
        <Tip>Die E-Mail-Adresse wird beim Bestellen im Mailprogramm vorgeschlagen.</Tip>
      </Box>
    ),
  },
  {
    id: "sync",
    title: "Synchronisierung & Offline",
    icon: <Sync />,
    roles: ["MANAGER", "TECHNICIAN"],
    keywords: ["sync", "synchronisierung", "offline", "ausstehend", "verbindung"],
    content: (
      <Box>
        <List dense disablePadding>
          <Step><strong>Verbindungsstatus</strong> → <strong>Prüfen</strong>: ist der Server erreichbar?</Step>
          <Step><strong>Ausstehende Bewegungen</strong>: offline erfasste Buchungen. Sie werden automatisch übertragen, sobald wieder Netz da ist.</Step>
          <Step>„Alle Bewegungen sind synchronisiert!“ = alles übertragen. Bei abgelaufener Anmeldung <strong>Neu anmelden</strong>.</Step>
        </List>
        <Warn>Lehnt der Server eine Buchung 5-mal ab (z. B. zu wenig Bestand), wird sie verworfen. Bestand prüfen und neu buchen.</Warn>
      </Box>
    ),
  },
  {
    id: "settings",
    title: "Einstellungen",
    icon: <SettingsIcon />,
    roles: ["MANAGER"],
    keywords: ["einstellungen", "firmendaten", "logo", "mwst", "scan-töne", "email", "smtp", "lagereinstellungen", "vorlage", "pdf", "qr", "inventur-vorlage", "excel"],
    content: (
      <Box>
        <SectionTitle>Firmendaten</SectionTitle>
        <List dense disablePadding>
          <Step>Firmenname, Adresse, Telefon, E-Mail (für Bestell-PDFs), <strong>Standard-MwSt.</strong> für neue Bestellpositionen.</Step>
          <Step><strong>App-Logo</strong> (quadratisches PNG, z. B. 512×512) – auch als App-Symbol am Handy.</Step>
          <Step><strong>Scan-Töne</strong>: eigene Töne für Treffer/Fehler hochladen, testen oder zurücksetzen.</Step>
        </List>
        <SectionTitle>E-Mail Einstellungen</SectionTitle>
        <List dense disablePadding>
          <Step>SMTP Host, Port, Benutzername, Passwort, Absender-Adresse, SSL/TLS. Mit Test-Empfänger prüfen. Gilt sofort.</Step>
          <Step>Wird für „Passwort vergessen“ und Benachrichtigungen gebraucht. Bestellungen gehen über dein eigenes Mailprogramm.</Step>
        </List>
        <SectionTitle>Lagereinstellungen</SectionTitle>
        <List dense disablePadding>
          <Step><strong>E-Mail-Vorlagen</strong>: Betreff und Text der Bestell-Mail (mit Platzhaltern).</Step>
          <Step><strong>Bestell-PDF Designer</strong>: Aussehen des Bestell-PDFs. Preis-Spalten sind standardmäßig aus.</Step>
          <Step><strong>QR-Wagenkatalog Vorlage</strong>: Aussehen der QR-Etiketten / des QR-Katalogs.</Step>
          <Step><strong>Inventur-Vorlage</strong>: legt fest, wie die <strong>Excel-Liste beim Inventur-Export aufgebaut und gefüllt</strong> wird (Kopf, Spalten, Summen). Siehe Abschnitt „Inventur“.</Step>
        </List>
      </Box>
    ),
  },
  {
    id: "backup",
    title: "Datensicherung",
    icon: <CloudDownload />,
    roles: ["MANAGER"],
    keywords: ["backup", "sicherung", "restore", "wiederherstellen", "zip", "automatisch"],
    content: (
      <Box>
        <Typography variant="body2" gutterBottom>Nur für den Super-Administrator.</Typography>
        <SectionTitle>Sichern</SectionTitle>
        <List dense disablePadding>
          <Step><strong>JSON-Backup</strong> (Datenbank), <strong>Vollständiges Archiv (ZIP)</strong> (zusätzlich Bilder und PDFs – für den Ernstfall diese nehmen) oder <strong>MySQL-Dump</strong>.</Step>
          <Step><strong>Automatisches Backup</strong>: Aktiviert, Frequenz (täglich/wöchentlich/monatlich), Uhrzeit, Aufbewahrung, max. Anzahl → <strong>Speichern</strong>. Die Dateien stehen unter „Gespeicherte Backups (Server)“.</Step>
        </List>
        <SectionTitle>Wiederherstellen</SectionTitle>
        <List dense disablePadding>
          <Step>Datei wählen, dann <strong>Vollständige Wiederherstellung</strong> (ersetzt alles) oder <strong>Selektive Wiederherstellung</strong> (nur gewählte Niederlassung, Fahrzeuge oder Lager).</Step>
          <Step>Passwörter sind nicht im Backup – danach neu vergeben.</Step>
        </List>
        <Warn>Wiederherstellen lässt sich nicht rückgängig machen. Vorher ein aktuelles Backup ziehen und Backups auch außerhalb des Servers aufbewahren.</Warn>
      </Box>
    ),
  },
  {
    id: "logs",
    title: "Systemprotokolle",
    icon: <Analytics />,
    roles: ["MANAGER"],
    keywords: ["logs", "protokoll", "fehler", "sicherheit", "archiv", "audit"],
    content: (
      <Box>
        <List dense disablePadding>
          <Step>Wer hat wann was gemacht: Anmeldungen, Buchungen, Inventur-Buchungen, Benutzeränderungen, Fehler.</Step>
          <Step>Suchen, nach Stufe (Fehler, Warnung, Sicherheit) und Zeitraum filtern; Klick zeigt Details; Export als CSV oder JSON.</Step>
          <Step>Super-Administrator: unter „Log-Verwaltung“ die Aktiv-Aufbewahrung einstellen (Standard 90 Tage). Ältere Einträge werden nachts verschlüsselt archiviert; Reiter „Protokoll-Archiv“ zum Ansehen und Herunterladen.</Step>
          <Step>Suche mit weit zurückliegendem „Von“ zeigt archivierte Einträge mit (Chip „Archiv“, ohne Benutzername).</Step>
        </List>
        <Tip>Archive bleiben mindestens 10 Jahre (§ 147 AO). Einträge der Stufe „Sicherheit“ lassen sich nicht löschen.</Tip>
      </Box>
    ),
  },
  {
    id: "access-control",
    title: "Benutzer & Fahrzeuge",
    icon: <AdminPanelSettings />,
    roles: ["MANAGER"],
    keywords: ["benutzer", "anlegen", "passwort", "rolle", "lager", "fahrzeug", "rechte", "matrix", "override", "klonen"],
    content: (
      <Box>
        <SectionTitle>Benutzer anlegen</SectionTitle>
        <List dense disablePadding>
          <Step>Reiter <strong>Benutzer</strong> → <strong>Benutzer anlegen</strong>: Benutzername, Anzeigename, E-Mail (für „Passwort vergessen“), Passwort (mind. 8 Zeichen), Rolle, Niederlassung.</Step>
          <Step><strong>Lager (Mehrfachauswahl)</strong>: welche Lager er sieht und in der Inventur zählt (leer = alle der Niederlassung). <strong>Fahrzeug</strong>: das Fahrzeug des Technikers.</Step>
          <Step>Passwort zurücksetzen: <strong>Bearbeiten</strong> → neues Passwort eintragen → Speichern.</Step>
        </List>
        <SectionTitle>Rechte</SectionTitle>
        <List dense disablePadding>
          <Step><strong>Rollenrechte-Matrix</strong>: Zelle anklicken schaltet ein Recht für die ganze Rolle.</Step>
          <Step><strong>Benutzer-Overrides</strong>: blaues Rollenrecht anklicken = entziehen, leeres Feld anklicken = zusätzlich geben.</Step>
          <Step><strong>Rollen verwalten</strong>: eigene Rollen anlegen; Systemrollen bleiben fest.</Step>
        </List>
        <SectionTitle>Fahrzeuge</SectionTitle>
        <List dense disablePadding>
          <Step><strong>Fahrzeug anlegen</strong>: Kennzeichen und Beschreibung (z. B. Name des Technikers). Zugeordnet wird es im Benutzer (Feld <strong>Fahrzeug</strong>).</Step>
          <Step>Als <strong>Super-Administrator</strong> (ohne eigene Niederlassung) zusätzlich die <strong>Niederlassung</strong> wählen; bei nur einer ist sie vorausgewählt. Alle anderen legen automatisch in ihrer Niederlassung an.</Step>
          <Step>Speichern klappt nicht? Das Fenster nennt den Grund, z. B. „Kennzeichen bereits vergeben“.</Step>
          <Step><strong>Bestand klonen</strong>: Soll-Mengen von einem Fahrzeug aufs andere kopieren, optional mit Ist-Mengen. Das Quellfahrzeug behält seinen Bestand.</Step>
          <Step><strong>Fahrzeug ersetzen</strong> (⇄): Fahrzeugwechsel eines Technikers. Bestand wird umgebucht, das alte Fahrzeug archiviert. Ausführlich unter „Fahrzeugbestände &amp; Nachschub“.</Step>
          <Step><strong>Fahrzeug stilllegen</strong> (⏻): Fahrzeug ohne Nachfolger abgeben, Teile ins Lager zurück oder auf dem Fahrzeug lassen.</Step>
          <Step><strong>Löschen</strong> nur für versehentlich angelegte, nie benutzte Fahrzeuge.</Step>
        </List>
        <Warn>Nach 10 falschen Passwörtern ist ein Konto 15 Minuten gesperrt; die Sperre läuft von selbst ab.</Warn>
      </Box>
    ),
  },
  {
    id: "branches",
    title: "Niederlassungen",
    icon: <CorporateFare />,
    roles: ["MANAGER"],
    keywords: ["niederlassung", "standort", "filiale", "trennung", "super-admin"],
    content: (
      <Box>
        <List dense disablePadding>
          <Step>Nur der Super-Administrator: <strong>Neue Niederlassung</strong> → Name, Niederlassungsnummer, Adresse, aktiv → speichern. Benutzer danach unter „Benutzer &amp; Fahrzeuge“ zuordnen.</Step>
          <Step>Jede Niederlassung hat eigene Bestände, Lager, Fahrzeuge, Bestellungen und Inventuren. Benutzer sehen nur ihre eigene.</Step>
        </List>
        <Tip>„Bestand anderer Niederlassungen“ in den Bestellvorschlägen ist die einzige niederlassungsübergreifende Anzeige.</Tip>
      </Box>
    ),
  },
  {
    id: "maintenance",
    title: "Wartung & Update",
    icon: <Build />,
    roles: ["MANAGER"],
    keywords: ["update", "version", "wartung", "datenbank", "zurücksetzen"],
    content: (
      <Box>
        <Typography variant="body2" gutterBottom>Nur für den Super-Administrator.</Typography>
        <List dense disablePadding>
          <Step><strong>Software-Update</strong> → <strong>Prüfen</strong>: installierte und neueste Version, „Was hat sich geändert?“.</Step>
          <Step>Vor dem Update verlangt das Programm ein Backup („Backup erstellen &amp; herunterladen“). Danach starten alle Dienste neu (30–60 Sekunden), die Seite lädt von selbst.</Step>
          <Step>Weitere Werkzeuge: Datenbank-Wartung, Bestellarchiv bereinigen, Datenbank-Statistiken, Aufbewahrung der Buchungshistorie.</Step>
        </List>
        <Warn>„Lager zurücksetzen“ löscht Artikel, Bestände, Buchungen und Lagerorte unwiderruflich – nur für Testdaten.</Warn>
      </Box>
    ),
  },
];


const HelpPage: React.FC = () => {
  const theme = useTheme();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "MANAGER" | "WAREHOUSE" | "TECHNICIAN">("ALL");
  const [expanded, setExpanded] = useState<string | false>(false);

  const filteredSections = useMemo(() => {
    const q = search.toLowerCase().trim();
    return SECTIONS.filter((s) => {
      const matchesRole = roleFilter === "ALL" || s.roles.includes(roleFilter as any);
      if (!matchesRole) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.keywords.some((k) => k.includes(q))
      );
    });
  }, [search, roleFilter]);

  const handleChange = (id: string) => (_: React.SyntheticEvent, isExpanded: boolean) => {
    setExpanded(isExpanded ? id : false);
  };

  return (
    <Box sx={{ maxWidth: 860, mx: "auto" }}>
      <Typography variant="h5" fontWeight={700} gutterBottom>
        Benutzerhandbuch
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Hier findest du Erklärungen und Schritt-für-Schritt-Anleitungen für alle Funktionen des Systems.
      </Typography>

      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mb: 3 }}>
        <TextField
          size="small"
          placeholder="Funktion suchen…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flex: 1 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
        <Stack direction="row" spacing={0.75} flexWrap="wrap">
          {(["ALL", "MANAGER", "WAREHOUSE", "TECHNICIAN"] as const).map((role) => (
            <Chip
              key={role}
              label={role === "ALL" ? "Alle Rollen" : ROLE_LABELS[role]}
              size="small"
              variant={roleFilter === role ? "filled" : "outlined"}
              color={role === "ALL" ? "default" : ROLE_COLORS[role]}
              onClick={() => setRoleFilter(role)}
              clickable
            />
          ))}
        </Stack>
      </Stack>

      {filteredSections.length === 0 && (
        <Alert severity="info">
          Keine Treffer für „{search}". Suchbegriff anpassen oder Filter zurücksetzen.
        </Alert>
      )}

      {filteredSections.map((section) => (
        <Accordion
          key={section.id}
          expanded={expanded === section.id}
          onChange={handleChange(section.id)}
          disableGutters
          sx={{
            mb: 1,
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: "8px !important",
            "&:before": { display: "none" },
            boxShadow: "none",
          }}
        >
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flex: 1 }}>
              <Box sx={{ color: "primary.main", display: "flex" }}>{section.icon}</Box>
              <Typography variant="subtitle1" fontWeight={600}>
                {section.title}
              </Typography>
              <Box sx={{ flex: 1 }} />
              <Stack direction="row" spacing={0.5} sx={{ pr: 1 }}>
                {section.roles.map((role) => (
                  <Chip
                    key={role}
                    label={ROLE_LABELS[role]}
                    size="small"
                    variant="outlined"
                    color={ROLE_COLORS[role]}
                    sx={{ fontSize: "0.65rem", height: 20 }}
                  />
                ))}
              </Stack>
            </Stack>
          </AccordionSummary>
          <AccordionDetails>
            <Divider sx={{ mb: 2 }} />
            {section.content}
          </AccordionDetails>
        </Accordion>
      ))}
    </Box>
  );
};

export default HelpPage;
