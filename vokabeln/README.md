# Vokabeln

Web-App fürs iPhone: Wörter aus Büchern, Filmen und Gesprächen merken, übersetzen und spielerisch lernen. Voreingestellt ist Englisch → Deutsch.

## Aufs iPhone bringen

1. In Safari `https://mtri365.github.io/TEST-1/vokabeln/` öffnen.
2. Auf „Teilen“ tippen (Quadrat mit Pfeil).
3. „Zum Home-Bildschirm“ wählen und hinzufügen.

Wörter erst danach eintragen, denn die App auf dem Home-Bildschirm hat einen eigenen Speicher.

## Gut zu wissen

- Ohne Abgleich liegen die Wörter nur auf dem Gerät. Unter „Mehr“ kannst du sie sichern und wieder einlesen.
- Lernen geht ohne Internet. Nur das Übersetzen und Erklären neuer Wörter braucht eine Verbindung: Das Wort geht dann an die kostenlosen Dienste [MyMemory](https://mymemory.translated.net/) und [Free Dictionary API](https://dictionaryapi.dev/).
- Die Erklärungen eigener Wörter stammen aus [Wiktionary](https://en.wiktionary.org/) (CC BY-SA) und lassen sich in der App ändern. Die der Pakete stehen fest in `pakete.js`.

## Abgleich zwischen iPhone und iPad

Die Wörter liegen in der Datei `woerter.json` im privaten Projekt `vokabeln-daten`. Bei jeder Änderung und jedem Öffnen führt die App beide Stände zusammen, je Wort gilt die jüngste Änderung.

1. Einmalig das private Projekt `vokabeln-daten` bei GitHub anlegen.
2. Auf jedem Gerät unter „Mehr“ den Schritten bei „Abgleich iPhone und iPad“ folgen.

Der Zugangsschlüssel gilt höchstens ein Jahr und bleibt auf dem Gerät. Er gehört nie in dieses öffentliche Projekt. Geht ein Gerät verloren, den Schlüssel [bei GitHub löschen](https://github.com/settings/personal-access-tokens).

## Dateien

| Datei | Aufgabe |
| --- | --- |
| `index.html`, `style.css` | Gerüst und Aussehen |
| `darstellung.js` | Hell, dunkel oder wie das Gerät |
| `app.js` | Ansichten, Spiele, Speichern |
| `logik.js` | Lernregeln (wann ein Wort wiederkommt, was als richtig gilt) |
| `abgleich.js` | Liest und schreibt den Stand bei GitHub |
| `pakete.js` | Vokabelpakete, hier lassen sich eigene ergänzen |
| `sw.js` | Lässt die App ohne Internet starten |

Tests: `node --test vokabeln/tests/*.mjs`
