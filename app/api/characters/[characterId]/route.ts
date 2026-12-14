import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { characters, gamePlayers, games } from "@/db/schema";
import { updateCharacterSheet } from "@/lib/character-sheet";
import {
  invalidJsonResponse,
  playerCharacterUpdateSchema,
  validationErrorResponse,
} from "@/lib/validation";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ characterId: string }> },
) {
  const { characterId } = await params;
  const [character] = await db
    .select()
    .from(characters)
    .where(eq(characters.id, characterId))
    .limit(1);

  if (!character) {
    return NextResponse.json({ error: "No se encontró el personaje." }, { status: 404 });
  }

  const participationRecords = await db
    .select({ game: games })
    .from(gamePlayers)
    .innerJoin(games, eq(gamePlayers.gameId, games.id))
    .where(eq(gamePlayers.characterId, characterId));

  return NextResponse.json({
    character,
    games: participationRecords.map(({ game }) => game),
  });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ characterId: string }> },
) {
  const { characterId } = await params;
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return invalidJsonResponse();
  }

  const result = playerCharacterUpdateSchema.safeParse(payload);
  if (!result.success) {
    return validationErrorResponse(
      "Los cambios del personaje no son válidos.",
      result.error.issues,
    );
  }

  const [existingCharacter] = await db
    .select()
    .from(characters)
    .where(eq(characters.id, characterId))
    .limit(1);

  if (!existingCharacter) {
    return NextResponse.json({ error: "No se encontró el personaje." }, { status: 404 });
  }

  const { attributes, current, ...textFields } = result.data;
  let sheet = existingCharacter.sheet;

  if (attributes || current) {
    if (!sheet) {
      return NextResponse.json(
        { error: "Este personaje todavía no tiene una ficha editable." },
        { status: 409 },
      );
    }

    try {
      sheet = updateCharacterSheet(sheet, { attributes, current });
    } catch (cause) {
      if (cause instanceof RangeError) {
        return validationErrorResponse(cause.message);
      }
      throw cause;
    }
  }

  const [character] = await db
    .update(characters)
    .set({ ...textFields, ...(attributes || current ? { sheet } : {}) })
    .where(eq(characters.id, characterId))
    .returning();

  if (!character) {
    return NextResponse.json({ error: "No se encontró el personaje." }, { status: 404 });
  }

  return NextResponse.json({ character });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ characterId: string }> },
) {
  const { characterId } = await params;
  const [deletedCharacter] = await db
    .delete(characters)
    .where(eq(characters.id, characterId))
    .returning({ id: characters.id });

  if (!deletedCharacter) {
    return NextResponse.json({ error: "No se encontró el personaje." }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}
