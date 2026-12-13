export const characterAttributeKeys = [
  "strength",
  "constitution",
  "size",
  "dexterity",
  "appearance",
  "intelligence",
  "power",
  "education",
  "luck",
] as const;

export type CharacterAttributeKey = (typeof characterAttributeKeys)[number];

export const characterAttributeLabels: Record<CharacterAttributeKey, string> = {
  strength: "Fuerza",
  constitution: "Constitución",
  size: "Tamaño",
  dexterity: "Destreza",
  appearance: "Apariencia",
  intelligence: "Inteligencia",
  power: "Poder",
  education: "Educación",
  luck: "Suerte",
};

export interface DiceRoll {
  dice: number[];
  modifier: number;
  total: number;
}

export type D100CheckOutcome = "fumble" | "failure" | "normal" | "hard" | "extreme" | "critical";
export type D100LuckUpgradeOutcome = "normal" | "hard" | "extreme";

const d100OutcomeRanks: Record<D100CheckOutcome, number> = {
  fumble: 0,
  failure: 1,
  normal: 2,
  hard: 3,
  extreme: 4,
  critical: 5,
};

const d100LuckUpgradeOutcomes: D100LuckUpgradeOutcome[] = ["normal", "hard", "extreme"];

function getD100OutcomeThreshold(target: number, outcome: D100LuckUpgradeOutcome): number {
  return outcome === "normal"
    ? target
    : outcome === "hard"
      ? Math.floor(target / 2)
      : Math.floor(target / 5);
}

export function classifyD100Check(roll: number, target: number): D100CheckOutcome {
  if (roll === 1) return "critical";
  if (roll === 100 || (target < 50 && roll >= 96)) return "fumble";
  if (roll <= Math.floor(target / 5)) return "extreme";
  if (roll <= Math.floor(target / 2)) return "hard";
  if (roll <= target) return "normal";
  return "failure";
}

export function getD100LuckUpgradeOutcomes(
  currentOutcome: D100CheckOutcome,
  target: number,
): D100LuckUpgradeOutcome[] {
  if (currentOutcome === "fumble" || currentOutcome === "critical") return [];
  return d100LuckUpgradeOutcomes.filter(
    (outcome) =>
      d100OutcomeRanks[outcome] > d100OutcomeRanks[currentOutcome] &&
      getD100OutcomeThreshold(target, outcome) >= 1,
  );
}

export function getD100LuckCost(
  roll: number,
  target: number,
  outcome: D100LuckUpgradeOutcome,
): number {
  return Math.max(0, roll - getD100OutcomeThreshold(target, outcome));
}

export interface CharacterAttribute {
  rolls: DiceRoll[];
  selectedRoll: number;
  roll: number;
  baseValue: number;
  ageAdjustment: number;
  value: number;
  half: number;
  fifth: number;
}

export interface EducationAgeCheck {
  roll: number;
  increase: number;
}

export interface CharacterSkill {
  name: string;
  specialization: string;
  notes: string;
  baseValue: number;
  occupationPoints: number;
  personalInterestPoints: number;
  value: number;
}

export interface CharacterSkillAllocation {
  name: string;
  specialization: string;
  occupationPoints: number;
  personalInterestPoints: number;
}

export interface CharacterSheet {
  age: number;
  attributes: Record<CharacterAttributeKey, CharacterAttribute>;
  skills: CharacterSkill[];
  ageAdjustments: {
    physicalDeduction: number;
    appliedTo: CharacterAttributeKey | null;
    appearanceDeduction: number;
    educationDeduction: number;
    movementDeduction: number;
    educationChecks: EducationAgeCheck[];
  };
  derived: {
    hitPoints: { current: number; maximum: number };
    sanity: { current: number; maximum: number };
    magicPoints: { current: number; maximum: number };
    luck: { current: number; maximum: number };
    dodge: { value: number; half: number; fifth: number };
    movement: {
      base: number;
      strengthBonus: number;
      ageDeduction: number;
      value: number;
      maximum: number;
    };
    damageBonus: string;
    build: number;
  };
}

export type CharacterCurrentKey = "hitPoints" | "sanity" | "magicPoints" | "luck";
export type CharacterAttributeRolls = Record<CharacterAttributeKey, DiceRoll[]>;

export interface CharacterSheetUpdates {
  attributes?: Partial<Record<CharacterAttributeKey, number>>;
  current?: Partial<Record<CharacterCurrentKey, number>>;
}

type RollDie = (sides: number) => number;

export function secureRollDie(sides: number): number {
  const range = 0x1_0000_0000;
  const limit = range - (range % sides);
  const sample = new Uint32Array(1);

  do {
    crypto.getRandomValues(sample);
  } while (sample[0] >= limit);

  return (sample[0] % sides) + 1;
}

function rollDice(count: number, sides: number, modifier: number, rollDie: RollDie): DiceRoll {
  const dice = Array.from({ length: count }, () => rollDie(sides));
  return {
    dice,
    modifier,
    total: dice.reduce((sum, die) => sum + die, modifier),
  };
}

function attributeFromRolls(
  rolls: DiceRoll[],
  selectedRoll: number,
  ageAdjustment = 0,
): CharacterAttribute {
  const roll = rolls[selectedRoll].total;
  const baseValue = roll * 5;
  const value = Math.max(1, Math.min(99, baseValue + ageAdjustment));

  return {
    rolls,
    selectedRoll,
    roll,
    baseValue,
    ageAdjustment,
    value,
    half: Math.floor(value / 2),
    fifth: Math.floor(value / 5),
  };
}

function getAgeEffects(age: number) {
  if (age < 20) {
    return {
      physicalDeduction: 5,
      appearanceDeduction: 0,
      educationDeduction: 5,
      movementDeduction: 0,
      educationCheckCount: 0,
      rollLuckTwice: true,
    };
  }

  if (age < 40) {
    return {
      physicalDeduction: 0,
      appearanceDeduction: 0,
      educationDeduction: 0,
      movementDeduction: 0,
      educationCheckCount: 1,
      rollLuckTwice: false,
    };
  }

  const decade = Math.floor(age / 10);
  return {
    physicalDeduction:
      age >= 90 ? 100 : age >= 80 ? 80 : age >= 70 ? 40 : age >= 60 ? 20 : age >= 50 ? 10 : 5,
    appearanceDeduction:
      age >= 90 ? 30 : age >= 80 ? 25 : age >= 70 ? 20 : age >= 60 ? 15 : age >= 50 ? 10 : 5,
    educationDeduction: 0,
    movementDeduction: Math.min(decade - 3, 5),
    educationCheckCount: age < 50 ? 2 : age < 60 ? 3 : 4,
    rollLuckTwice: false,
  };
}

function getDamageBonus(strengthAndSize: number): { damageBonus: string; build: number } {
  if (strengthAndSize <= 64) return { damageBonus: "-2", build: -2 };
  if (strengthAndSize <= 84) return { damageBonus: "-1", build: -1 };
  if (strengthAndSize <= 124) return { damageBonus: "0", build: 0 };
  if (strengthAndSize <= 164) return { damageBonus: "+1d4", build: 1 };
  if (strengthAndSize <= 204) return { damageBonus: "+1d6", build: 2 };

  const diceCount = Math.ceil((strengthAndSize - 124) / 80);
  return { damageBonus: `+${diceCount}d6`, build: diceCount + 1 };
}

function calculateDerivedValues(
  attributes: Record<CharacterAttributeKey, CharacterAttribute>,
  movementAgeDeduction: number,
  movementBase: number,
): CharacterSheet["derived"] {
  const { strength, constitution, size, dexterity, power, luck } = attributes;
  const hitPoints = Math.max(1, Math.floor((constitution.value + size.value) / 10));
  const magicPoints = Math.floor(power.value / 5);
  const strengthBonus = Math.sign(strength.value - constitution.value);
  const movement = Math.max(1, movementBase + strengthBonus - movementAgeDeduction);

  return {
    hitPoints: { current: hitPoints, maximum: hitPoints },
    sanity: { current: power.value, maximum: power.value },
    magicPoints: { current: magicPoints, maximum: magicPoints },
    luck: { current: luck.value, maximum: luck.value },
    dodge: {
      value: Math.floor(dexterity.value / 2),
      half: Math.floor(dexterity.value / 4),
      fifth: Math.floor(dexterity.value / 10),
    },
    movement: {
      base: movementBase,
      strengthBonus,
      ageDeduction: movementAgeDeduction,
      value: movement,
      maximum: movement * 5,
    },
    ...getDamageBonus(strength.value + size.value),
  };
}

function getUpdatedCurrentValue(
  stat: CharacterCurrentKey,
  previous: number,
  maximum: number,
  requested: number | undefined,
): number {
  if (requested === undefined) return Math.min(previous, maximum);
  if (!Number.isInteger(requested) || requested < 0 || requested > maximum) {
    throw new RangeError(`${stat} debe estar entre 0 y ${maximum}.`);
  }
  return requested;
}

export function updateCharacterSheet(
  sheet: CharacterSheet,
  updates: CharacterSheetUpdates,
): CharacterSheet {
  const attributes = { ...sheet.attributes };

  for (const key of characterAttributeKeys) {
    const value = updates.attributes?.[key];
    if (value === undefined) continue;
    if (!Number.isInteger(value) || value < 1 || value > 99) {
      throw new RangeError(`${key} debe estar entre 1 y 99.`);
    }

    attributes[key] = {
      ...attributes[key],
      value,
      half: Math.floor(value / 2),
      fifth: Math.floor(value / 5),
    };
  }

  const calculated = calculateDerivedValues(
    attributes,
    sheet.ageAdjustments.movementDeduction,
    sheet.derived.movement.base,
  );
  const currentUpdates = updates.current ?? {};

  return {
    ...sheet,
    attributes,
    derived: {
      ...calculated,
      hitPoints: {
        ...calculated.hitPoints,
        current: getUpdatedCurrentValue(
          "hitPoints",
          sheet.derived.hitPoints.current,
          calculated.hitPoints.maximum,
          currentUpdates.hitPoints,
        ),
      },
      sanity: {
        ...calculated.sanity,
        current: getUpdatedCurrentValue(
          "sanity",
          sheet.derived.sanity.current,
          calculated.sanity.maximum,
          currentUpdates.sanity,
        ),
      },
      magicPoints: {
        ...calculated.magicPoints,
        current: getUpdatedCurrentValue(
          "magicPoints",
          sheet.derived.magicPoints.current,
          calculated.magicPoints.maximum,
          currentUpdates.magicPoints,
        ),
      },
      luck: {
        ...calculated.luck,
        current: getUpdatedCurrentValue(
          "luck",
          sheet.derived.luck.current,
          calculated.luck.maximum,
          currentUpdates.luck,
        ),
      },
    },
  };
}

const attributeRollRules: Record<CharacterAttributeKey, { count: number; modifier: number }> = {
  strength: { count: 3, modifier: 0 },
  constitution: { count: 3, modifier: 0 },
  size: { count: 2, modifier: 6 },
  dexterity: { count: 3, modifier: 0 },
  appearance: { count: 3, modifier: 0 },
  intelligence: { count: 2, modifier: 6 },
  power: { count: 3, modifier: 0 },
  education: { count: 2, modifier: 6 },
  luck: { count: 3, modifier: 0 },
};

function validateAttributeRolls(age: number, rolls: CharacterAttributeRolls) {
  const effects = getAgeEffects(age);

  for (const key of characterAttributeKeys) {
    const attributeRolls = rolls[key];
    const rule = attributeRollRules[key];
    const expectedRolls = key === "luck" && effects.rollLuckTwice ? 2 : 1;
    if (!Array.isArray(attributeRolls) || attributeRolls.length !== expectedRolls) {
      throw new RangeError(`${characterAttributeLabels[key]} requiere ${expectedRolls} tirada(s).`);
    }

    for (const roll of attributeRolls) {
      if (
        roll.dice.length !== rule.count ||
        roll.dice.some((value) => !Number.isInteger(value) || value < 1 || value > 6) ||
        roll.modifier !== rule.modifier ||
        roll.total !== roll.dice.reduce((sum, value) => sum + value, roll.modifier)
      ) {
        throw new RangeError(`La tirada de ${characterAttributeLabels[key]} no es válida.`);
      }
    }
  }
}

export function getStartingAttributeValues(
  age: number,
  rolls: CharacterAttributeRolls,
): Record<CharacterAttributeKey, number> {
  validateAge(age);
  validateAttributeRolls(age, rolls);
  const effects = getAgeEffects(age);
  const luckRollIndex = effects.rollLuckTwice && rolls.luck[1].total > rolls.luck[0].total ? 1 : 0;
  const values: Record<CharacterAttributeKey, number> = {
    strength: rolls.strength[0].total * 5 - effects.physicalDeduction,
    constitution: rolls.constitution[0].total * 5,
    size: rolls.size[0].total * 5,
    dexterity: rolls.dexterity[0].total * 5,
    appearance: rolls.appearance[0].total * 5 - effects.appearanceDeduction,
    intelligence: rolls.intelligence[0].total * 5,
    power: rolls.power[0].total * 5,
    education: rolls.education[0].total * 5 - effects.educationDeduction,
    luck: rolls.luck[luckRollIndex].total * 5,
  };

  for (const key of characterAttributeKeys) {
    values[key] = Math.max(1, Math.min(99, values[key]));
  }
  return values;
}

function createCharacterSheet(
  age: number,
  rolls: CharacterAttributeRolls,
  rollDie: RollDie,
): CharacterSheet {
  const effects = getAgeEffects(age);
  const luckRollIndex = effects.rollLuckTwice && rolls.luck[1].total > rolls.luck[0].total ? 1 : 0;
  const attributes: Record<CharacterAttributeKey, CharacterAttribute> = {
    strength: attributeFromRolls(rolls.strength, 0, -effects.physicalDeduction),
    constitution: attributeFromRolls(rolls.constitution, 0),
    size: attributeFromRolls(rolls.size, 0),
    dexterity: attributeFromRolls(rolls.dexterity, 0),
    appearance: attributeFromRolls(rolls.appearance, 0, -effects.appearanceDeduction),
    intelligence: attributeFromRolls(rolls.intelligence, 0),
    power: attributeFromRolls(rolls.power, 0),
    education: attributeFromRolls(rolls.education, 0, -effects.educationDeduction),
    luck: attributeFromRolls(rolls.luck, luckRollIndex),
  };

  const educationChecks: EducationAgeCheck[] = [];
  for (let index = 0; index < effects.educationCheckCount; index += 1) {
    const checkRoll = rollDie(100);
    const increase =
      checkRoll > attributes.education.value
        ? Math.min(rollDie(10), 99 - attributes.education.value)
        : 0;
    educationChecks.push({ roll: checkRoll, increase });
    if (increase > 0) {
      const currentEducation = attributes.education;
      attributes.education = attributeFromRolls(
        currentEducation.rolls,
        currentEducation.selectedRoll,
        currentEducation.ageAdjustment + increase,
      );
    }
  }

  return {
    age,
    attributes,
    skills: [],
    ageAdjustments: {
      physicalDeduction: effects.physicalDeduction,
      appliedTo: effects.physicalDeduction > 0 ? "strength" : null,
      appearanceDeduction: effects.appearanceDeduction,
      educationDeduction: effects.educationDeduction,
      movementDeduction: effects.movementDeduction,
      educationChecks,
    },
    derived: calculateDerivedValues(attributes, effects.movementDeduction, 8),
  };
}

function validateAge(age: number) {
  if (!Number.isInteger(age) || age < 15 || age > 90) {
    throw new RangeError("La edad debe estar entre 15 y 90 años.");
  }
}

export function generateCharacterSheetFromRolls(
  age: number,
  rolls: CharacterAttributeRolls,
  rollDie: RollDie = secureRollDie,
): CharacterSheet {
  validateAge(age);
  validateAttributeRolls(age, rolls);
  return createCharacterSheet(age, rolls, rollDie);
}

export function generateCharacterSheet(age: number, rollDie: RollDie = secureRollDie): CharacterSheet {
  validateAge(age);
  const effects = getAgeEffects(age);
  const rolls = {
    strength: [rollDice(3, 6, 0, rollDie)],
    constitution: [rollDice(3, 6, 0, rollDie)],
    size: [rollDice(2, 6, 6, rollDie)],
    dexterity: [rollDice(3, 6, 0, rollDie)],
    appearance: [rollDice(3, 6, 0, rollDie)],
    intelligence: [rollDice(2, 6, 6, rollDie)],
    power: [rollDice(3, 6, 0, rollDie)],
    education: [rollDice(2, 6, 6, rollDie)],
    luck: effects.rollLuckTwice
      ? [rollDice(3, 6, 0, rollDie), rollDice(3, 6, 0, rollDie)]
      : [rollDice(3, 6, 0, rollDie)],
  };
  return createCharacterSheet(age, rolls, rollDie);
}
