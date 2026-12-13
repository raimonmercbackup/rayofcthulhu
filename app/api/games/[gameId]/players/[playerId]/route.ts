import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { characters, gamePlayers, games } from "@/db/schema";
import { updateCharacterSheet } from "@/lib/character-sheet";
import {
  invalidJsonResponse,
  masterCharacterUpdateSchema,
  validationErrorResponse,
} from "@/lib/validation";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ gameId: string; playerId: string }> },
) {
  const { gameId, playerId } = await params;
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return invalidJsonResponse();
  }

  const result = masterCharacterUpdateSchema.safeParse(payload);
  if (!result.success) {
    return validationErrorResponse(
      "Los cambios numéricos del personaje no son válidos.",
      result.error.issues,
    );
  }

  const [game] = await db.select().from(games).where(eq(games.id, gameId)).limit(1);
  if (!game) {
    return NextResponse.json({ error: "No se encontró la partida." }, { status: 404 });
  }

  const [participant] = await db
    .select()
    .from(gamePlayers)
    .where(
      and(
        eq(gamePlayers.id, playerId),
        eq(gamePlayers.gameId, gameId),
        eq(gamePlayers.role, "player"),
      ),
    )
    .limit(1);

  if (!participant) {
    return NextResponse.json({ error: "No se encontró al jugador en esta partida." }, { status: 404 });
  }

  if (!participant.characterId) {
    return NextResponse.json(
      { error: "Este jugador no tiene un personaje asociado." },
      { status: 409 },
    );
  }

  const [existingCharacter] = await db
    .select()
    .from(characters)
    .where(eq(characters.id, participant.characterId))
    .limit(1);

  if (!existingCharacter) {
    return NextResponse.json({ error: "No se encontró el personaje." }, { status: 404 });
  }

  if (!existingCharacter.sheet) {
    return NextResponse.json(
      { error: "Este personaje todavía no tiene una ficha editable." },
      { status: 409 },
    );
  }

  let sheet = existingCharacter.sheet;
  try {
    sheet = updateCharacterSheet(sheet, result.data);
  } catch (cause) {
    if (cause instanceof RangeError) {
      return validationErrorResponse(cause.message);
    }
    throw cause;
  }

  const [character] = await db
    .update(characters)
    .set({ sheet })
    .where(eq(characters.id, existingCharacter.id))
    .returning();

  if (!character) {
    return NextResponse.json({ error: "No se encontró el personaje." }, { status: 404 });
  }

  return NextResponse.json({ character, participant });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ gameId: string; playerId: string }> },
) {
  const { gameId, playerId } = await params;
  const [game] = await db.select().from(games).where(eq(games.id, gameId)).limit(1);

  if (!game) {
    return NextResponse.json({ error: "No se encontró la partida." }, { status: 404 });
  }

  if (game.startedAt || game.finishedAt) {
    return NextResponse.json(
      { error: "No se pueden retirar jugadores después de iniciar la partida." },
      { status: 409 },
    );
  }

  const [participant] = await db
    .select()
    .from(gamePlayers)
    .where(
      and(
        eq(gamePlayers.id, playerId),
        eq(gamePlayers.gameId, gameId),
        eq(gamePlayers.role, "player"),
      ),
    )
    .limit(1);

  if (!participant) {
    return NextResponse.json({ error: "No se encontró al jugador en esta partida." }, { status: 404 });
  }

  await db
    .delete(gamePlayers)
    .where(
      and(
        eq(gamePlayers.id, participant.id),
        eq(gamePlayers.gameId, gameId),
        eq(gamePlayers.role, "player"),
      ),
    );

  return NextResponse.json({ participant });
}
