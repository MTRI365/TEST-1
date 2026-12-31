// Lernregeln und Datenformat, ohne Oberfläche. Tests: tests/logik.test.mjs

export const HOECHSTES_FACH = 5;
/** Tage bis zur nächsten Wiederholung, je Fach. Fach 0 = neu, 5 = sitzt. */
export const TAGE_PRO_FACH = [0, 1, 3, 7, 14, 30];
const TAG = 24 * 60 * 60 * 1000;

export function neuesWort(daten, jetzt = Date.now()) {
  return {
    id: crypto.randomUUID(), wort: "", uebersetzung: "", notiz: "",
    // erklaerung (englisch) fehlt, solange noch keine gesucht wurde; "" heißt: es gibt keine.
    quelle: null, // { art: "buch" | "film" | "paket" | "sonstiges", titel: "…" }
    sprache: "en", ziel: "de", fach: 0, faellig: jetzt, erstellt: jetzt, geaendert: jetzt, ...daten,
  };
}

export const istFaellig = (w, jetzt = Date.now()) => w.faellig <= jetzt;

export function nachAntwort(w, richtig, jetzt = Date.now()) {
  // Wer ein Wort vor dem Termin übt, steigt nicht auf. Sonst wäre es nach fünf
  // schnellen Runden "gelernt", obwohl es noch nicht sitzt.
  if (richtig && !istFaellig(w, jetzt)) return w;
  const fach = richtig ? Math.min(w.fach + 1, HOECHSTES_FACH) : 0;
  return geaendert(w, { fach, faellig: jetzt + TAGE_PRO_FACH[fach] * TAG }, jetzt);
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

/** Wortarten, die zur deutschen Übersetzung passen. Im Deutschen verrät die Schreibweise viel. */
function passendeWortart(wort, uebersetzung) {
  if (/^to /i.test(wort)) return "verb";
  const letztes = uebersetzung.split(/[,;/]/)[0].trim().split(" ").at(-1) ?? "";
  if (/^\p{Lu}/u.test(letztes)) return "noun";
  return /(en|ern|eln)$/.test(letztes) ? "verb" : "";
}

/** Erklärungen aus der Antwort des Wörterbuchs, die passendste zuerst. */
export function erklaerungen(antwort, wort, uebersetzung = "", anzahl = 12) {
  const art = passendeWortart(wort, uebersetzung);
  const gesehen = new Set();
  return (Array.isArray(antwort) ? antwort : [])
    .flatMap((eintrag) => eintrag?.meanings ?? [])
    .flatMap((m) => (m?.definitions ?? []).map((d, i) => ({
      text: typeof d?.definition === "string" ? d.definition.trim() : "",
      // Je Wortart steht das Übliche meist vorn, aber die erste Wortart kann eine seltene sein.
      punkte: (art && m.partOfSpeech === art ? 3 : 0) + (d?.example ? 2 : 0) + (m.synonyms?.length ? 1 : 0) - i / 2
        + (/^\((obsolete|archaic|dated|rare)/i.test(d?.definition) ? -5 : 0),
    })))
    .filter((e) => e.text && e.text.length <= 250 && !gesehen.has(e.text) && gesehen.add(e.text))
    .map((e) => ({ ...e, punkte: e.punkte - (verdeckt(e.text, wort) === e.text ? 0 : 3) }))
    .sort((a, b) => b.punkte - a.punkte)
    .slice(0, anzahl).map((e) => e.text);
}

/** Ersetzt das gesuchte Wort im Text durch Striche, damit die Erklärung es nicht verrät. */
export function verdeckt(text, wort) {
  const kern = vereinfacht(wort).replace(/^to /, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return kern ? text.replace(new RegExp(`(?<!\\p{L})${kern}\\p{L}*`, "giu"), "____") : text;
}

export const schluessel = (w) => `${w.sprache}|${w.ziel}|${vereinfacht(w.wort)}`;

/** Nur Wörter, die es noch nicht gibt. */
export function nurNeue(woerter, vorhanden) {
  const bekannt = new Set(vorhanden.map(schluessel));
  return woerter.filter((w) => !bekannt.has(schluessel(w)) && bekannt.add(schluessel(w)));
}

function dateiLesen(text) {
  const daten = JSON.parse(text);
  if (daten?.app !== "vokabeln" || !Array.isArray(daten.woerter)) throw new Error("Keine Vokabel-Datei");
  return daten;
}

function wortLesen(w) {
  const s = (x, sonst = "") => (typeof x === "string" ? x : sonst);
  const z = (x, sonst) => (Number.isFinite(x) ? x : sonst);
  const erstellt = z(w.erstellt, Date.now());
  return {
    wort: w.wort, uebersetzung: w.uebersetzung, notiz: s(w.notiz),
    ...(typeof w.erklaerung === "string" && { erklaerung: w.erklaerung }),
    quelle: s(w.quelle?.titel) ? { art: s(w.quelle.art, "sonstiges"), titel: w.quelle.titel } : null,
    sprache: s(w.sprache, "en"), ziel: s(w.ziel, "de"),
    fach: Math.min(Math.max(Math.trunc(z(w.fach, 0)), 0), HOECHSTES_FACH),
    faellig: z(w.faellig, Date.now()), erstellt, geaendert: z(w.geaendert, erstellt),
  };
}
const brauchbar = (w) => [w?.wort, w?.uebersetzung].every((t) => typeof t === "string" && t.trim());

/** Liest eine Sicherungsdatei. Wirft einen Fehler, wenn sie nicht passt. */
export const sicherungLesen = (text) => dateiLesen(text).woerter.filter(brauchbar)
  // Neue Kennung: So kommt ein gelöschtes Wort beim Einlesen wirklich zurück.
  .map((w) => neuesWort(wortLesen(w)));

/** Liest den geteilten Stand. Wirft einen Fehler, wenn die Datei nicht passt. */
export function abgleichLesen(text) {
  const daten = dateiLesen(text);
  return {
    woerter: daten.woerter.filter((w) => brauchbar(w) && typeof w.id === "string").map((w) => ({ id: w.id, ...wortLesen(w) })),
    geloescht: Object.fromEntries(Object.entries(daten.geloescht ?? {}).filter(([, zeit]) => Number.isFinite(zeit))),
  };
}

// ---------- Abgleich zwischen Geräten ----------

/** Zeitpunkt der letzten Änderung. Wörter aus älteren Versionen haben noch keinen. */
const stand = (w) => w.geaendert ?? w.erstellt;

/** Stempelt eine Änderung. Immer später als die vorige, auch wenn die Uhr eines Geräts nachgeht. */
export const geaendert = (w, felder, jetzt = Date.now()) => ({ ...w, ...felder, geaendert: Math.max(jetzt, stand(w) + 1) });

/**
 * Übernimmt eine Erklärung vom anderen Stand, wenn sie hier noch fehlt. Das Nachschlagen ändert
 * den Zeitstempel nicht, sonst würde es einen neueren Lernstand vom anderen Gerät überschreiben.
 */
function mitErklaerung(w, anderer) {
  if (anderer.erklaerung === undefined || w.erklaerung === anderer.erklaerung) return w;
  if (w.erklaerung !== undefined && (stand(w) !== stand(anderer) || w.erklaerung > anderer.erklaerung)) return w;
  return { ...w, erklaerung: anderer.erklaerung };
}

const neuer = (a, b) => (stand(a) - stand(b) || a.fach - b.fach || (a.id < b.id ? 1 : -1)) > 0 ? a : b;

/**
 * Führt zwei Stände zusammen. Je Wort gilt die jüngste Änderung, Löschungen eingeschlossen.
 * Das Ergebnis hängt nicht von der Reihenfolge ab, damit alle Geräte beim selben Stand landen.
 */
export function zusammenfuehren(a, b) {
  const geloescht = { ...a.geloescht };
  for (const [id, zeit] of Object.entries(b.geloescht ?? {})) geloescht[id] = Math.max(zeit, geloescht[id] ?? 0);

  const nachId = new Map();
  for (const w of [...a.woerter, ...b.woerter]) {
    const anderer = nachId.get(w.id);
    if (!anderer) { nachId.set(w.id, w); continue; }
    const bleibt = neuer(w, anderer);
    nachId.set(w.id, mitErklaerung(bleibt, bleibt === w ? anderer : w));
  }

  // Dasselbe Wort auf zwei Geräten angelegt, z. B. durch dasselbe Paket: nur eines behalten.
  const nachWort = new Map();
  for (const w of nachId.values()) {
    if ((geloescht[w.id] ?? -1) >= stand(w)) continue;
    const anderes = nachWort.get(schluessel(w));
    if (!anderes) { nachWort.set(schluessel(w), w); continue; }
    const bleibt = neuer(w, anderes);
    const weg = bleibt === w ? anderes : w;
    geloescht[weg.id] = Math.max(stand(weg), geloescht[weg.id] ?? 0);
    nachWort.set(schluessel(w), bleibt);
  }
  const woerter = [...nachWort.values()].sort((x, y) => y.erstellt - x.erstellt || (x.id < y.id ? -1 : 1));
  // Feste Reihenfolge, damit gleiche Stände auch als Text gleich sind.
  return { woerter, geloescht: Object.fromEntries(Object.entries(geloescht).sort(([x], [y]) => (x < y ? -1 : 1))) };
}

/** Text der Datei, die zwischen den Geräten geteilt wird. */
export const alsDatei = ({ woerter, geloescht }) => JSON.stringify({
  app: "vokabeln", version: 2,
  woerter: woerter.map((w) => Object.fromEntries(Object.entries(w).sort(([x], [y]) => (x < y ? -1 : 1)))),
  geloescht: geloescht ?? {},
}, null, 1);
