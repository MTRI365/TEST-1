// Ausführen mit: node --test vokabeln/tests/
import assert from "node:assert/strict";
import { test } from "node:test";
import * as L from "../logik.js";
import { PAKETE } from "../pakete.js";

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
  assert.equal(L.nurNeue([z], [w]).length, 0);
  assert.throws(() => L.sicherungLesen("{}"));
});

test("Pakete sind vollständig und ohne Doppelte", () => {
  for (const p of PAKETE) {
    assert.ok(p.woerter.every((w) => w.wort && w.uebersetzung), p.titel);
    assert.equal(new Set(p.woerter.map((w) => w.wort)).size, p.woerter.length, p.titel);
  }
});
