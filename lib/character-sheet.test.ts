import assert from "node:assert/strict";
import { test } from "node:test";
import { generateCharacterSheet } from "./character-sheet.ts";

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

test("rejects ages outside standard character creation limits", () => {
  assert.throws(() => generateCharacterSheet(14, () => 1), RangeError);
  assert.throws(() => generateCharacterSheet(91, () => 1), RangeError);
});
