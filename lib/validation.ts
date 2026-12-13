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
