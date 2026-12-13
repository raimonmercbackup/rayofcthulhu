import assert from "node:assert/strict";
import { test } from "node:test";
import {
  generateCharacterSheet,
  generateCharacterSheetFromRolls,
  classifyD100Check,
  getD100LuckCost,
  getD100LuckUpgradeOutcomes,
  updateCharacterSheet,
  type CharacterAttributeRolls,
} from "./character-sheet.ts";

function queuedRoller(values: number[]) {
  const queue = [...values];
  return (sides: number) => {
    const value = queue.shift();
    assert.notEqual(value, undefined, "unexpected extra die roll");
    assert.ok(value! >= 1 && value! <= sides, `roll ${value} is outside 1..${sides}`);
    return value!;
  };
}

test("generates the workbook example scores and derived values", () => {
  const sheet = generateCharacterSheet(
    23,
    queuedRoller([5, 4, 2, 5, 4, 4, 6, 6, 3, 3, 2, 5, 4, 4, 4, 4, 3, 3, 3, 4, 4, 3, 3, 3, 50]),
  );

  assert.deepEqual(
    Object.fromEntries(
      Object.entries(sheet.attributes).map(([key, attribute]) => [key, attribute.value]),
    ),
    {
      strength: 55,
      constitution: 65,
      size: 90,
      dexterity: 40,
      appearance: 65,
      intelligence: 70,
      power: 45,
      education: 70,
      luck: 45,
    },
  );
  assert.equal(sheet.attributes.strength.half, 27);
  assert.equal(sheet.attributes.strength.fifth, 11);
  assert.deepEqual(sheet.derived.hitPoints, { current: 15, maximum: 15 });
  assert.deepEqual(sheet.derived.magicPoints, { current: 9, maximum: 9 });
  assert.deepEqual(sheet.derived.sanity, { current: 45, maximum: 45 });
  assert.deepEqual(sheet.derived.dodge, { value: 20, half: 10, fifth: 4 });
  assert.deepEqual(sheet.derived.movement, {
    base: 8,
    strengthBonus: -1,
    ageDeduction: 0,
    value: 7,
    maximum: 35,
  });
  assert.deepEqual({ damageBonus: sheet.derived.damageBonus, build: sheet.derived.build }, {
    damageBonus: "+1d4",
    build: 1,
  });
});

test("applies age deductions, movement penalties, and teen Luck rolls", () => {
  const teen = generateCharacterSheet(18, () => 3);
  assert.equal(teen.attributes.strength.value, teen.attributes.strength.baseValue - 5);
  assert.equal(teen.attributes.education.value, teen.attributes.education.baseValue - 5);
  assert.equal(teen.attributes.luck.rolls.length, 2);

  const older = generateCharacterSheet(55, (sides) => (sides === 100 ? 1 : 3));
  assert.equal(older.ageAdjustments.physicalDeduction, 10);
  assert.equal(older.attributes.strength.value, older.attributes.strength.baseValue - 10);
  assert.equal(older.attributes.appearance.value, older.attributes.appearance.baseValue - 10);
  assert.equal(older.derived.movement.ageDeduction, 2);
  assert.equal(older.ageAdjustments.educationChecks.length, 3);
});

test("builds a sheet from manually supplied characteristic rolls", () => {
  const rolls: CharacterAttributeRolls = {
    strength: [{ dice: [2, 3, 4], modifier: 0, total: 9 }],
    constitution: [{ dice: [2, 3, 4], modifier: 0, total: 9 }],
    size: [{ dice: [1, 2], modifier: 6, total: 9 }],
    dexterity: [{ dice: [2, 3, 4], modifier: 0, total: 9 }],
    appearance: [{ dice: [2, 3, 4], modifier: 0, total: 9 }],
    intelligence: [{ dice: [1, 2], modifier: 6, total: 9 }],
    power: [{ dice: [2, 3, 4], modifier: 0, total: 9 }],
    education: [{ dice: [1, 2], modifier: 6, total: 9 }],
    luck: [
      { dice: [1, 1, 1], modifier: 0, total: 3 },
      { dice: [4, 5, 6], modifier: 0, total: 15 },
    ],
  };
  const sheet = generateCharacterSheetFromRolls(18, rolls);

  assert.equal(sheet.attributes.strength.value, 40);
  assert.equal(sheet.attributes.size.value, 45);
  assert.equal(sheet.attributes.education.value, 40);
  assert.equal(sheet.attributes.luck.selectedRoll, 1);
  assert.equal(sheet.attributes.luck.value, 75);
  assert.deepEqual(sheet.attributes.strength.rolls, rolls.strength);
});

test("rejects manual characteristic rolls with invalid dice or modifiers", () => {
  const rolls: CharacterAttributeRolls = {
    strength: [{ dice: [1, 2, 7], modifier: 0, total: 10 }],
    constitution: [{ dice: [1, 2, 3], modifier: 0, total: 6 }],
    size: [{ dice: [1, 2], modifier: 6, total: 9 }],
    dexterity: [{ dice: [1, 2, 3], modifier: 0, total: 6 }],
    appearance: [{ dice: [1, 2, 3], modifier: 0, total: 6 }],
    intelligence: [{ dice: [1, 2], modifier: 6, total: 9 }],
    power: [{ dice: [1, 2, 3], modifier: 0, total: 6 }],
    education: [{ dice: [1, 2], modifier: 6, total: 9 }],
    luck: [{ dice: [1, 2, 3], modifier: 0, total: 6 }],
  };

  assert.throws(() => generateCharacterSheetFromRolls(23, rolls), RangeError);
});

test("rejects ages outside standard character creation limits", () => {
  assert.throws(() => generateCharacterSheet(14, () => 1), RangeError);
  assert.throws(() => generateCharacterSheet(91, () => 1), RangeError);
});

test("classifies D100 checks by Call of Cthulhu success level", () => {
  assert.equal(classifyD100Check(1, 35), "critical");
  assert.equal(classifyD100Check(7, 35), "extreme");
  assert.equal(classifyD100Check(8, 35), "hard");
  assert.equal(classifyD100Check(18, 35), "normal");
  assert.equal(classifyD100Check(36, 35), "failure");
  assert.equal(classifyD100Check(95, 49), "failure");
  assert.equal(classifyD100Check(96, 49), "fumble");
  assert.equal(classifyD100Check(99, 50), "failure");
  assert.equal(classifyD100Check(100, 50), "fumble");
});

test("limits Luck upgrades to higher non-critical successes and calculates their cost", () => {
  assert.deepEqual(getD100LuckUpgradeOutcomes("failure", 40), ["normal", "hard", "extreme"]);
  assert.deepEqual(getD100LuckUpgradeOutcomes("normal", 40), ["hard", "extreme"]);
  assert.deepEqual(getD100LuckUpgradeOutcomes("hard", 40), ["extreme"]);
  assert.deepEqual(getD100LuckUpgradeOutcomes("extreme", 40), []);
  assert.deepEqual(getD100LuckUpgradeOutcomes("critical", 40), []);
  assert.deepEqual(getD100LuckUpgradeOutcomes("fumble", 40), []);
  assert.deepEqual(getD100LuckUpgradeOutcomes("failure", 0), []);
  assert.deepEqual(getD100LuckUpgradeOutcomes("failure", 4), ["normal", "hard"]);

  assert.equal(getD100LuckCost(55, 40, "normal"), 15);
  assert.equal(getD100LuckCost(55, 40, "hard"), 35);
  assert.equal(getD100LuckCost(55, 40, "extreme"), 47);
});

test("recalculates derived values and keeps current counters within their new maxima", () => {
  const sheet = generateCharacterSheet(23, () => 3);
  const updated = updateCharacterSheet(sheet, {
    attributes: {
      strength: 60,
      constitution: 20,
      size: 40,
      dexterity: 60,
      power: 25,
    },
  });

  assert.equal(updated.derived.hitPoints.maximum, 6);
  assert.equal(updated.derived.hitPoints.current, 6);
  assert.equal(updated.derived.sanity.maximum, 25);
  assert.equal(updated.derived.sanity.current, 25);
  assert.equal(updated.derived.magicPoints.maximum, 5);
  assert.equal(updated.derived.magicPoints.current, 5);
  assert.equal(updated.derived.dodge.value, 30);
  assert.equal(updated.derived.movement.value, 9);
  assert.equal(updated.derived.movement.maximum, 45);

  const currentUpdated = updateCharacterSheet(updated, {
    current: { hitPoints: 4, sanity: 7, magicPoints: 2 },
  });
  assert.equal(currentUpdated.derived.hitPoints.current, 4);
  assert.equal(currentUpdated.derived.sanity.current, 7);
  assert.equal(currentUpdated.derived.magicPoints.current, 2);
  assert.throws(
    () => updateCharacterSheet(updated, { current: { hitPoints: 7 } }),
    RangeError,
  );
});
