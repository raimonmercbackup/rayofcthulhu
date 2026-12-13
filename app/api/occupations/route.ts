import { asc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { occupationDefinitions } from "@/db/schema";
import { getCharacterSkillBudgets } from "@/lib/character-skills";
import type { CharacterAttributeKey } from "@/lib/character-sheet";
import {
  invalidJsonResponse,
  occupationDefinitionSchema,
  validationErrorResponse,
} from "@/lib/validation";

function validateFormula(
  occupation: Omit<typeof occupationDefinitions.$inferSelect, "id" | "sortOrder">,
) {
  const attributes: Record<CharacterAttributeKey, number> = {
    strength: 50,
    constitution: 50,
    size: 50,
    dexterity: 50,
    appearance: 50,
    intelligence: 50,
    power: 50,
    education: 50,
    luck: 50,
  };
  try {
    getCharacterSkillBudgets(
      "new-occupation",
      attributes,
      [{ ...occupation, id: "new-occupation" }],
    );
    return null;
  } catch (cause) {
    return cause instanceof Error ? cause.message : "La fórmula de puntos no es válida.";
  }
}

export async function GET() {
  const occupations = await db
    .select()
    .from(occupationDefinitions)
    .orderBy(asc(occupationDefinitions.sortOrder), asc(occupationDefinitions.name));
  return NextResponse.json({ occupations });
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return invalidJsonResponse();
  }

  const result = occupationDefinitionSchema.safeParse(payload);
  if (!result.success) {
    return validationErrorResponse(
      "Los datos de la ocupación no son válidos.",
      result.error.issues,
    );
  }

  const formulaError = validateFormula(result.data);
  if (formulaError) return validationErrorResponse(formulaError);

  const existing = await db
    .select({ sortOrder: occupationDefinitions.sortOrder })
    .from(occupationDefinitions);
  const sortOrder = existing.reduce((maximum, item) => Math.max(maximum, item.sortOrder), -1) + 1;
  const [occupation] = await db
    .insert(occupationDefinitions)
    .values({ ...result.data, id: crypto.randomUUID(), sortOrder })
    .returning();
  return NextResponse.json({ occupation }, { status: 201 });
}
