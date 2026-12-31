import * as L from "./logik.js";
import { PAKETE } from "./pakete.js";
import { Abgleichfehler, ORT, pruefeZugang, gleicheAb } from "./abgleich.js";

const SPRACHEN = {
  en: ["Englisch", "en-US"], de: ["Deutsch", "de-DE"], fr: ["Französisch", "fr-FR"], es: ["Spanisch", "es-ES"],
  it: ["Italienisch", "it-IT"], pt: ["Portugiesisch", "pt-PT"], nl: ["Niederländisch", "nl-NL"],
};
const sprachname = (k) => SPRACHEN[k]?.[0] ?? k;
const QUELLARTEN = { buch: "📖", film: "🎬", paket: "📦", sonstiges: "📍" };

const SPIELE = [
  { id: "karten", titel: "Karteikarten", text: "Umdrehen und selbst bewerten", symbol: "🃏", min: 1, laenge: 10 },
  { id: "auswahl", titel: "Auswählen", text: "Eine von vier Antworten stimmt", symbol: "✅", min: 4, laenge: 10 },
  { id: "hoeren", titel: "Hören", text: "Anhören und Bedeutung erkennen", symbol: "🎧", min: 4, laenge: 10 },
  { id: "schreiben", titel: "Schreiben", text: "Das fremde Wort eintippen", symbol: "✍️", min: 1, laenge: 10 },
  { id: "paare", titel: "Paare finden", text: "Wort und Übersetzung verbinden", symbol: "🧠", min: 4, laenge: 6 },
];

// ---------- Speicher ----------

const ABLAGE = "vokabeln.v1";
const LEER = { lernsprache: "en", muttersprache: "de", letzteQuelle: "", woerter: [], geloescht: {} };
let daten = laden();

function laden() {
  const roh = localStorage.getItem(ABLAGE);
  if (!roh) return { ...LEER };
  try {
    return { ...LEER, ...JSON.parse(roh) };
  } catch {
    // Unlesbare Daten beiseitelegen statt überschreiben.
    localStorage.setItem(`${ABLAGE}.defekt.${Date.now()}`, roh);
    return { ...LEER };
  }
}

function speichern() {
  try {
    localStorage.setItem(ABLAGE, JSON.stringify(daten));
    planeAbgleich();
    return true;
  } catch {
    melde("Speichern hat nicht geklappt. Ist der Speicher voll?");
    return false;
  }
}

function hinzufuegen(woerter) {
  const neue = L.nurNeue(woerter, daten.woerter);
  daten.woerter = [...neue, ...daten.woerter];
  speichern();
  // Bittet Safari, die Wörter auch bei knappem Speicher nicht zu löschen.
  navigator.storage?.persist?.().catch(() => {});
  return neue.length;
}

const ersetzen = (wort) => { daten.woerter = daten.woerter.map((w) => (w.id === wort.id ? wort : w)); };
/** Löscht Wörter und merkt sich das, damit sie nicht von einem anderen Gerät zurückkommen. */
function loesche(passt) {
  const jetzt = Date.now();
  const geloescht = { ...daten.geloescht };
  for (const w of daten.woerter.filter(passt)) geloescht[w.id] = Math.max(jetzt, w.geaendert ?? 0);
  daten.woerter = daten.woerter.filter((w) => !passt(w));
  daten.geloescht = geloescht;
  speichern();
}
const aktuelle = () => daten.woerter.filter((w) => w.sprache === daten.lernsprache && w.ziel === daten.muttersprache);
const quellSchluessel = (q) => (q ? `${q.art}:${q.titel}` : "");

function quellen(woerter) {
  const alle = new Map();
  for (const w of woerter) if (w.quelle) alle.set(quellSchluessel(w.quelle), w.quelle);
  return [...alle.values()].sort((a, b) => a.titel.localeCompare(b.titel, "de"));
}

// ---------- Kleine Helfer ----------

const $ = (id) => document.getElementById(id);

/** Baut ein Element. Texte landen als Text im Dokument, nie als HTML. */
function h(tag, attribute = {}, ...kinder) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attribute ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k in el && k !== "list" && k !== "form") el[k] = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...kinder.flat(Infinity).filter((k) => k !== null && k !== undefined && k !== false));
  return el;
}

let meldungsUhr;
function melde(text) {
  $("meldung").textContent = text;
  $("meldung").classList.add("da");
  clearTimeout(meldungsUhr);
  meldungsUhr = setTimeout(() => $("meldung").classList.remove("da"), 3500);
}

function sprich(text, sprache) {
  if (!("speechSynthesis" in window)) return melde("Vorlesen geht in diesem Browser nicht.");
  speechSynthesis.cancel();
  const s = new SpeechSynthesisUtterance(text);
  s.lang = SPRACHEN[sprache]?.[1] ?? sprache;
  s.rate = 0.9;
  speechSynthesis.speak(s);
}

const hoerKnopf = (w) => h("button", {
  type: "button", className: "rund", "aria-label": `${w.wort} anhören`,
  onclick: (e) => { e.stopPropagation(); sprich(w.wort, w.sprache); },
}, "🔊");

async function uebersetze(text, von, nach) {
  const url = new URL("https://api.mymemory.translated.net/get");
  url.search = new URLSearchParams({ q: text, langpair: `${von}|${nach}` });
  const antwort = await fetch(url, { signal: AbortSignal.timeout(10000), referrerPolicy: "no-referrer" });
  if (!antwort.ok) throw new Error(`Status ${antwort.status}`);
  const json = await antwort.json();
  // Bei Fehlern (z. B. Tagesgrenze) steht die Meldung im Übersetzungsfeld.
  if (Number(json.responseStatus ?? 200) !== 200) throw new Error("Dienst lehnt ab");
  return L.vorschlaege(json);
}

const uebersetzungsFehler = () => (navigator.onLine
  ? "Übersetzen klappt gerade nicht. Trag die Übersetzung einfach selbst ein."
  : "Zum Übersetzen brauchst du Internet. Du kannst die Übersetzung auch selbst eintragen.");

// ---------- Blatt (Dialog von unten) ----------

const blatt = $("blatt");
function zeigeBlatt(titel, ...inhalt) {
  blatt.replaceChildren(
    h("header", {}, h("h2", {}, titel),
      h("button", { type: "button", className: "rund", "aria-label": "Schließen", onclick: () => blatt.close() }, "✕")),
    ...inhalt.flat());
  if (!blatt.open) blatt.showModal();
  blatt.scrollTop = 0;
}

/** Auswahl der Quelle: keine, eine vorhandene oder ein neues Buch / ein neuer Film. */
function quellenFeld(gewaehlt) {
  const vorhandene = quellen(daten.woerter).filter((q) => q.art !== "paket" || quellSchluessel(q) === gewaehlt);
  const titel = h("input", { type: "text", placeholder: "Titel", "aria-label": "Titel der Quelle", hidden: true, autocomplete: "off" });
  const wahl = h("select", { "aria-label": "Quelle", onchange: () => {
    titel.hidden = !wahl.value.startsWith("neu:");
    if (!titel.hidden) titel.focus();
  } },
  h("option", { value: "" }, "Keine Angabe"),
  vorhandene.map((q) => h("option", { value: quellSchluessel(q) }, `${QUELLARTEN[q.art] ?? "📍"} ${q.titel}`)),
  h("option", { value: "neu:buch" }, "＋ Neues Buch …"),
  h("option", { value: "neu:film" }, "＋ Neuer Film oder Serie …"),
  h("option", { value: "neu:sonstiges" }, "＋ Andere Quelle …"));
  wahl.value = gewaehlt;
  if (wahl.selectedIndex < 0) wahl.value = "";
  return {
    element: h("label", {}, "Aus Buch oder Film", wahl, titel),
    lesen() {
      if (!wahl.value.startsWith("neu:")) return vorhandene.find((q) => quellSchluessel(q) === wahl.value) ?? null;
      const name = titel.value.trim();
      return name ? { art: wahl.value.slice(4), titel: name } : null;
    },
  };
}

function wortBlatt(vorhanden) {
  const von = vorhanden?.sprache ?? daten.lernsprache;
  const nach = vorhanden?.ziel ?? daten.muttersprache;
  const wort = h("input", { type: "text", value: vorhanden?.wort ?? "", autocapitalize: "none", autocomplete: "off",
    spellcheck: false, enterKeyHint: "search", lang: von, required: true, id: "feld-wort" });
  const uebersetzung = h("input", { type: "text", value: vorhanden?.uebersetzung ?? "", autocomplete: "off",
    autocapitalize: "none", lang: nach, required: true, id: "feld-uebersetzung" });
  const notiz = h("textarea", { rows: 2, value: vorhanden?.notiz ?? "", placeholder: "Beispielsatz oder Eselsbrücke" });
  const quelle = quellenFeld(vorhanden ? quellSchluessel(vorhanden.quelle) : daten.letzteQuelle);
  const auswahl = h("div", { className: "chips", "aria-live": "polite" });
  const knopf = h("button", { type: "button", className: "zweit", onclick: () => hole() }, "Übersetzen");

  async function hole() {
    const text = wort.value.trim();
    if (!text) return wort.focus();
    knopf.disabled = true;
    knopf.textContent = "Übersetze …";
    auswahl.replaceChildren();
    try {
      const liste = await uebersetze(text, von, nach);
      // Inzwischen weitergetippt? Dann passt die Antwort nicht mehr.
      if (wort.value.trim() !== text) return;
      if (!liste.length) throw new Error("leer");
      uebersetzung.value = liste[0];
      if (liste.length > 1) {
        auswahl.replaceChildren(...liste.map((t) => h("button", {
          type: "button", className: "chip", onclick: () => { uebersetzung.value = t; },
        }, t)));
      }
    } catch {
      auswahl.replaceChildren(h("p", { className: "hinweis" }, uebersetzungsFehler()));
    } finally {
      knopf.disabled = false;
      knopf.textContent = "Übersetzen";
    }
  }
  wort.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); wort.blur(); hole(); }
  });

  function sichern(e) {
    e.preventDefault();
    const felder = { wort: wort.value.trim(), uebersetzung: uebersetzung.value.trim(), notiz: notiz.value.trim(), quelle: quelle.lesen() };
    if (!felder.wort || !felder.uebersetzung) return;
    if (vorhanden) {
      // Der Lernstand kann sich inzwischen durch den Abgleich geändert haben.
      const stand = daten.woerter.find((w) => w.id === vorhanden.id) ?? vorhanden;
      if (stand === vorhanden && !daten.woerter.includes(vorhanden)) daten.woerter = [vorhanden, ...daten.woerter];
      ersetzen(L.geaendert(stand, felder));
      speichern();
    } else {
      daten.letzteQuelle = quellSchluessel(felder.quelle);
      if (!hinzufuegen([L.neuesWort({ ...felder, sprache: von, ziel: nach })])) {
        return melde(`„${felder.wort}“ hast du schon.`);
      }
      melde(`„${felder.wort}“ gemerkt.`);
    }
    blatt.close();
    zeichne();
  }

  zeigeBlatt(vorhanden ? "Wort ändern" : "Neues Wort", h("form", { onsubmit: sichern },
    h("label", {}, sprachname(von), wort),
    h("div", { className: "reihe" }, knopf,
      h("button", { type: "button", className: "zweit", onclick: () => wort.value.trim() && sprich(wort.value, von) }, "🔊 Anhören")),
    !vorhanden && h("p", { className: "hinweis" }, "Gehört statt gelesen? Tippe auf das Mikrofon der iPhone-Tastatur und sprich das Wort."),
    h("label", {}, sprachname(nach), uebersetzung), auswahl,
    quelle.element,
    h("label", {}, "Notiz", notiz),
    h("button", { className: "haupt" }, "Sichern"),
    vorhanden && loeschKnopf("Wort löschen", () => {
      loesche((w) => w.id === vorhanden.id);
      blatt.close();
      zeichne();
    })));
  if (!vorhanden) wort.focus();
}

/** Löscht erst beim zweiten Tippen. */
function loeschKnopf(text, aktion) {
  let sicher = false;
  const b = h("button", { type: "button", className: "gefahr", onclick: () => {
    if (sicher) return aktion();
    sicher = true;
    b.textContent = "Wirklich? Noch einmal tippen";
    setTimeout(() => { sicher = false; b.textContent = text; }, 3000);
  } }, text);
  return b;
}

function textBlatt() {
  const von = daten.lernsprache, nach = daten.muttersprache;
  const text = h("textarea", { rows: 7, placeholder: "Absatz aus dem Buch oder Untertitel aus dem Film hier einfügen", lang: von, "aria-label": "Text" });
  const quelle = quellenFeld(daten.letzteQuelle);

  function auswaehlen(e) {
    e.preventDefault();
    const bekannt = new Set(aktuelle().map((w) => L.vereinfacht(w.wort)));
    const woerter = L.woerterAus(text.value, von).filter((w) => !bekannt.has(L.vereinfacht(w)));
    if (!woerter.length) return melde("Darin finde ich keine neuen Wörter.");
    const herkunft = quelle.lesen();
    const gewaehlt = new Set();
    const weiter = h("button", { type: "button", className: "haupt", disabled: true, onclick: () => pruefen([...gewaehlt], herkunft) }, "Wörter antippen");
    zeigeBlatt("Welche willst du lernen?",
      h("div", { className: "chips" }, woerter.map((w) => h("button", {
        type: "button", className: "chip", "aria-pressed": "false", onclick: (ev) => {
          const an = !gewaehlt.delete(w);
          if (an) gewaehlt.add(w);
          ev.currentTarget.setAttribute("aria-pressed", String(an));
          weiter.disabled = !gewaehlt.size;
          weiter.textContent = gewaehlt.size ? `${gewaehlt.size} übersetzen` : "Wörter antippen";
        },
      }, w))),
      h("div", { className: "unten" }, weiter));
  }

  async function pruefen(woerter, herkunft) {
    const zeilen = woerter.map((w) => ({
      // Am Satzanfang groß geschriebene Wörter klein merken, außer im Deutschen.
      wort: von === "de" ? w : w.toLowerCase(), satz: L.satzMit(text.value, w),
      feld: h("input", { type: "text", placeholder: "…", autocomplete: "off", autocapitalize: "none", lang: nach, "aria-label": `Übersetzung von ${w}` }),
    }));
    const stand = h("p", { className: "hinweis", "aria-live": "polite" }, "Übersetze …");
    zeigeBlatt("Übersetzungen prüfen", stand,
      zeilen.map((z) => h("label", { className: "pruefzeile" }, h("strong", {}, z.wort), z.feld)),
      h("div", { className: "unten" }, h("button", { type: "button", className: "haupt", onclick: () => {
        const fertige = zeilen.filter((z) => z.feld.value.trim());
        if (!fertige.length) return melde("Es fehlen noch die Übersetzungen.");
        daten.letzteQuelle = quellSchluessel(herkunft);
        const n = hinzufuegen(fertige.map((z) => L.neuesWort({
          wort: z.wort, uebersetzung: z.feld.value.trim(), notiz: z.satz, quelle: herkunft, sprache: von, ziel: nach,
        })));
        blatt.close();
        zeichne();
        melde(`${n} ${n === 1 ? "Wort" : "Wörter"} gemerkt.`);
      } }, "Merken")));

    let fehler = 0;
    for (const z of zeilen) {
      if (!z.feld.isConnected) return; // Blatt wurde geschlossen
      try {
        const [erste] = await uebersetze(z.wort, von, nach);
        if (erste && !z.feld.value) z.feld.value = erste;
        if (!erste) fehler++;
      } catch { fehler++; }
    }
    stand.textContent = fehler ? uebersetzungsFehler() : "Automatisch übersetzt. Schau kurz drüber, einzelne Wörter sind oft mehrdeutig.";
  }

  zeigeBlatt("Wörter aus einem Text", h("form", { onsubmit: auswaehlen },
    h("p", { className: "hinweis" }, "Buchseite aus Papier? Tippe lange ins Feld und wähle „Text scannen“, dann liest die Kamera mit."),
    text, quelle.element, h("button", { className: "haupt" }, "Wörter zeigen")));
}

// ---------- Ansichten ----------

let bereich = "woerter";
let suche = "";
let filter = "";

const BEREICHE = {
  woerter: ["📚", "Wörter", ansichtWoerter],
  ueben: ["🎮", "Üben", ansichtUeben],
  pakete: ["📦", "Pakete", ansichtPakete],
  mehr: ["⚙️", "Mehr", ansichtMehr],
};

function zeichne() {
  document.body.classList.remove("im-spiel");
  $("leiste").replaceChildren(...Object.entries(BEREICHE).map(([id, [symbol, name]]) => h("button", {
    type: "button", "aria-current": id === bereich ? "page" : null,
    onclick: () => { bereich = id; zeichne(); scrollTo(0, 0); },
  }, h("span", { "aria-hidden": "true" }, symbol), name)));
  $("inhalt").replaceChildren(...BEREICHE[bereich][2]().filter(Boolean));
}

/** Filter nach Buch, Film oder Paket. Gilt für Wortliste und Übungen. */
function filterLeiste(woerter) {
  const alle = quellen(woerter);
  if (!alle.some((q) => quellSchluessel(q) === filter)) filter = "";
  if (!alle.length) return null;
  const chip = (wert, text) => h("button", {
    type: "button", className: "chip", "aria-pressed": String(filter === wert), onclick: () => { filter = wert; zeichne(); },
  }, text);
  return h("div", { className: "chips scroll" }, chip("", "Alle"),
    alle.map((q) => chip(quellSchluessel(q), `${QUELLARTEN[q.art] ?? "📍"} ${q.titel}`)));
}

const gefiltert = (woerter) => (filter ? woerter.filter((w) => quellSchluessel(w.quelle) === filter) : woerter);

const punkte = (fach) => h("span", { className: "punkte", role: "img", "aria-label": `Stufe ${fach} von ${L.HOECHSTES_FACH}` },
  Array.from({ length: L.HOECHSTES_FACH }, (_, i) => h("i", { className: i < fach ? "an" : "" })));

function ansichtWoerter() {
  const woerter = aktuelle();
  const leiste = filterLeiste(woerter);
  const liste = h("ul", { className: "liste" });
  const fuelle = () => {
    const s = L.vereinfacht(suche);
    const treffer = gefiltert(woerter).filter((w) => !s || L.vereinfacht(`${w.wort} ${w.uebersetzung}`).includes(s));
    liste.replaceChildren(...treffer.map((w) => h("li", {},
      h("button", { type: "button", className: "wort", onclick: () => wortBlatt(w) },
        h("strong", {}, w.wort), h("span", {}, w.uebersetzung), punkte(w.fach)),
      hoerKnopf(w))));
    if (!treffer.length && woerter.length) liste.append(h("li", { className: "hinweis" }, "Nichts gefunden."));
  };
  fuelle();
  return [
    h("h1", {}, sprachname(daten.lernsprache)),
    h("div", { className: "reihe" },
      h("button", { type: "button", className: "haupt", onclick: () => wortBlatt() }, "＋ Neues Wort"),
      h("button", { type: "button", className: "zweit", onclick: textBlatt }, "📄 Aus Text")),
    woerter.length > 0 && h("input", { type: "search", placeholder: "Wort suchen", "aria-label": "Wort suchen", value: suche,
      oninput: (e) => { suche = e.target.value; fuelle(); } }),
    leiste,
    woerter.length ? liste : h("div", { className: "leer" }, h("p", { className: "gross" }, "📖"),
      h("p", {}, "Merke dir hier Wörter aus Büchern, Filmen und Gesprächen."),
      h("button", { type: "button", className: "zweit", onclick: () => { bereich = "pakete"; zeichne(); } }, "Oder mit einem Paket starten")),
  ];
}

function ansichtUeben() {
  const alle = aktuelle();
  const leiste = filterLeiste(alle);
  const woerter = gefiltert(alle);
  const zahl = (n, text) => h("div", {}, h("strong", {}, String(n)), text);
  return [
    h("h1", {}, "Üben"),
    leiste,
    h("div", { className: "zahlen" }, zahl(woerter.length, "Wörter"),
      zahl(woerter.filter((w) => L.istFaellig(w)).length, "heute dran"),
      zahl(woerter.filter((w) => w.fach === L.HOECHSTES_FACH).length, "sitzen")),
    h("div", { className: "spiele" }, SPIELE.map((s) => {
      const fehlen = s.min - woerter.length;
      return h("button", { type: "button", className: `spiel ${s.id}`, disabled: fehlen > 0,
        onclick: () => spiele(s, L.rundeAuswaehlen(woerter, s.laenge)) },
      h("span", { className: "symbol", "aria-hidden": "true" }, s.symbol),
      h("span", {}, h("strong", {}, s.titel), h("small", {}, fehlen > 0 ? `Noch ${fehlen} ${fehlen === 1 ? "Wort" : "Wörter"} nötig` : s.text)));
    })),
  ];
}

function ansichtPakete() {
  const passt = daten.lernsprache === "en" && daten.muttersprache === "de";
  return [
    h("h1", {}, "Pakete"),
    h("p", { className: "hinweis" }, passt ? "Fertige Wortlisten zum Dazunehmen."
      : "Die Pakete gibt es für Englisch → Deutsch. Stell unter „Mehr“ die Sprachen um."),
    passt && h("div", { className: "spiele" }, PAKETE.map((p) => {
      const quelle = { art: "paket", titel: p.titel };
      const drin = aktuelle().filter((w) => quellSchluessel(w.quelle) === quellSchluessel(quelle)).length;
      return h("section", { className: "karte paket" },
        h("span", { className: "symbol", "aria-hidden": "true" }, p.symbol),
        h("div", {}, h("h2", {}, p.titel), h("p", {}, p.beschreibung),
          h("small", {}, drin ? `${drin} Wörter in deiner Liste` : `${p.woerter.length} Wörter`),
          h("details", {}, h("summary", {}, "Ansehen"),
            h("ul", {}, p.woerter.map((w) => h("li", {}, h("b", {}, w.wort), ` – ${w.uebersetzung}`))))),
        drin ? loeschKnopf("Entfernen", () => {
          loesche((w) => quellSchluessel(w.quelle) === quellSchluessel(quelle));
          zeichne();
        }) : h("button", { type: "button", className: "haupt", onclick: () => {
          const n = hinzufuegen(p.woerter.map((w) => L.neuesWort({ ...w, quelle })));
          zeichne();
          melde(`${n} Wörter hinzugefügt.`);
        } }, "Hinzufügen"));
    })),
  ];
}

function ansichtMehr() {
  const sprachwahl = (feld, anderes, text) => h("label", {}, text, h("select", {
    onchange: (e) => {
      const alt = daten[feld];
      daten[feld] = e.target.value;
      if (daten[anderes] === e.target.value) daten[anderes] = alt; // gleiche Sprache gewählt: tauschen
      filter = "";
      speichern();
      zeichne();
    },
  }, Object.keys(SPRACHEN).map((k) => h("option", { value: k, selected: k === daten[feld] }, sprachname(k)))));

  const datei = h("input", { type: "file", accept: ".json,application/json", hidden: true, onchange: async () => {
    try {
      const n = hinzufuegen(L.sicherungLesen(await datei.files[0].text()));
      zeichne();
      melde(`${n} neue Wörter eingelesen.`);
    } catch { melde("Das ist keine Sicherung dieser App."); }
  } });
  const alsApp = navigator.standalone || matchMedia("(display-mode: standalone)").matches;

  return [
    h("h1", {}, "Mehr"),
    !alsApp && h("section", { className: "karte" }, h("h2", {}, "Als App auf iPhone und iPad"),
      h("ol", {}, h("li", {}, "Diese Seite in Safari öffnen."), h("li", {}, "Auf „Teilen“ tippen (Quadrat mit Pfeil)."),
        h("li", {}, "„Zum Home-Bildschirm“ wählen und hinzufügen.")),
      h("p", { className: "hinweis" }, "Trag deine Wörter erst danach ein. Die App auf dem Home-Bildschirm hat ihren eigenen Speicher.")),
    h("section", { className: "karte" }, h("h2", {}, "Sprachen"),
      sprachwahl("lernsprache", "muttersprache", "Ich lerne"), sprachwahl("muttersprache", "lernsprache", "Übersetzen in")),
    abgleichKarte(),
    h("section", { className: "karte" }, h("h2", {}, "Sicherung"),
      h("p", { className: "hinweis" }, zugang.schluessel ? "Zusätzlich zum Abgleich kannst du deine Wörter als Datei sichern."
        : "Deine Wörter liegen nur auf diesem Gerät. Wenn du die App löschst, sind sie ohne Sicherung weg."),
      h("div", { className: "reihe" },
        h("button", { type: "button", className: "haupt", disabled: !daten.woerter.length, onclick: sichereDatei }, "Sichern"),
        h("button", { type: "button", className: "zweit", onclick: () => datei.click() }, "Einlesen")), datei),
    h("section", { className: "karte" }, h("h2", {}, "Übersetzung"),
      h("p", { className: "hinweis" }, "Zum Übersetzen geht das eingegebene Wort an den kostenlosen Dienst MyMemory. Alles andere bleibt auf deinem Gerät und, wenn du ihn einrichtest, im Abgleich.")),
  ];
}

// ---------- Abgleich ----------

// Der Zugangsschlüssel liegt nur auf diesem Gerät: nicht in der Sicherung, nicht im Abgleich.
const ZUGANG = "vokabeln.abgleich";
const SCHLUESSEL_ANLEGEN = `https://github.com/settings/personal-access-tokens/new?${new URLSearchParams({
  name: "Vokabel-App", description: "Abgleich der Vokabel-App", expires_in: "366", contents: "write" })}`;
let zugang = zugangLaden();
let laeuft = false, nochmal = false, abgleichUhr;

function zugangLaden() {
  try { return JSON.parse(localStorage.getItem(ZUGANG)) ?? {}; } catch { return {}; }
}
function zugangMerken(neu) {
  zugang = neu;
  try { localStorage.setItem(ZUGANG, JSON.stringify(neu)); } catch { melde("Speichern hat nicht geklappt. Ist der Speicher voll?"); }
  const karte = $("abgleich");
  // Nicht neu zeichnen, während dort jemand tippt.
  if (karte && !karte.contains(document.activeElement)) karte.replaceWith(abgleichKarte());
}

/** Wartet kurz, damit eine Übungsrunde nicht jede Antwort einzeln hochlädt. */
function planeAbgleich(warten = 4000) {
  if (!zugang.schluessel) return;
  clearTimeout(abgleichUhr);
  abgleichUhr = setTimeout(abgleichen, warten);
}

async function abgleichen() {
  clearTimeout(abgleichUhr);
  if (!zugang.schluessel || !navigator.onLine) return;
  if (laeuft) { nochmal = true; return; }
  laeuft = true;
  const { schluessel } = zugang;
  try {
    await gleicheAb(schluessel, (fern) => {
      if (zugang.schluessel !== schluessel) return null; // inzwischen getrennt
      const vorher = L.alsDatei(L.zusammenfuehren(daten, { woerter: [] }));
      const neu = L.zusammenfuehren(daten, fern);
      if (L.alsDatei(neu) !== vorher) {
        const alt = daten;
        daten = { ...daten, ...neu };
        try { localStorage.setItem(ABLAGE, JSON.stringify(daten)); } catch (e) { daten = alt; throw e; }
        // Spiele, offene Blätter und Eingaben nicht stören; danach wird ohnehin neu gezeichnet.
        const tippt = document.activeElement?.matches("input, textarea, select");
        if (!document.body.classList.contains("im-spiel") && !blatt.open && !tippt) zeichne();
      }
      return neu;
    });
    if (zugang.schluessel === schluessel) zugangMerken({ schluessel, zuletzt: Date.now() });
  } catch (e) {
    if (zugang.schluessel === schluessel) {
      zugangMerken({ ...zugang, fehler: e instanceof Abgleichfehler ? e.message : "GitHub ist gerade nicht erreichbar. Die App versucht es später wieder." });
    }
  } finally {
    laeuft = false;
    if (nochmal) { nochmal = false; planeAbgleich(1000); }
  }
}

function abgleichKarte() {
  const titel = h("h2", {}, "Abgleich iPhone und iPad");
  if (zugang.schluessel) {
    const jetzt = h("button", { type: "button", className: "haupt", onclick: async () => {
      jetzt.disabled = true;
      jetzt.textContent = "Gleiche ab …";
      jetzt.blur();
      if (!navigator.onLine) melde("Dafür brauchst du Internet.");
      await abgleichen();
      $("abgleich")?.replaceWith(abgleichKarte());
    } }, "Jetzt abgleichen");
    return h("section", { className: "karte", id: "abgleich" }, titel,
      zugang.fehler ? h("p", { className: "warnung", role: "alert" }, zugang.fehler)
        : h("p", { className: "hinweis" }, zugang.zuletzt
          ? `Zuletzt abgeglichen: ${new Date(zugang.zuletzt).toLocaleString("de", { dateStyle: "short", timeStyle: "short" })}`
          : "Verbunden."),
      jetzt,
      loeschKnopf("Auf diesem Gerät trennen", () => { document.activeElement?.blur(); zugangMerken({}); zeichne(); }));
  }
  const feld = h("input", { type: "password", autocomplete: "off", autocapitalize: "none", spellcheck: false, required: true, placeholder: "github_pat_…" });
  const knopf = h("button", { className: "haupt" }, "Verbinden");
  const hinweis = h("p", { className: "warnung", role: "alert" });
  return h("section", { className: "karte", id: "abgleich" }, titel,
    h("p", { className: "hinweis" }, `Wörter und Lernstand landen in deinem privaten GitHub-Projekt „${ORT.projekt}“. Richte das auf jedem Gerät einmal ein.`),
    h("ol", {},
      h("li", {}, h("a", { href: SCHLUESSEL_ANLEGEN, target: "_blank", rel: "noopener" }, "Schlüssel bei GitHub anlegen")),
      h("li", {}, "Dort „Only select repositories“ und ", h("b", {}, ORT.projekt), " wählen, dann „Generate token“."),
      h("li", {}, "Den Schlüssel kopieren und hier einfügen.")),
    h("form", { onsubmit: async (e) => {
      e.preventDefault();
      const schluessel = feld.value.trim();
      if (!schluessel) return;
      knopf.disabled = true;
      hinweis.textContent = "";
      try {
        await pruefeZugang(schluessel);
        document.activeElement?.blur();
        feld.value = "";
        zugangMerken({ schluessel });
        await abgleichen();
        zeichne();
        if (!zugang.fehler) melde("Verbunden. Deine Wörter sind abgeglichen.");
      } catch (f) {
        hinweis.textContent = f instanceof Abgleichfehler ? f.message : "GitHub ist gerade nicht erreichbar. Bist du online?";
      } finally { knopf.disabled = false; }
    } }, h("label", {}, "Zugangsschlüssel", feld), hinweis, knopf));
}

async function sichereDatei() {
  const text = L.alsDatei({ woerter: daten.woerter });
  const datei = new File([text], `Vokabeln-${new Date().toISOString().slice(0, 10)}.json`, { type: "application/json" });
  if (navigator.canShare?.({ files: [datei] })) {
    try { await navigator.share({ files: [datei] }); } catch (e) { if (e.name !== "AbortError") melde("Sichern hat nicht geklappt."); }
    return;
  }
  const url = URL.createObjectURL(datei);
  h("a", { href: url, download: datei.name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------- Spiele ----------

function spiele(spiel, woerter) {
  document.body.classList.add("im-spiel");
  let nummer = 0;
  const fehler = [];
  const balken = h("progress", { max: woerter.length, value: 0, "aria-label": "Fortschritt" });
  const feld = h("div", { className: "feld" });
  $("inhalt").replaceChildren(
    h("div", { className: "kopf" }, h("button", { type: "button", className: "rund", "aria-label": "Beenden", onclick: zeichne }, "✕"), balken),
    feld);
  scrollTo(0, 0);

  const beantwortet = (w, richtig) => {
    // Frisch aus dem Bestand holen, falls sich das Wort inzwischen geändert hat.
    const stand = daten.woerter.find((x) => x.id === w.id);
    if (stand) { ersetzen(L.nachAntwort(stand, richtig)); speichern(); }
    if (!richtig) fehler.push(w);
    balken.value = ++nummer;
  };
  const naechste = () => {
    if (nummer >= woerter.length) return ergebnis();
    feld.replaceChildren(...AUFGABEN[spiel.id](woerter[nummer], (richtig) => { beantwortet(woerter[nummer], richtig); naechste(); }));
    feld.querySelector("[data-fokus]")?.focus();
  };
  const ergebnis = () => {
    feld.replaceChildren(h("div", { className: "ergebnis" },
      h("p", { className: "gross" }, fehler.length ? "⭐️" : "🏆"),
      h("h1", {}, `${woerter.length - fehler.length} von ${woerter.length} richtig`),
      fehler.length > 0 && h("section", { className: "karte" }, h("h2", {}, "Diese kommen gleich wieder"),
        h("ul", {}, fehler.map((w) => h("li", {}, h("b", {}, w.wort), ` – ${w.uebersetzung}`)))),
      fehler.length > 0 && !(spiel.id === "paare" && fehler.length < 2)
        && h("button", { type: "button", className: "haupt", onclick: () => spiele(spiel, L.mische(fehler)) }, "Fehler wiederholen"),
      h("button", { type: "button", className: "zweit", onclick: zeichne }, "Fertig")));
  };

  if (spiel.id === "paare") feld.replaceChildren(paare(woerter, beantwortet, ergebnis));
  else naechste();
}

const notizZeile = (w) => (w.notiz ? h("p", { className: "notiz" }, w.notiz) : null);

const AUFGABEN = {
  karten(w, fertig) {
    const knoepfe = h("div", { className: "reihe unten", style: "visibility:hidden" },
      h("button", { type: "button", className: "falsch", onclick: () => fertig(false) }, "Nicht gewusst"),
      h("button", { type: "button", className: "richtig", onclick: () => fertig(true) }, "Gewusst"));
    const karte = h("button", { type: "button", className: "lernkarte", onclick: () => {
      const hinten = karte.classList.toggle("hinten");
      karte.replaceChildren(...(hinten
        ? [h("strong", {}, w.uebersetzung), notizZeile(w)].filter(Boolean)
        : [h("strong", {}, w.wort), h("small", {}, "Zum Umdrehen tippen")]));
      knoepfe.style.visibility = "visible";
    } }, h("strong", {}, w.wort), h("small", {}, "Zum Umdrehen tippen"));
    return [karte, hoerKnopf(w), knoepfe];
  },
  auswahl: (w, fertig) => auswahlAufgabe(w, fertig, false),
  hoeren: (w, fertig) => auswahlAufgabe(w, fertig, true),
  schreiben(w, fertig) {
    const eingabe = h("input", { type: "text", autocapitalize: "none", autocomplete: "off", autocorrect: "off", spellcheck: false,
      lang: w.sprache, enterKeyHint: "done", "aria-label": "Deine Antwort", placeholder: `auf ${sprachname(w.sprache)}`, "data-fokus": true });
    const rueckmeldung = h("div", { className: "rueckmeldung", "aria-live": "polite" });
    const pruefen = h("button", { className: "haupt" }, "Prüfen");
    const passen = h("button", { type: "button", className: "zweit", onclick: () => zeige("falsch") }, "Weiß ich nicht");
    let urteil = null;
    function zeige(u) {
      urteil = u;
      eingabe.disabled = true;
      passen.hidden = true;
      pruefen.textContent = "Weiter";
      rueckmeldung.className = `rueckmeldung ${u}`;
      rueckmeldung.replaceChildren(h("strong", {}, u === "richtig" ? `✓ ${w.wort}` : u === "fast" ? `Fast! Genau: ${w.wort}` : `Richtig ist: ${w.wort}`),
        ...[notizZeile(w)].filter(Boolean));
      sprich(w.wort, w.sprache);
    }
    return [h("form", { className: "aufgabe", onsubmit: (e) => {
      e.preventDefault();
      if (urteil) return fertig(urteil !== "falsch");
      if (eingabe.value.trim()) zeige(L.bewerte(eingabe.value, w.wort));
    } }, h("h1", { className: "frage" }, w.uebersetzung), eingabe, rueckmeldung, h("div", { className: "unten" }, pruefen, passen))];
  },
};

function auswahlAufgabe(w, fertig, nurHoeren) {
  const frage = h("div", { className: "frage" });
  const zeigeWort = () => frage.replaceChildren(h("h1", {}, w.wort), hoerKnopf(w));
  if (nurHoeren) {
    frage.append(h("button", { type: "button", className: "lautsprecher", "aria-label": "Noch einmal anhören", onclick: () => sprich(w.wort, w.sprache) }, "🔊"));
    sprich(w.wort, w.sprache);
  } else zeigeWort();

  const andere = aktuelle().filter((x) => x.id !== w.id).map((x) => x.uebersetzung);
  const weiter = h("button", { type: "button", className: "haupt", style: "visibility:hidden" }, "Weiter");
  const knoepfe = L.antworten(w.uebersetzung, andere).map((text) => h("button", { type: "button", className: "antwort", onclick: (e) => {
    const richtig = text === w.uebersetzung;
    for (const b of knoepfe) {
      b.disabled = true;
      if (b.textContent === w.uebersetzung) b.classList.add("richtig");
    }
    if (!richtig) e.currentTarget.classList.add("falsch");
    if (nurHoeren) zeigeWort();
    weiter.onclick = () => fertig(richtig);
    weiter.style.visibility = "visible";
  } }, text));
  return [frage, h("div", { className: "antworten" }, knoepfe), weiter];
}

function paare(woerter, beantwortet, ergebnis) {
  const verwechselt = new Set();
  let erste = null, gesperrt = false, offen = woerter.length;
  const karten = L.mische(woerter.flatMap((w) => [{ w, text: w.wort, istWort: true }, { w, text: w.uebersetzung, istWort: false }]));

  for (const k of karten) {
    k.el = h("button", { type: "button", className: "antwort", "aria-pressed": "false", onclick: () => {
      if (gesperrt) return;
      const waehle = (neu) => {
        erste?.el.setAttribute("aria-pressed", "false");
        erste = neu;
        erste?.el.setAttribute("aria-pressed", "true");
      };
      if (!erste) return waehle(k);
      if (erste === k) return waehle(null);
      if (erste.istWort === k.istWort) return waehle(k);

      const a = erste;
      waehle(null);
      const wort = a.istWort ? a.w : k.w;
      const uebersetzung = a.istWort ? k.text : a.text;
      // Texte vergleichen: Zwei Wörter mit gleicher Übersetzung sind beide richtig.
      if (L.vereinfacht(wort.uebersetzung) === L.vereinfacht(uebersetzung)) {
        for (const x of [a, k]) { x.el.classList.add("richtig"); x.el.disabled = true; }
        beantwortet(wort, !verwechselt.has(wort.id));
        if (--offen === 0) setTimeout(() => { if (k.el.isConnected) ergebnis(); }, 500);
        return;
      }
      verwechselt.add(a.w.id).add(k.w.id);
      gesperrt = true;
      for (const x of [a, k]) x.el.classList.add("falsch");
      setTimeout(() => {
        for (const x of [a, k]) x.el.classList.remove("falsch");
        gesperrt = false;
      }, 700);
    } }, k.text);
  }
  return h("div", { className: "paare" }, karten.map((k) => k.el));
}

// ---------- Start ----------

zeichne();
abgleichen();
addEventListener("online", () => abgleichen());
// Beim Weglegen sofort hochladen, beim Zurückkommen den Stand des anderen Geräts holen.
document.addEventListener("visibilitychange", () => abgleichen());
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
