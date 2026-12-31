// Gleicht die Wörter über ein privates GitHub-Projekt ab.
import { abgleichLesen, alsDatei } from "./logik.js";

export const ORT = { besitzer: "MTRI365", projekt: "vokabeln-daten", datei: "woerter.json" };
const API = `https://api.github.com/repos/${ORT.besitzer}/${ORT.projekt}`;

/** Fehler mit einer Meldung, die man so anzeigen kann. */
export class Abgleichfehler extends Error {}

async function anfrage(schluessel, pfad, optionen = {}) {
  const antwort = await fetch(API + pfad, {
    ...optionen,
    cache: "no-store", // sonst liefert der Browser bis zu eine Minute lang den alten Stand
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(20000),
    headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${schluessel}`, "X-GitHub-Api-Version": "2022-11-28" },
  });
  if (antwort.status === 401) throw new Abgleichfehler("Der Zugangsschlüssel ist ungültig oder abgelaufen. Trenne das Gerät und leg einen neuen an.");
  // 403 kommt auch bei zu vielen Anfragen, das legt sich von selbst.
  if (antwort.status === 403 && !antwort.headers.has("retry-after") && antwort.headers.get("x-ratelimit-remaining") !== "0") {
    throw new Abgleichfehler("Der Schlüssel hat zu wenig Rechte. Er braucht bei „Contents“ das Recht „Read and write“.");
  }
  return antwort;
}

/** Prüft, ob der Schlüssel passt und das Projekt wirklich privat ist. */
export async function pruefeZugang(schluessel) {
  if (!/^[\x21-\x7e]+$/.test(schluessel)) throw new Abgleichfehler("Das sieht nicht wie ein Zugangsschlüssel aus.");
  const antwort = await anfrage(schluessel, "");
  if (antwort.status === 404) {
    throw new Abgleichfehler(`Der Schlüssel findet das Projekt „${ORT.projekt}“ nicht. Hast du es angelegt und beim Schlüssel ausgewählt?`);
  }
  if (!antwort.ok) throw new Error(`Status ${antwort.status}`);
  if ((await antwort.json()).private !== true) {
    throw new Abgleichfehler(`Das Projekt „${ORT.projekt}“ ist öffentlich. Stell es bei GitHub auf privat.`);
  }
}

const zuBase64 = (text) => {
  let binaer = "";
  for (const b of new TextEncoder().encode(text)) binaer += String.fromCharCode(b);
  return btoa(binaer);
};
const vonBase64 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), (z) => z.charCodeAt(0)));

async function holen(schluessel) {
  const antwort = await anfrage(schluessel, `/contents/${ORT.datei}`);
  if (antwort.status === 404) {
    // Beim ersten Mal fehlt nur die Datei. Fehlt das ganze Projekt, meldet das pruefeZugang.
    await pruefeZugang(schluessel);
    return { text: null };
  }
  if (!antwort.ok) throw new Error(`Status ${antwort.status}`);
  let { sha, content, encoding } = await antwort.json();
  if (encoding !== "base64") { // über 1 MB schickt GitHub den Inhalt nur auf diesem Weg
    const blob = await anfrage(schluessel, `/git/blobs/${sha}`);
    if (!blob.ok) throw new Error(`Status ${blob.status}`);
    ({ content } = await blob.json());
  }
  return { sha, text: vonBase64(content) };
}

/**
 * Holt den fernen Stand, lässt ihn mit `fuehreZusammen` verbinden und lädt das Ergebnis hoch.
 * War ein anderes Gerät schneller, beginnt es von vorn.
 */
export async function gleicheAb(schluessel, fuehreZusammen) {
  for (let versuch = 0; versuch < 4; versuch++) {
    const { sha, text } = await holen(schluessel);
    let fern = { woerter: [], geloescht: {} };
    if (text !== null) {
      // Eine unlesbare Datei nie überschreiben.
      try { fern = abgleichLesen(text); } catch { throw new Abgleichfehler(`Die Datei ${ORT.datei} bei GitHub ist beschädigt.`); }
    }
    const neu = fuehreZusammen(fern);
    if (!neu) return;
    const datei = alsDatei(neu);
    if (datei === text) return;
    const antwort = await anfrage(schluessel, `/contents/${ORT.datei}`, {
      method: "PUT", body: JSON.stringify({ message: "Vokabeln abgleichen", content: zuBase64(datei), sha }),
    });
    if (antwort.ok) return;
    if (antwort.status !== 409 && antwort.status !== 422) throw new Error(`Status ${antwort.status}`);
  }
  throw new Error("Zu viele gleichzeitige Änderungen");
}
