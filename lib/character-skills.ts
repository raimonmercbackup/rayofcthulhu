import {
  type CharacterAttributeKey,
  type CharacterSkill,
  type CharacterSkillAllocation,
} from "./character-sheet.ts";
import {
  localizeOccupationFormula,
  localizeOccupationName,
} from "./spanish-localization.ts";
import { occupations, type OccupationDefinition } from "./occupations.ts";

export type SkillGroup =
  | "arts"
  | "fighting"
  | "firearms"
  | "language"
  | "lore"
  | "pilot"
  | "science"
  | "survival";

export interface CharacterSkillDefinition {
  name: string;
  baseValue: number;
  groups: readonly string[];
  notes?: string;
  requiresSpecialization?: boolean;
}

const skillRows: readonly CharacterSkillDefinition[] = [
  { name: "Acting", baseValue: 5, groups: ["arts"] },
  { name: "Animal Handling", baseValue: 5, groups: [] },
  { name: "Anthropology", baseValue: 1, groups: [] },
  { name: "Appraise", baseValue: 5, groups: [] },
  { name: "Archaeology", baseValue: 1, groups: [] },
  { name: "Artillery", baseValue: 1, groups: [] },
  { name: "Astronomy", baseValue: 1, groups: ["science"] },
  { name: "Axe", baseValue: 15, groups: ["fighting"] },
  { name: "Barber", baseValue: 5, groups: ["arts"] },
  { name: "Biology", baseValue: 1, groups: ["science"] },
  { name: "Botany", baseValue: 1, groups: ["science"] },
  { name: "Bow", baseValue: 15, groups: ["firearms"] },
  { name: "Brawl", baseValue: 25, groups: ["fighting"] },
  { name: "Carpenter", baseValue: 5, groups: ["arts"] },
  { name: "Chainsaw", baseValue: 10, groups: ["fighting"] },
  { name: "Charm", baseValue: 15, groups: [] },
  { name: "Chemistry", baseValue: 1, groups: ["science"] },
  { name: "Climb", baseValue: 20, groups: [] },
  { name: "Cobbler", baseValue: 5, groups: ["arts"] },
  { name: "Computer Use", baseValue: 5, groups: [] },
  { name: "Cook", baseValue: 5, groups: ["arts"] },
  { name: "Credit Rating", baseValue: 0, groups: [] },
  { name: "Cryptography", baseValue: 1, groups: ["science"] },
  { name: "Cthulhu Mythos", baseValue: 0, groups: [] },
  { name: "Dancer", baseValue: 5, groups: ["arts"] },
  { name: "Dancing", baseValue: 5, groups: ["arts"] },
  { name: "Demolitions", baseValue: 1, groups: [] },
  { name: "Disguise", baseValue: 5, groups: [] },
  { name: "Diving", baseValue: 1, groups: [] },
  { name: "Dodge", baseValue: 30, groups: [] },
  { name: "Dream Lore", baseValue: 1, groups: ["lore"] },
  { name: "Drive Auto", baseValue: 20, groups: [] },
  { name: "Electrical Repair", baseValue: 10, groups: [] },
  { name: "Electronics", baseValue: 1, groups: [] },
  { name: "Engineering", baseValue: 1, groups: ["science"] },
  { name: "Farming", baseValue: 5, groups: ["arts"] },
  { name: "Fast Talk", baseValue: 5, groups: [] },
  { name: "Fine Art", baseValue: 5, groups: ["arts"] },
  { name: "First Aid", baseValue: 30, groups: [] },
  { name: "Flail", baseValue: 10, groups: ["fighting"] },
  { name: "Flamethrower", baseValue: 10, groups: ["firearms"] },
  { name: "Forensics", baseValue: 5, groups: ["science"] },
  { name: "Forgery", baseValue: 1, groups: ["arts"] },
  { name: "Garrote", baseValue: 15, groups: ["fighting"] },
  { name: "Geology", baseValue: 1, groups: ["science"] },
  { name: "Handgun", baseValue: 20, groups: ["firearms"] },
  { name: "Heavy Weapons", baseValue: 10, groups: ["firearms"] },
  { name: "History", baseValue: 5, groups: [] },
  { name: "Hypnosis", baseValue: 1, groups: [] },
  { name: "Instrument", baseValue: 5, groups: ["arts"] },
  { name: "Intimidate", baseValue: 15, groups: [] },
  { name: "Jump", baseValue: 20, groups: [] },
  { name: "Language (Latin)", baseValue: 1, groups: ["language"] },
  {
    name: "Language (Other)",
    baseValue: 1,
    groups: ["language"],
    requiresSpecialization: true,
  },
  { name: "Language (Own)", baseValue: 50, groups: ["language"] },
  { name: "Law", baseValue: 5, groups: [] },
  { name: "Library Use", baseValue: 20, groups: [] },
  { name: "Listen", baseValue: 20, groups: [] },
  { name: "Literature", baseValue: 5, groups: ["arts"] },
  { name: "Locksmith", baseValue: 1, groups: [] },
  { name: "Machine Gun", baseValue: 10, groups: ["firearms"] },
  { name: "Mathematics", baseValue: 1, groups: ["science"] },
  { name: "Mechanical Repair", baseValue: 10, groups: [] },
  { name: "Medicine", baseValue: 1, groups: [] },
  { name: "Meteorology", baseValue: 1, groups: ["science"] },
  { name: "Morris Dancer", baseValue: 5, groups: ["arts"] },
  { name: "Natural World", baseValue: 10, groups: [] },
  { name: "Navigate", baseValue: 10, groups: [] },
  {
    name: "Necronomican (Histor of) Lore",
    baseValue: 1,
    groups: ["lore"],
  },
  { name: "Occult", baseValue: 5, groups: [] },
  { name: "Opera Singer", baseValue: 5, groups: ["arts"] },
  { name: "Operate Heavy Machinery", baseValue: 1, groups: [] },
  { name: "Painter & Decorator", baseValue: 5, groups: ["arts"] },
  { name: "Persuade", baseValue: 10, groups: [] },
  { name: "Pharmacy", baseValue: 1, groups: ["science"] },
  { name: "Photographer", baseValue: 5, groups: ["arts"] },
  { name: "Photography", baseValue: 5, groups: [] },
  { name: "Physics", baseValue: 1, groups: ["science"] },
  { name: "Pilot (Aircraft)", baseValue: 1, groups: ["pilot"] },
  { name: "Pilot (Boat)", baseValue: 1, groups: ["pilot"] },
  { name: "Potter", baseValue: 5, groups: ["arts"] },
  { name: "Psychoanalysis", baseValue: 1, groups: [] },
  { name: "Psychology", baseValue: 10, groups: [] },
  { name: "Read Lips", baseValue: 1, groups: [] },
  { name: "Ride", baseValue: 5, groups: [] },
  { name: "Rifle/Shotgun", baseValue: 25, groups: ["firearms"] },
  {
    name: "Science",
    baseValue: 1,
    groups: ["science"],
    requiresSpecialization: true,
  },
  { name: "Sculptor", baseValue: 5, groups: ["arts"] },
  { name: "Sleight of Hand", baseValue: 10, groups: [] },
  { name: "Spear", baseValue: 20, groups: ["fighting"] },
  { name: "Spot Hidden", baseValue: 25, groups: [] },
  { name: "Stealth", baseValue: 20, groups: [] },
  { name: "Submachine Gun", baseValue: 15, groups: ["firearms"] },
  { name: "Survival (Alpine)", baseValue: 10, groups: ["survival"] },
  { name: "Survival (Arctic)", baseValue: 10, groups: ["survival"] },
  { name: "Survival (Desert)", baseValue: 10, groups: ["survival"] },
  { name: "Survival (Jungle)", baseValue: 10, groups: ["survival"] },
  { name: "Survival (Sea)", baseValue: 10, groups: ["survival"] },
  { name: "Swim", baseValue: 20, groups: [] },
  { name: "Sword", baseValue: 20, groups: ["fighting"] },
  { name: "Technical Drawing", baseValue: 5, groups: ["arts"] },
  { name: "Throw", baseValue: 20, groups: [] },
  { name: "Track", baseValue: 10, groups: [] },
  { name: "UFO Lore", baseValue: 1, groups: ["lore"] },
  { name: "Vampire Lore", baseValue: 1, groups: ["lore"] },
  { name: "Werewolf Lore", baseValue: 1, groups: ["lore"] },
  { name: "Whip", baseValue: 5, groups: ["fighting"] },
  { name: "Woodwork", baseValue: 5, groups: ["arts"] },
  { name: "Writer", baseValue: 5, groups: ["arts"] },
  { name: "Yaddithian Lore", baseValue: 1, groups: ["lore"] },
  { name: "Zoology", baseValue: 1, groups: ["science"] },
  { name: "Accounting", baseValue: 5, groups: [] },
  {
    name: "Art/Craft",
    baseValue: 5,
    groups: ["arts"],
    requiresSpecialization: true,
  },
  {
    name: "Fighting",
    baseValue: 0,
    groups: ["fighting"],
    requiresSpecialization: true,
  },
  {
    name: "Firearms",
    baseValue: 0,
    groups: ["firearms"],
    requiresSpecialization: true,
  },
  {
    name: "Survival",
    baseValue: 10,
    groups: ["survival"],
    requiresSpecialization: true,
  },
  { name: "Typing", baseValue: 5, groups: [] },
  { name: "Short Hand", baseValue: 1, groups: [] },
];

const skillNotes: Record<string, string> = {
  "Animal Handling": "Uncommon",
  Artillery: "Uncommon",
  "Computer Use": "Modern",
  Demolitions: "Uncommon",
  "Dream Lore": "Uncommon",
  Electronics: "Modern",
  Hypnosis: "Uncommon",
  "Language (Other)": "Specializations",
  "Necronomican (Histor of) Lore": "Uncommon",
  "Read Lips": "Uncommon",
  "UFO Lore": "Uncommon",
  "Vampire Lore": "Uncommon",
  "Werewolf Lore": "Uncommon",
  "Yaddithian Lore": "Uncommon",
  Science: "Specializations",
};

export const characterSkillDefinitions = skillRows.map((skill) => ({
  ...skill,
  notes: skillNotes[skill.name] ?? "",
}));

const interpersonalSkills = ["Charm", "Fast Talk", "Intimidate", "Persuade"];

const groupAliases: Record<string, SkillGroup> = {
  "art/craft": "arts",
  art: "arts",
  "arts and crafts": "arts",
  fighting: "fighting",
  firearms: "firearms",
  language: "language",
  lore: "lore",
  pilot: "pilot",
  science: "science",
  survival: "survival",
};

const skillAliases: Record<string, string> = {
  "elecronic": "Electronics",
  "electronic": "Electronics",
  "engeneering": "Engineering",
  "natual world": "Natural World",
};

function isAnySkillPlaceholder(option: string) {
  return (
    /\bany other skill\b/i.test(option) ||
    /\bany field of study\b/i.test(option) ||
    /\badditional as\b/i.test(option) ||
    /\bspecialt(?:y|ies)\b/i.test(option)
  );
}

export function getOccupation(
  name: string,
  availableOccupations: readonly OccupationDefinition[] = occupations,
): OccupationDefinition | undefined {
  return (
    availableOccupations.find((occupation) => occupation.id === name) ??
    availableOccupations.find((occupation) => occupation.name === name)
  );
}

export function getOccupationLabel(
  id: string,
  availableOccupations: readonly OccupationDefinition[] = occupations,
) {
  const occupation = getOccupation(id, availableOccupations);
  if (!occupation) return id;
  const duplicates = availableOccupations.filter((item) => item.name === occupation.name);
  return duplicates.length > 1
    ? `${localizeOccupationName(occupation.name)} · ${localizeOccupationFormula(occupation.skillPointsFormula)}`
    : localizeOccupationName(occupation.name);
}

export function getSkillDefinition(
  name: string,
  availableSkills: readonly CharacterSkillDefinition[] = characterSkillDefinitions,
) {
  return availableSkills.find((definition) => definition.name.toLowerCase() === name.toLowerCase());
}

export function getOccupationSkillOptions(
  occupation: OccupationDefinition,
  availableSkills: readonly CharacterSkillDefinition[] = characterSkillDefinitions,
): string[] {
  const options = new Set<string>();

  for (const rawOption of occupation.skillOptions) {
    const skillReference = /^skill:(.+)$/i.exec(rawOption.trim());
    if (skillReference) {
      const definition = getSkillDefinition(skillReference[1], availableSkills);
      if (definition) options.add(definition.name);
      continue;
    }

    if (/Cthulhu Mythos/i.test(rawOption)) options.add("Cthulhu Mythos");
    if (isAnySkillPlaceholder(rawOption)) {
      for (const definition of availableSkills) options.add(definition.name);
      continue;
    }

    if (/interpersonal skill/i.test(rawOption)) {
      for (const name of interpersonalSkills) options.add(name);
      continue;
    }

    const alternatives = rawOption.split(/\s+or\s+/i);
    for (const rawAlternative of alternatives) {
      const alternative = rawAlternative.trim().replace(/^one\s+/i, "");
      const group = groupAliases[alternative.toLowerCase()];
      if (group) {
        for (const definition of availableSkills) {
          if (definition.groups.includes(group)) options.add(definition.name);
        }
        continue;
      }

      const canonical =
        skillAliases[alternative.toLowerCase()] ??
        (alternative.toLowerCase() === "credit rating" ? "Credit Rating" : alternative);
      const definition = getSkillDefinition(canonical, availableSkills);
      if (definition) options.add(definition.name);
    }
  }

  if (getSkillDefinition("Credit Rating", availableSkills)) options.add("Credit Rating");
  return [...options];
}

function getOccupationPool(
  formula: string,
  attributes: Record<CharacterAttributeKey, number>,
): number {
  const attributeNames: Record<string, CharacterAttributeKey> = {
    EDU: "education",
    APP: "appearance",
    DEX: "dexterity",
    STR: "strength",
    POW: "power",
  };
  const clauses = formula.split(/\s*\+\s*/);
  if (clauses.length === 0) throw new RangeError("La fórmula de ocupación no es válida.");

  return clauses.reduce((total, clause) => {
    const choices = clause
      .replace(/[()]/g, "")
      .split(/\s+or\s+/i)
      .map((choice) => {
        const match = /^([A-Z]+)(\d+)$/i.exec(choice.trim());
        const attribute = match ? attributeNames[match[1].toUpperCase()] : undefined;
        if (!match || !attribute) {
          throw new RangeError("La fórmula de ocupación no es válida.");
        }
        return attributes[attribute] * Number(match[2]);
      });
    return total + Math.max(...choices);
  }, 0);
}

export function getCharacterSkillBudgets(
  occupationName: string,
  attributes: Record<CharacterAttributeKey, number>,
  availableOccupations: readonly OccupationDefinition[] = occupations,
) {
  const occupation = getOccupation(occupationName, availableOccupations);
  if (!occupation) throw new RangeError("Selecciona una ocupación válida.");
  return {
    occupation: getOccupationPool(occupation.skillPointsFormula, attributes),
    personalInterest: attributes.intelligence * 2,
  };
}

export function getCreditRatingRange(occupation: OccupationDefinition) {
  const match = /^(\d+)\s*-\s*(\d+)$/.exec(occupation.creditRating);
  return match ? { minimum: Number(match[1]), maximum: Number(match[2]) } : null;
}

export function validateCharacterSkillAllocations(
  occupationName: string,
  allocations: readonly CharacterSkillAllocation[],
  attributes: Record<CharacterAttributeKey, number>,
  availableOccupations: readonly OccupationDefinition[] = occupations,
  availableSkills: readonly CharacterSkillDefinition[] = characterSkillDefinitions,
): string | null {
  const occupation = getOccupation(occupationName, availableOccupations);
  if (!occupation) return "Selecciona una ocupación válida.";

  let budgets: ReturnType<typeof getCharacterSkillBudgets>;
  try {
    budgets = getCharacterSkillBudgets(occupationName, attributes, availableOccupations);
  } catch (cause) {
    return cause instanceof Error ? cause.message : "La fórmula de ocupación no es válida.";
  }

  const occupationOptions = new Set(getOccupationSkillOptions(occupation, availableSkills));
  const keys = new Set<string>();
  const occupationKeys = new Set<string>();
  const personalInterestKeys = new Set<string>();
  let occupationPointsUsed = 0;
  let personalInterestPointsUsed = 0;
  let creditRatingAllocation: CharacterSkillAllocation | undefined;

  for (const allocation of allocations) {
    const name = allocation.name.trim();
    const specialization = allocation.specialization.trim();
    const key = `${name.toLowerCase()}|${specialization.toLowerCase()}`;
    if (keys.has(key)) return "No se puede incluir dos veces la misma habilidad.";
    keys.add(key);

    const definition = getSkillDefinition(name, availableSkills);
    if (!definition) return `La habilidad «${name}» no existe en la lista.`;
    if (
      !Number.isInteger(allocation.occupationPoints) ||
      allocation.occupationPoints < 0 ||
      !Number.isInteger(allocation.personalInterestPoints) ||
      allocation.personalInterestPoints < 0
    ) {
      return `Los puntos asignados a «${name}» deben ser enteros no negativos.`;
    }
    if (
      allocation.occupationPoints + allocation.personalInterestPoints > 0 &&
      definition.requiresSpecialization &&
      !specialization
    ) {
      return `Indica una especialidad para «${name}».`;
    }
    if (allocation.occupationPoints > 0 && !occupationOptions.has(name)) {
      return `«${name}» no está disponible para esta ocupación.`;
    }
    if (allocation.occupationPoints > 0 && allocation.personalInterestPoints > 0) {
      return `«${name}» no puede recibir puntos de ambas categorías.`;
    }
    if (allocation.occupationPoints > 0) occupationKeys.add(key);
    if (allocation.personalInterestPoints > 0) personalInterestKeys.add(key);

    const value =
      definition.baseValue + allocation.occupationPoints + allocation.personalInterestPoints;
    if (value > 99) return `«${name}» no puede superar el 99%.`;
    if (
      occupation.name === "Ocultista [Lovecraftiano]" &&
      name === "Cthulhu Mythos" &&
      value > 10
    ) {
      return "Cthulhu Mythos no puede superar el 10% para esta ocupación.";
    }

    occupationPointsUsed += allocation.occupationPoints;
    personalInterestPointsUsed += allocation.personalInterestPoints;
    if (name.toLowerCase() === "credit rating") creditRatingAllocation = allocation;
  }

  if ([...occupationKeys].some((key) => personalInterestKeys.has(key))) {
    return "Las habilidades de interés personal deben ser distintas de las de ocupación.";
  }
  if (occupationPointsUsed > budgets.occupation) {
    return `Los puntos de ocupación superan el máximo de ${budgets.occupation}.`;
  }
  if (personalInterestPointsUsed > budgets.personalInterest) {
    return `Los puntos de interés personal superan el máximo de ${budgets.personalInterest}.`;
  }

  const creditRange = getCreditRatingRange(occupation);
  const creditDefinition = getSkillDefinition("Credit Rating", availableSkills);
  if (creditRange && creditDefinition && creditRatingAllocation) {
    const creditRating =
      creditDefinition.baseValue +
      creditRatingAllocation.occupationPoints +
      creditRatingAllocation.personalInterestPoints;
    if (
      creditDefinition.baseValue + creditRatingAllocation.occupationPoints <
      creditRange.minimum
    ) {
      return `Asigna puntos de ocupación para alcanzar el crédito mínimo de ${creditRange.minimum}.`;
    }
    if (creditRating < creditRange.minimum || creditRating > creditRange.maximum) {
      return `El crédito debe estar entre ${creditRange.minimum} y ${creditRange.maximum}.`;
    }
  } else if (creditRange && creditDefinition && creditRange.minimum > 0) {
    return `Añade Crédito Rating dentro del rango ${creditRange.minimum}–${creditRange.maximum}.`;
  }
  return null;
}

export function buildCharacterSkills(
  occupationName: string,
  allocations: readonly CharacterSkillAllocation[],
  attributes: Record<CharacterAttributeKey, number>,
  availableOccupations: readonly OccupationDefinition[] = occupations,
  availableSkills: readonly CharacterSkillDefinition[] = characterSkillDefinitions,
): CharacterSkill[] {
  const issue = validateCharacterSkillAllocations(
    occupationName,
    allocations,
    attributes,
    availableOccupations,
    availableSkills,
  );
  if (issue) throw new RangeError(issue);

  return allocations.flatMap((allocation) => {
    if (allocation.occupationPoints + allocation.personalInterestPoints === 0) return [];
    const definition = getSkillDefinition(allocation.name, availableSkills);
    if (!definition) return [];
    return [
      {
        name: definition.name,
        specialization: allocation.specialization.trim(),
        notes: definition.notes ?? "",
        baseValue: definition.baseValue,
        occupationPoints: allocation.occupationPoints,
        personalInterestPoints: allocation.personalInterestPoints,
        value:
          definition.baseValue + allocation.occupationPoints + allocation.personalInterestPoints,
      },
    ];
  });
}

