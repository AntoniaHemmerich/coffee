# Kaffee Fair Trade Prototyp

Interaktiver HTML/CSS/JavaScript-Prototyp für das Modul Interaktive Medien.

## Start

Für GitHub Pages: Projekt hochladen und `index.html` öffnen.

Wichtig: Die `index.html` bitte lokal nicht direkt per Doppelklick öffnen. Die Website lädt Inhalte aus `data/database.json`. Viele Browser blockieren diesen JSON-Zugriff, wenn die Datei nur über `file://` geöffnet wird.

Für lokale Tests auf dem Mac:

```bash
./START_MAC.command
```

Alternativ die Datei `START_MAC.command` doppelklicken. Das öffnet automatisch einen kleinen lokalen Server und startet die Website im Browser.

Für lokale Tests unter Windows:

```bash
START_WINDOWS.bat
```

Oder die Datei `START_WINDOWS.bat` doppelklicken.

Manuell geht es ebenfalls so:

```bash
python3 -m http.server 4173
```

Danach im Browser `http://127.0.0.1:4173` öffnen. Für die Google-Maps-Karte und Google Fonts ist eine Internetverbindung nötig.

## Überarbeitungen

- Google Maps per Embed statt Leaflet eingebunden
- interaktive Karte deutlich größer dargestellt
- neue Schriftkombination: Fraunces für Headlines, Manrope für Fließtext/UI
- KI-generierter Journey-Hintergrund von Anbau über Transport/Röstung bis zur Tasse
- Hintergrund liegt über die gesamte Seitenhöhe und entwickelt sich beim Scrollen von oben nach unten
- Inhalte sind als Full-Width-Layout angelegt, damit Texte und Karten mehr Platz haben
- zentrale Datenbank als `data/database.json`
- Inhalte, Stationen, Regionen, Navigation, UI-Labels, Karten-Konfiguration, Tabs, Quiz, Entscheidung und Footer werden aus JSON geladen
- `app.js` enthält bewusst nur Rendering- und Interaktionslogik, keine inhaltliche Pflege
- zusätzliche Interaktionen: gesammelte Bohnen, besuchte Stationen und Entscheidungsmodul
- transparentere Glasflächen, damit der KI-Hintergrund besser sichtbar bleibt
- Footer mit Projektinfo, Navigation und technischen Stichpunkten
- klickbare Stationen, Regionenauswahl, Fair-Trade-Tabs, Mini-Quiz und Detaildialog

## Dateien

- `index.html` - HTML-Struktur ohne fest eingepflegte Projektinhalte
- `styles.css` - Design, responsive Darstellung und Hintergrund
- `app.js` - Rendering, Interaktionen, Kartenwechsel, Tabs und Quiz
- `data/database.json` - zentrale JSON-Datenbank für Inhalte, UI-Texte und Konfiguration
- `assets/kaffee-journey-background.png` - generierter Website-Hintergrund
