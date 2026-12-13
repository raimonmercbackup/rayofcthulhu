import assert from "node:assert/strict";
import { test } from "node:test";
import {
  characterSchema,
  masterCharacterUpdateSchema,
  playerCharacterUpdateSchema,
} from "./validation.ts";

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

test("allows player text updates but rejects text fields in master updates", () => {
  assert.equal(
    playerCharacterUpdateSchema.safeParse({
      name: "Ada",
      birthPlace: "Arkham",
      attributes: { strength: 55 },
    }).success,
    true,
  );
  assert.equal(
    masterCharacterUpdateSchema.safeParse({
      attributes: { strength: 55 },
    }).success,
    true,
  );
  assert.equal(
    masterCharacterUpdateSchema.safeParse({
      name: "Changed by master",
      attributes: { strength: 55 },
    }).success,
    false,
  );
});
