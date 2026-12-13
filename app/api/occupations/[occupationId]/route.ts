import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { occupationDefinitions } from "@/db/schema";
import { getCharacterSkillBudgets } from "@/lib/character-skills";
import type { CharacterAttributeKey } from "@/lib/character-sheet";
import {
  invalidJsonResponse,
  occupationDefinitionUpdateSchema,
  validationErrorResponse,
} from "@/lib/validation";

function validateFormula(
  occupation: typeof occupationDefinitions.$inferSelect,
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
    getCharacterSkillBudgets(occupation.id, attributes, [occupation]);
    return null;
  } catch (cause) {
    return cause instanceof Error ? cause.message : "La fórmula de puntos no es válida.";
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ occupationId: string }> },
) {
  const { occupationId } = await params;
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return invalidJsonResponse();
  }

  const result = occupationDefinitionUpdateSchema.safeParse(payload);
  if (!result.success) {
    return validationErrorResponse(
      "Los cambios de la ocupación no son válidos.",
      result.error.issues,
    );
  }

  const [existingOccupation] = await db
    .select()
    .from(occupationDefinitions)
    .where(eq(occupationDefinitions.id, occupationId))
    .limit(1);
  if (!existingOccupation) {
    return NextResponse.json({ error: "No se encontró la ocupación." }, { status: 404 });
  }

  const nextOccupation = { ...existingOccupation, ...result.data };
  const formulaError = validateFormula(nextOccupation);
  if (formulaError) return validationErrorResponse(formulaError);

  const [occupation] = await db
    .update(occupationDefinitions)
    .set(result.data)
    .where(eq(occupationDefinitions.id, occupationId))
    .returning();
  return NextResponse.json({ occupation });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ occupationId: string }> },
) {
  const { occupationId } = await params;
  const [occupation] = await db
    .delete(occupationDefinitions)
    .where(eq(occupationDefinitions.id, occupationId))
    .returning({ id: occupationDefinitions.id });
  if (!occupation) {
    return NextResponse.json({ error: "No se encontró la ocupación." }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
