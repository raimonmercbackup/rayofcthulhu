import assert from "node:assert/strict";
import { test } from "node:test";
import { characterSchema } from "./validation.ts";

test("keeps new profile fields optional and trims entered text", () => {
  const character = characterSchema.parse({
    name: "Ada",
    playerName: "Player",
    birthPlace: "  Arkham  ",
    personalDescription: "  Investigator  ",
  });

  assert.equal(character.birthPlace, "Arkham");
  assert.equal(character.personalDescription, "Investigator");
  assert.equal(character.residence, "");
  assert.equal(character.gender, "");
  assert.equal(character.arcaneItems, "");
  assert.equal(character.strangeEncounters, "");
});

test("rejects profile text beyond its validation limit", () => {
  assert.throws(() =>
    characterSchema.parse({
      name: "Ada",
      playerName: "Player",
      personalDescription: "x".repeat(2001),
    }),
  );
});
