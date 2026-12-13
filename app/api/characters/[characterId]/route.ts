import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { characters, gamePlayers, games } from "@/db/schema";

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
