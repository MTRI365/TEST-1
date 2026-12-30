// Lernregeln und Datenformat, ohne Oberfläche. Tests: tests/logik.test.mjs

export const HOECHSTES_FACH = 5;
/** Tage bis zur nächsten Wiederholung, je Fach. Fach 0 = neu, 5 = sitzt. */
export const TAGE_PRO_FACH = [0, 1, 3, 7, 14, 30];
const TAG = 24 * 60 * 60 * 1000;

export function neuesWort(daten, jetzt = Date.now()) {
  return {
    id: crypto.randomUUID(), wort: "", uebersetzung: "", notiz: "",
    quelle: null, // { art: "buch" | "film" | "paket" | "sonstiges", titel: "…" }
    sprache: "en", ziel: "de", fach: 0, faellig: jetzt, erstellt: jetzt, ...daten,
  };
}

export const istFaellig = (w, jetzt = Date.now()) => w.faellig <= jetzt;

export function nachAntwort(w, richtig, jetzt = Date.now()) {
  // Wer ein Wort vor dem Termin übt, steigt nicht auf. Sonst wäre es nach fünf
  // schnellen Runden "gelernt", obwohl es noch nicht sitzt.
  if (richtig && !istFaellig(w, jetzt)) return w;
  const fach = richtig ? Math.min(w.fach + 1, HOECHSTES_FACH) : 0;
  return { ...w, fach, faellig: jetzt + TAGE_PRO_FACH[fach] * TAG };
}

export function mische(liste) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Erst was fällig ist, dann was am schlechtesten sitzt. */
export function rundeAuswaehlen(woerter, anzahl, jetzt = Date.now()) {
  return mische(woerter)
    .sort((a, b) => istFaellig(b, jetzt) - istFaellig(a, jetzt) || a.fach - b.fach)
    .slice(0, anzahl);
}

export function vereinfacht(text) {
  return text.toLowerCase().normalize("NFC").replaceAll("’", "'")
    .replace(/\s+/g, " ").replace(/^[\s.!?¿¡]+|[\s.!?¿¡]+$/g, "");
}

const ohneAkzente = (t) => t.normalize("NFD").replace(/\p{M}/gu, "");

/** Wie viele Buchstaben man ändern muss, um von a nach b zu kommen. */
export function abstand(a, b) {
  let zeile = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const neu = [i];
    for (let j = 1; j <= b.length; j++) {
      neu[j] = Math.min(zeile[j] + 1, neu[j - 1] + 1, zeile[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    zeile = neu;
  }
  return zeile[b.length];
}

/** "richtig", "fast" (zählt als gewusst) oder "falsch" */
export function bewerte(eingabe, loesung) {
  // "to go" und "go" sind dasselbe Verb.
  const ohneTo = (t) => t.replace(/^to (?=\S)/, "");
  const antwort = ohneTo(vereinfacht(eingabe));
  if (!antwort) return "falsch";
  const varianten = [loesung, ...loesung.split(/[,;/]/)].map((v) => ohneTo(vereinfacht(v))).filter(Boolean);
  if (varianten.includes(antwort)) return "richtig";
  const fast = varianten.some((v) => ohneAkzente(v) === ohneAkzente(antwort)
    // Bei kurzen Wörtern ist ein anderer Buchstabe meist ein anderes Wort.
    || (v.length >= 5 && abstand(v, antwort) === 1));
  return fast ? "fast" : "falsch";
}

/** Die Lösung und bis zu drei falsche Antworten, gemischt und ohne Doppelte. */
export function antworten(loesung, andere, anzahl = 4) {
  const gesehen = new Set([vereinfacht(loesung)]);
  const falsche = mische(andere).filter((t) => {
    const k = vereinfacht(t);
    return !gesehen.has(k) && gesehen.add(k);
  });
  return mische([loesung, ...falsche.slice(0, anzahl - 1)]);
}

// Sehr häufige Wörter, die man beim Sammeln aus einem Text nicht lernen will.
const HAEUFIG = new Set(("a an the and or but if so as at by for from in into of off on out over to up with " +
  "i me my you your he him his she her it its we us our they them their this that these those there here " +
  "am is are was were be been being do does did done have has had will would can could shall should may might must " +
  "not no yes what who when where why how which all any some one two said say get got go just then than too very " +
  "i'm i'll i've i'd you're you'll it's he's she's we're they're that's don't didn't doesn't isn't wasn't can't won't").split(" "));

/** Einzelne Wörter eines Textes, ohne Doppelte und ohne die häufigsten. */
export function woerterAus(text, sprache = "en") {
  const gesehen = new Set();
  return (text.replaceAll("’", "'").match(/\p{L}+(?:['-]\p{L}+)*/gu) ?? []).filter((w) => {
    const k = w.toLowerCase();
    if (k.length < 2 || gesehen.has(k) || (sprache === "en" && HAEUFIG.has(k))) return false;
    return gesehen.add(k);
  });
}

/** Der Satz, in dem das Wort steht. Er wird als Beispiel mitgespeichert. */
export function satzMit(text, wort) {
  const saetze = text.replaceAll("’", "'").replace(/\s+/g, " ").match(/[^.!?]+[.!?]*/g) ?? [];
  const satz = saetze.find((s) => woerterAus(s, "").some((w) => w.toLowerCase() === wort.toLowerCase()));
  return satz && satz.trim().length <= 200 ? satz.trim() : "";
}

/** Übersetzungsvorschläge aus der Antwort von MyMemory. */
export function vorschlaege(antwort, anzahl = 4) {
  // Ohne Treffer schickt der Dienst statt einer Liste einen leeren Text.
  const treffer = Array.isArray(antwort?.matches) ? antwort.matches : [];
  const texte = [antwort?.responseData?.translatedText,
    ...treffer.filter((m) => m.match >= 0.95).map((m) => m.translation)];
  const gesehen = new Set();
  return texte
    .filter((t) => typeof t === "string")
    .map((t) => t.trim())
    .filter((t) => t && t.length <= 80 && !gesehen.has(vereinfacht(t)) && gesehen.add(vereinfacht(t)))
    .slice(0, anzahl);
}

export const schluessel = (w) => `${w.sprache}|${w.ziel}|${vereinfacht(w.wort)}`;

/** Nur Wörter, die es noch nicht gibt. */
export function nurNeue(woerter, vorhanden) {
  const bekannt = new Set(vorhanden.map(schluessel));
  return woerter.filter((w) => !bekannt.has(schluessel(w)) && bekannt.add(schluessel(w)));
}

/** Liest eine Sicherungsdatei. Wirft einen Fehler, wenn sie nicht passt. */
export function sicherungLesen(text) {
  const daten = JSON.parse(text);
  if (daten?.app !== "vokabeln" || !Array.isArray(daten.woerter)) throw new Error("Keine Vokabel-Sicherung");
  const s = (x, sonst = "") => (typeof x === "string" ? x : sonst);
  const z = (x, sonst) => (Number.isFinite(x) ? x : sonst);
  return daten.woerter.filter((w) => s(w?.wort).trim() && s(w?.uebersetzung).trim()).map((w) => neuesWort({
    wort: w.wort, uebersetzung: w.uebersetzung, notiz: s(w.notiz),
    quelle: s(w.quelle?.titel) ? { art: s(w.quelle.art, "sonstiges"), titel: w.quelle.titel } : null,
    sprache: s(w.sprache, "en"), ziel: s(w.ziel, "de"),
    fach: Math.min(Math.max(Math.trunc(z(w.fach, 0)), 0), HOECHSTES_FACH),
    faellig: z(w.faellig, Date.now()), erstellt: z(w.erstellt, Date.now()),
  }));
}
