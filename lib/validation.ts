import { z } from "zod";

const textField = (label: string, maximum = 120) =>
  z.string().trim().min(1, `${label} es obligatorio.`).max(maximum);
const optionalTextField = (maximum = 2000) => z.string().trim().max(maximum).default("");

export const campaignSchema = z.object({
  name: textField("El nombre de la campaña", 100),
  description: z.string().trim().max(2000).default(""),
  oneShot: z.boolean(),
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
  action: z.enum(["start", "finish"]),
});

export function invalidJsonResponse() {
  return Response.json({ error: "El cuerpo debe ser JSON válido." }, { status: 400 });
}

export function validationErrorResponse(message: string, issues?: unknown) {
  return Response.json({ error: message, issues }, { status: 400 });
}
