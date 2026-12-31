// Hell, dunkel oder wie das Gerät. Läuft vor dem ersten Zeichnen, damit nichts aufblitzt.
// Gilt je Gerät und wird nicht abgeglichen.
const DARSTELLUNG = "vokabeln.darstellung";

function darstellung() {
  const wahl = localStorage.getItem(DARSTELLUNG);
  return ["hell", "dunkel"].includes(wahl) ? wahl : "auto";
}

function stelleDar(wahl = darstellung()) {
  if (wahl === "auto") delete document.documentElement.dataset.darstellung;
  else document.documentElement.dataset.darstellung = wahl;
  // Farbe der Statusleiste
  for (const m of document.querySelectorAll('meta[name="theme-color"]')) {
    const dunkel = wahl === "auto" ? m.media.includes("dark") : wahl === "dunkel";
    m.content = dunkel ? "#0d1418" : "#f2f5f7";
  }
}
stelleDar();
