import assert from "node:assert/strict";
import { test } from "node:test";
import { messages } from "./i18n.ts";
import {
  hasInterfaceTranslation,
  translateInterfaceText,
  translatedInterfaceEntries,
} from "./interface-translations.ts";

test("each supported language contains the same nonempty messages", () => {
  const keys = Object.keys(messages.es).sort();
  for (const language of ["ca", "en"] as const) {
    assert.deepEqual(Object.keys(messages[language]).sort(), keys);
    for (const value of Object.values(messages[language])) assert.ok(value.trim());
  }
});

test("every registered interface translation has a value in both supported languages", () => {
  const missing = translatedInterfaceEntries.filter((phrase) => !hasInterfaceTranslation(phrase));
  assert.deepEqual(missing, []);
  assert.equal(translateInterfaceText("Información de la aventura", "ca"), "Informació de l'aventura");
  assert.equal(translateInterfaceText("Información de la aventura", "en"), "Adventure information");
});

test("unknown and user-authored text is preserved", () => {
  const userText = "The abandoned lighthouse was built in 1892.";
  assert.equal(translateInterfaceText(userText, "ca"), userText);
  assert.equal(translateInterfaceText(userText, "en"), userText);
});

test("interpolated interface labels are translated without changing their values", () => {
  assert.equal(translateInterfaceText("Jugador: Ada Lovelace", "en"), "Player: Ada Lovelace");
  assert.equal(translateInterfaceText("Player: Ada Lovelace", "ca"), "Jugador: Ada Lovelace");
  assert.equal(translateInterfaceText("Player: Ada Lovelace", "es"), "Jugador: Ada Lovelace");
  assert.equal(translateInterfaceText("Nombre del capítulo 2", "ca"), "Nom del capítol 2");
  assert.equal(
    translateInterfaceText("Puedes añadir hasta 10 imágenes por campaña.", "en"),
    "You can add up to 10 images per campaign.",
  );
});

test("static translations can switch between languages without losing their source", () => {
  for (const phrase of translatedInterfaceEntries) {
    const catalan = translateInterfaceText(phrase, "ca", "es");
    const english = translateInterfaceText(phrase, "en", "es");
    assert.equal(
      translateInterfaceText(english, "ca", "en"),
      catalan,
      `Could not switch from English to Catalan: ${phrase}`,
    );
    assert.equal(
      translateInterfaceText(catalan, "en", "ca"),
      english,
      `Could not switch from Catalan to English: ${phrase}`,
    );
  }
  assert.equal(translateInterfaceText("Data", "ca", "en"), "Dades");
});
