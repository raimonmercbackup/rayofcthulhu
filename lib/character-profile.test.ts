import assert from "node:assert/strict";
import { test } from "node:test";
import {
  characterSchema,
  masterCharacterUpdateSchema,
  playerCharacterUpdateSchema,
} from "./validation.ts";

function validCharacterRolls(age = 23) {
  const normalRoll = { dice: [1, 2, 3], modifier: 0, total: 6 };
  const modifiedRoll = { dice: [1, 2], modifier: 6, total: 9 };

  return {
    strength: [normalRoll],
    constitution: [normalRoll],
    size: [modifiedRoll],
    dexterity: [normalRoll],
    appearance: [normalRoll],
    intelligence: [modifiedRoll],
    power: [normalRoll],
    education: [modifiedRoll],
    luck: age < 20 ? [normalRoll, normalRoll] : [normalRoll],
  };
}

test("keeps new profile fields optional and trims entered text", () => {
  const character = characterSchema.parse({
    name: "Ada",
    playerName: "Player",
    occupationId: "occupation-0",
    birthPlace: "  Arkham  ",
    personalDescription: "  Investigator  ",
    rolls: validCharacterRolls(),
  });

  assert.equal(character.birthPlace, "Arkham");
  assert.equal(character.occupationId, "occupation-0");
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
      occupationId: "occupation-0",
      personalDescription: "x".repeat(2001),
      rolls: validCharacterRolls(),
    }),
  );
});

test("validates manual characteristic dice and the teen Luck reroll count", () => {
  const input = {
    name: "Ada",
    playerName: "Player",
    occupationId: "occupation-0",
    age: 18,
    rolls: validCharacterRolls(18),
  };
  assert.equal(characterSchema.safeParse(input).success, true);
  assert.equal(
    characterSchema.safeParse({
      ...input,
      rolls: { ...input.rolls, luck: [input.rolls.luck[0]] },
    }).success,
    false,
  );
  assert.equal(
    characterSchema.safeParse({
      ...input,
      rolls: {
        ...input.rolls,
        strength: [{ dice: [1, 2], modifier: 0, total: 3 }],
      },
    }).success,
    false,
  );
});

test("requires an occupation identifier and validates skill allocation shapes", () => {
  const input = {
    name: "Ada",
    playerName: "Player",
    occupationId: "occupation-0",
    rolls: validCharacterRolls(),
    skills: [
      {
        name: "Credit Rating",
        specialization: "",
        occupationPoints: 30,
        personalInterestPoints: 0,
      },
      {
        name: "Law",
        specialization: "",
        occupationPoints: 50,
        personalInterestPoints: 0,
      },
      {
        name: "Psychology",
        specialization: "",
        occupationPoints: 0,
        personalInterestPoints: 80,
      },
    ],
  };
  assert.equal(characterSchema.safeParse(input).success, true);
  assert.equal(
    characterSchema.safeParse({
      ...input,
      occupationId: "",
    }).success,
    false,
  );
  assert.equal(
    characterSchema.safeParse({
      ...input,
      skills: [
        {
          name: "Law",
          specialization: "",
          occupationPoints: -1,
          personalInterestPoints: 0,
        },
      ],
    }).success,
    false,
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
