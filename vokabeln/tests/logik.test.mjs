// Ausführen mit: node --test vokabeln/tests/
import assert from "node:assert/strict";
import { test } from "node:test";
import * as L from "../logik.js";
import { ausPaket, PAKETE } from "../pakete.js";

test("Fach steigt, fällt zurück, und zu frühes Üben hebt es nicht", () => {
  const jetzt = 1_000_000;
  const neu = L.neuesWort({ wort: "key", uebersetzung: "Schlüssel" }, jetzt);
  const eins = L.nachAntwort(neu, true, jetzt);
  assert.equal(eins.fach, 1);
  assert.equal(eins.faellig, jetzt + 86_400_000);
  assert.equal(L.nachAntwort(eins, true, jetzt + 5).fach, 1);
  assert.equal(L.nachAntwort(eins, true, eins.faellig).fach, 2);
  assert.equal(L.nachAntwort(eins, false, jetzt + 5).fach, 0);
});

test("Antworten bewerten", () => {
  const faelle = [
    [" House ", "house", "richtig"], ["Gebäude", "Haus, Gebäude", "richtig"], ["l’ami", "l'ami", "richtig"],
    ["dilute", "to dilute", "richtig"], ["to go", "go", "richtig"],
    ["la fenetre", "la fenêtre", "fast"], ["brekfast", "breakfast", "fast"],
    ["kez", "key", "falsch"], ["", "key", "falsch"], ["to", "key", "falsch"],
  ];
  for (const [e, l, soll] of faelle) assert.equal(L.bewerte(e, l), soll, `${e} / ${l}`);
});

test("Auswahl enthält die Lösung einmal und keine Doppelten", () => {
  const a = L.antworten("Haus", ["haus", "Buch", "Buch", "Regen", "Reise", "Freund"]);
  assert.equal(a.length, 4);
  assert.equal(new Set(a).size, 4);
  assert.ok(a.includes("Haus"));
});

test("Fällige Wörter kommen zuerst", () => {
  const w = [{ faellig: 99, fach: 0 }, { faellig: 1, fach: 4 }, { faellig: 1, fach: 2 }];
  assert.deepEqual(L.rundeAuswaehlen(w, 2, 10).map((x) => x.fach), [2, 4]);
});

test("Wörter und Beispielsatz aus einem Text", () => {
  const text = "The lighthouse stood still. He didn’t see the well-known\nlighthouse! 1984";
  assert.deepEqual(L.woerterAus(text), ["lighthouse", "stood", "still", "see", "well-known"]);
  assert.equal(L.satzMit(text, "well-known"), "He didn't see the well-known lighthouse!");
});

test("Vorschläge ohne Doppelte und ohne schwache Treffer", () => {
  const antwort = { responseData: { translatedText: "Leuchtturm" }, matches: [
    { translation: "leuchtturm", match: 1 }, { translation: "der Leuchtturm", match: 0.97 }, { translation: "Quatsch", match: 0.5 }] };
  assert.deepEqual(L.vorschlaege(antwort), ["Leuchtturm", "der Leuchtturm"]);
  assert.deepEqual(L.vorschlaege({}), []);
  assert.deepEqual(L.vorschlaege({ matches: "" }), []);
});

test("Sicherung: hin und zurück, Fremdes wird abgelehnt", () => {
  const w = L.neuesWort({ wort: "strain", uebersetzung: "der Stamm", quelle: { art: "buch", titel: "Test" }, fach: 3 });
  const [z] = L.sicherungLesen(JSON.stringify({ app: "vokabeln", woerter: [w, { wort: 5 }] }));
  assert.deepEqual({ ...z, id: w.id }, w);
  assert.notEqual(z.id, w.id);
  assert.equal(L.nurNeue([z], [w]).length, 0);
  assert.throws(() => L.sicherungLesen("{}"));
});

test("Pakete sind vollständig und ohne Doppelte", () => {
  for (const p of PAKETE) {
    assert.ok(p.woerter.every((w) => w.wort && w.uebersetzung && w.erklaerung && w.notiz), p.titel);
    for (const w of p.woerter) assert.equal(L.verdeckt(w.erklaerung, w.wort), w.erklaerung, `Erklärung verrät ${w.wort}`);
    assert.equal(new Set(p.woerter.map((w) => w.wort)).size, p.woerter.length, p.titel);
  }
});

const w = (id, felder = {}) => ({ ...L.neuesWort({ id, wort: id, uebersetzung: id, erstellt: 1, geaendert: 1, faellig: 1 }), ...felder });
const beide = (a, b) => {
  const ab = L.zusammenfuehren(a, b);
  assert.equal(L.alsDatei(ab), L.alsDatei(L.zusammenfuehren(b, a)), "Reihenfolge egal");
  assert.equal(L.alsDatei(ab), L.alsDatei(L.zusammenfuehren(ab, a)), "Wiederholen ändert nichts");
  assert.deepEqual(L.abgleichLesen(L.alsDatei(ab)), ab, "Datei hin und zurück");
  return ab;
};

test("Abgleich: Neues von beiden, jüngste Änderung gewinnt", () => {
  const e = beide({ woerter: [w("a"), w("b", { fach: 3, geaendert: 9 })] }, { woerter: [w("b", { fach: 1, geaendert: 5 }), w("c")] });
  assert.deepEqual(e.woerter.map((x) => [x.id, x.fach]), [["a", 0], ["b", 3], ["c", 0]]);
});

test("Abgleich: Löschen bleibt gelöscht, spätere Änderung gewinnt", () => {
  assert.equal(beide({ woerter: [], geloescht: { a: 5 } }, { woerter: [w("a")] }).woerter.length, 0);
  assert.equal(beide({ woerter: [], geloescht: { a: 5 } }, { woerter: [w("a", { geaendert: 6 })] }).woerter.length, 1);
});

test("Abgleich: gleiches Wort auf zwei Geräten bleibt einmal, mit besserem Lernstand", () => {
  const e = beide({ woerter: [w("x", { wort: "key", fach: 2 })] }, { woerter: [w("y", { wort: "Key" })] });
  assert.deepEqual(e.woerter.map((x) => [x.id, x.fach]), [["x", 2]]);
  assert.deepEqual(e.geloescht, { y: 1 });
});

test("Abgleich: Wörter aus der ersten Version ohne Zeitstempel", () => {
  const { geaendert, ...alt } = w("a", { fach: 2 });
  assert.equal(L.zusammenfuehren({ woerter: [alt] }, { woerter: [] }).woerter[0].fach, 2);
  assert.equal(L.nachAntwort(alt, true, 50).geaendert, 50);
});

test("Erklärungen: passende Bedeutung zuerst, Wort wird verdeckt", () => {
  const antwort = [{ word: "stubborn", meanings: [
    { partOfSpeech: "noun", definitions: [{ definition: "Stubbornness." }, { definition: "A disease of citrus trees." }], synonyms: [] },
    { partOfSpeech: "adjective", definitions: [{ definition: "Refusing to change one's opinion.", example: "x" }], synonyms: ["obstinate"] }] }];
  assert.equal(L.erklaerungen(antwort, "stubborn", "stur")[0], "Refusing to change one's opinion.");
  const run = [{ meanings: [{ partOfSpeech: "noun", definitions: [{ definition: "N" }] }, { partOfSpeech: "verb", definitions: [{ definition: "V" }] }] }];
  assert.equal(L.erklaerungen(run, "run", "der Lauf")[0], "N");
  assert.equal(L.erklaerungen(run, "to run", "")[0], "V");
  assert.equal(L.erklaerungen(run, "run", "laufen")[0], "V");
  assert.deepEqual(L.erklaerungen({ title: "No Definitions Found" }, "x"), []);
  assert.equal(L.verdeckt("Runs fast, a runner; prune", "to run"), "____ fast, a ____; prune");
});

test("Abgleich: Erklärung geht nicht verloren und überschreibt keinen Lernstand", () => {
  // Gerät A hat nachgeschlagen, Gerät B inzwischen gelernt, noch mit der alten Version.
  const e = beide({ woerter: [w("a", { erklaerung: "text" })] }, { woerter: [w("a", { fach: 2, geaendert: 9 })] });
  assert.deepEqual([e.woerter[0].fach, e.woerter[0].erklaerung], [2, "text"]);
  assert.equal(beide({ woerter: [w("a", { erklaerung: "" })] }, { woerter: [w("a", { erklaerung: "text" })] }).woerter[0].erklaerung, "text");
  // Bewusst geleert: bleibt leer.
  assert.equal(beide({ woerter: [w("a", { erklaerung: "", geaendert: 9 })] }, { woerter: [w("a", { erklaerung: "text" })] }).woerter[0].erklaerung, "");
});

test("Ältere Paketwörter finden ihre Erklärung im Paket", () => {
  assert.ok(ausPaket({ wort: "yeast", quelle: { art: "paket", titel: "Biotechnologie" } }).erklaerung);
  assert.equal(ausPaket({ wort: "yeast", quelle: { art: "buch", titel: "Biotechnologie" } }), undefined);
});
