import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildCharacterSkills,
  getCharacterSkillBudgets,
  getOccupation,
  getOccupationSkillOptions,
  validateCharacterSkillAllocations,
} from "./character-skills.ts";
import { occupations } from "./occupations.ts";
import type { CharacterAttributeKey } from "./character-sheet.ts";

const attributes: Record<CharacterAttributeKey, number> = {
  strength: 55,
  constitution: 65,
  size: 90,
  dexterity: 40,
  appearance: 65,
  intelligence: 70,
  power: 45,
  education: 70,
  luck: 45,
};

test("loads all workbook occupations and evaluates their skill-point formulas", () => {
  assert.equal(occupations.length, 124);
  assert.deepEqual(getCharacterSkillBudgets("Abogado", attributes), {
    occupation: 280,
    personalInterest: 140,
  });
  assert.deepEqual(getCharacterSkillBudgets("Anarquista [España]", attributes), {
    occupation: 250,
    personalInterest: 140,
  });

  for (const occupation of occupations) {
    assert.ok(getOccupationSkillOptions(occupation).length > 0, occupation.name);
    assert.ok(getCharacterSkillBudgets(occupation.name, attributes).occupation > 0);
  }
});

test("builds only improved skills from occupation and personal-interest allocations", () => {
  const skills = buildCharacterSkills(
    "Abogado",
    [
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
        personalInterestPoints: 12,
      },
    ],
    attributes,
  );

  assert.deepEqual(
    skills.map(({ name, baseValue, occupationPoints, personalInterestPoints, value }) => ({
      name,
      baseValue,
      occupationPoints,
      personalInterestPoints,
      value,
    })),
    [
      {
        name: "Credit Rating",
        baseValue: 0,
        occupationPoints: 30,
        personalInterestPoints: 0,
        value: 30,
      },
      {
        name: "Law",
        baseValue: 5,
        occupationPoints: 50,
        personalInterestPoints: 0,
        value: 55,
      },
      {
        name: "Psychology",
        baseValue: 10,
        occupationPoints: 0,
        personalInterestPoints: 12,
        value: 22,
      },
    ],
  );
  assert.deepEqual(buildCharacterSkills("Farmacéutico", [], attributes), []);
});

test("rejects skills outside the occupation, exceeded pools, and invalid credit ratings", () => {
  assert.match(
    validateCharacterSkillAllocations(
      "Farmacéutico",
      [
        {
          name: "Spot Hidden",
          specialization: "",
          occupationPoints: 10,
          personalInterestPoints: 0,
        },
      ],
      attributes,
    ) ?? "",
    /no está disponible/,
  );
  assert.match(
    validateCharacterSkillAllocations(
      "Abogado",
      [
        {
          name: "Accounting",
          specialization: "",
          occupationPoints: 94,
          personalInterestPoints: 0,
        },
        {
          name: "Library Use",
          specialization: "",
          occupationPoints: 79,
          personalInterestPoints: 0,
        },
        {
          name: "Law",
          specialization: "",
          occupationPoints: 94,
          personalInterestPoints: 0,
        },
        {
          name: "Credit Rating",
          specialization: "",
          occupationPoints: 30,
          personalInterestPoints: 0,
        },
      ],
      attributes,
    ) ?? "",
    /superan el máximo/,
  );
  assert.match(
    validateCharacterSkillAllocations("Abogado", [], attributes) ?? "",
    /Añade Crédito Rating/,
  );
  assert.equal(getOccupation("Ocupación inexistente"), undefined);
});

test("allows the occultist's Cthulhu Mythos exception only up to ten percent", () => {
  const occupation = getOccupation("Ocultista [Lovecraftiano]");
  assert.ok(occupation);
  assert.ok(getOccupationSkillOptions(occupation).includes("Cthulhu Mythos"));

  const allocation = {
    name: "Cthulhu Mythos",
    specialization: "",
    occupationPoints: 10,
    personalInterestPoints: 0,
  };
  assert.equal(
    validateCharacterSkillAllocations(
      occupation.name,
      [
        allocation,
        {
          name: "Credit Rating",
          specialization: "",
          occupationPoints: 9,
          personalInterestPoints: 0,
        },
      ],
      attributes,
    ),
    null,
  );
  assert.match(
    validateCharacterSkillAllocations(
      occupation.name,
      [
        { ...allocation, occupationPoints: 11 },
        {
          name: "Credit Rating",
          specialization: "",
          occupationPoints: 9,
          personalInterestPoints: 0,
        },
      ],
      attributes,
    ) ?? "",
    /10%/,
  );
});

test("resolves selectable skill references separately from skill-group categories", () => {
  const occupation = {
    ...occupations[0],
    skillOptions: ["skill:Fighting", "Language"],
  };
  const options = getOccupationSkillOptions(occupation);

  assert.ok(options.includes("Fighting"));
  assert.ok(options.includes("Language (Latin)"));
  assert.ok(options.includes("Language (Own)"));
  assert.ok(!options.includes("Brawl"));
});
