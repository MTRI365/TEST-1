# Vokabeln

Web-App fürs iPhone: Wörter aus Büchern, Filmen und Gesprächen merken, übersetzen und spielerisch lernen. Voreingestellt ist Englisch → Deutsch.

## Aufs iPhone bringen

1. In Safari `https://mtri365.github.io/TEST-1/vokabeln/` öffnen.
2. Auf „Teilen“ tippen (Quadrat mit Pfeil).
3. „Zum Home-Bildschirm“ wählen und hinzufügen.

Wörter erst danach eintragen, denn die App auf dem Home-Bildschirm hat einen eigenen Speicher.

## Gut zu wissen

- Die Wörter liegen nur auf dem iPhone. Unter „Mehr“ kannst du sie sichern und wieder einlesen.
- Lernen geht ohne Internet. Nur das Übersetzen neuer Wörter braucht eine Verbindung: Das Wort geht dann an den kostenlosen Dienst [MyMemory](https://mymemory.translated.net/).

## Dateien

| Datei | Aufgabe |
| --- | --- |
| `index.html`, `style.css` | Gerüst und Aussehen |
| `app.js` | Ansichten, Spiele, Speichern |
| `logik.js` | Lernregeln (wann ein Wort wiederkommt, was als richtig gilt) |
| `pakete.js` | Vokabelpakete, hier lassen sich eigene ergänzen |
| `sw.js` | Lässt die App ohne Internet starten |

Tests: `node --test vokabeln/tests/*.mjs`
