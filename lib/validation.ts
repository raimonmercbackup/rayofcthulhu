import { z } from "zod";

const textField = (label: string, maximum = 120) =>
  z.string().trim().min(1, `${label} es obligatorio.`).max(maximum);
const optionalTextField = (maximum = 2000) => z.string().trim().max(maximum).default("");
const campaignPhotoDataSchema = z
  .string()
  .max(800_000)
  .regex(/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/);

export const campaignPhotoSchema = z
  .object({ imageData: campaignPhotoDataSchema })
  .strict();

export const campaignPhotoVisibilitySchema = z
  .object({ revealed: z.boolean() })
  .strict();

export const gameNoteSchema = z
  .object({
    playerId: textField("El participante", 100),
    content: textField("La nota", 4000),
  })
  .strict();

const characterDiceRollSchema = z
  .object({
    dice: z.array(z.number().int().min(1).max(6)).min(1).max(3),
    modifier: z.number().int().min(0).max(6),
    total: z.number().int().min(1).max(24),
  })
  .strict()
  .refine((roll) => roll.total === roll.dice.reduce((sum, value) => sum + value, roll.modifier));

const characterRollsSchema = z
  .object({
    strength: z.array(characterDiceRollSchema).min(1).max(2),
    constitution: z.array(characterDiceRollSchema).min(1).max(2),
    size: z.array(characterDiceRollSchema).min(1).max(2),
    dexterity: z.array(characterDiceRollSchema).min(1).max(2),
    appearance: z.array(characterDiceRollSchema).min(1).max(2),
    intelligence: z.array(characterDiceRollSchema).min(1).max(2),
    power: z.array(characterDiceRollSchema).min(1).max(2),
    education: z.array(characterDiceRollSchema).min(1).max(2),
    luck: z.array(characterDiceRollSchema).min(1).max(2),
  })
  .strict();

export const campaignSchema = z.object({
  name: textField("El nombre de la campaña", 100),
  description: z.string().trim().max(2000).default(""),
  oneShot: z.boolean(),
  photos: z.array(campaignPhotoSchema).max(10).default([]),
  chapters: z
    .array(
      z.object({
        name: textField("El nombre del capítulo", 100),
        description: z.string().trim().max(2000).default(""),
      }),
    )
    .max(30)
    .default([]),
});

export const campaignUpdateSchema = z
  .object({
    name: textField("El nombre de la campaña", 100).optional(),
    description: z.string().trim().max(2000).optional(),
    oneShot: z.boolean().optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0);

export const chapterSchema = z.object({
  name: textField("El nombre del capítulo", 100),
  description: z.string().trim().max(2000).default(""),
});

export const characterSchema = z.object({
  name: textField("El nombre del personaje", 100),
  playerName: textField("El nombre del jugador", 100),
  occupationId: textField("La ocupación", 120),
  age: z.number().int().min(15).max(90).default(23),
  birthPlace: optionalTextField(200),
  residence: optionalTextField(200),
  gender: optionalTextField(100),
  personalDescription: optionalTextField(),
  traits: optionalTextField(),
  ideologyBeliefs: optionalTextField(),
  injuriesScars: optionalTextField(),
  significantPeople: optionalTextField(),
  phobiasManias: optionalTextField(),
  significantPlaces: optionalTextField(),
  treasuredPossessions: optionalTextField(),
  arcaneItems: optionalTextField(),
  strangeEncounters: optionalTextField(),
  rolls: characterRollsSchema,
  skills: z
    .array(
      z
        .object({
          name: z.string().trim().min(1).max(100),
          specialization: z.string().trim().max(80).default(""),
          occupationPoints: z.number().int().min(0).max(99),
          personalInterestPoints: z.number().int().min(0).max(99),
        })
        .strict(),
    )
    .max(100)
    .default([]),
  photoUrl: z
    .union([
      z.literal(""),
      z.string().url().max(2048),
      z
        .string()
        .max(800_000)
        .regex(/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/),
    ])
    .default(""),
}).superRefine((character, context) => {
  const rollRules = {
    strength: { count: 3, modifier: 0 },
    constitution: { count: 3, modifier: 0 },
    size: { count: 2, modifier: 6 },
    dexterity: { count: 3, modifier: 0 },
    appearance: { count: 3, modifier: 0 },
    intelligence: { count: 2, modifier: 6 },
    power: { count: 3, modifier: 0 },
    education: { count: 2, modifier: 6 },
    luck: { count: 3, modifier: 0 },
  } as const;
  const attributeKeys = Object.keys(rollRules) as (keyof typeof rollRules)[];

  for (const key of attributeKeys) {
    const expectedCount = key === "luck" && character.age < 20 ? 2 : 1;
    if (character.rolls[key].length !== expectedCount) {
      context.addIssue({
        code: "custom",
        message: `${key} requiere ${expectedCount} tirada(s) para esta edad.`,
        path: ["rolls", key],
      });
    }

    character.rolls[key].forEach((roll, index) => {
      const rule = rollRules[key];
      if (roll.dice.length !== rule.count || roll.modifier !== rule.modifier) {
        context.addIssue({
          code: "custom",
          message: `La tirada de ${key} no coincide con sus dados.`,
          path: ["rolls", key, index],
        });
      }

    });
  }
});

const characterAttributeUpdateSchema = z
  .object({
    strength: z.number().int().min(1).max(99).optional(),
    constitution: z.number().int().min(1).max(99).optional(),
    size: z.number().int().min(1).max(99).optional(),
    dexterity: z.number().int().min(1).max(99).optional(),
    appearance: z.number().int().min(1).max(99).optional(),
    intelligence: z.number().int().min(1).max(99).optional(),
    power: z.number().int().min(1).max(99).optional(),
    education: z.number().int().min(1).max(99).optional(),
    luck: z.number().int().min(1).max(99).optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0);

const characterCurrentUpdateSchema = z
  .object({
    hitPoints: z.number().int().min(0).max(99).optional(),
    sanity: z.number().int().min(0).max(99).optional(),
    magicPoints: z.number().int().min(0).max(99).optional(),
    luck: z.number().int().min(0).max(99).optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0);

export const playerCharacterUpdateSchema = z
  .object({
    name: textField("El nombre del personaje", 100).optional(),
    birthPlace: z.string().trim().max(200).optional(),
    residence: z.string().trim().max(200).optional(),
    gender: z.string().trim().max(100).optional(),
    personalDescription: z.string().trim().max(2000).optional(),
    traits: z.string().trim().max(2000).optional(),
    ideologyBeliefs: z.string().trim().max(2000).optional(),
    injuriesScars: z.string().trim().max(2000).optional(),
    significantPeople: z.string().trim().max(2000).optional(),
    phobiasManias: z.string().trim().max(2000).optional(),
    significantPlaces: z.string().trim().max(2000).optional(),
    treasuredPossessions: z.string().trim().max(2000).optional(),
    arcaneItems: z.string().trim().max(2000).optional(),
    strangeEncounters: z.string().trim().max(2000).optional(),
    attributes: characterAttributeUpdateSchema.optional(),
    current: characterCurrentUpdateSchema.optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0);

export const masterCharacterUpdateSchema = z
  .object({
    attributes: characterAttributeUpdateSchema.optional(),
    current: characterCurrentUpdateSchema.optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0);

const skillGroups = [
  "arts",
  "fighting",
  "firearms",
  "language",
  "lore",
  "pilot",
  "science",
  "survival",
] as const;

export const skillDefinitionSchema = z
  .object({
    name: textField("El nombre de la habilidad", 100),
    baseValue: z.number().int().min(0).max(99),
    notes: z.string().trim().max(120).default(""),
    groups: z.array(z.enum(skillGroups)).max(skillGroups.length).default([]),
    requiresSpecialization: z.boolean().default(false),
  })
  .strict();

export const skillDefinitionUpdateSchema = z
  .object({
    name: textField("El nombre de la habilidad", 100).optional(),
    baseValue: z.number().int().min(0).max(99).optional(),
    notes: z.string().trim().max(120).optional(),
    groups: z.array(z.enum(skillGroups)).max(skillGroups.length).optional(),
    requiresSpecialization: z.boolean().optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0);

export const occupationDefinitionSchema = z
  .object({
    name: textField("El nombre de la ocupación", 120),
    skillPointsFormula: textField("La fórmula de puntos", 100),
    creditRating: textField("El rango de crédito", 100),
    skillOptions: z
      .array(z.string().trim().min(1).max(120))
      .min(1)
      .max(24),
  })
  .strict();

export const occupationDefinitionUpdateSchema = z
  .object({
    name: textField("El nombre de la ocupación", 120).optional(),
    skillPointsFormula: textField("La fórmula de puntos", 100).optional(),
    creditRating: textField("El rango de crédito", 100).optional(),
    skillOptions: z
      .array(z.string().trim().min(1).max(120))
      .min(1)
      .max(24)
      .optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0);

export const gameSchema = z.object({
  campaignId: z.string().uuid(),
  chapterId: z.string().uuid().nullable().default(null),
});

export const joinGameSchema = z.object({
  role: z.enum(["master", "player"]),
  playerName: textField("El nombre del jugador", 100),
  characterId: z.string().uuid().optional(),
});

export const gameActionSchema = z.object({
  action: z.enum(["start", "finish", "returnToLobby"]),
});

export function invalidJsonResponse() {
  return Response.json({ error: "El cuerpo debe ser JSON válido." }, { status: 400 });
}

export function validationErrorResponse(message: string, issues?: unknown) {
  return Response.json({ error: message, issues }, { status: 400 });
}
