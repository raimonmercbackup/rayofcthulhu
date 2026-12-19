import { asc, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { gameNotes, games } from "@/db/schema";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ gameId: string }> },
) {
  const { gameId } = await params;
  const [game] = await db.select({ id: games.id }).from(games).where(eq(games.id, gameId)).limit(1);
  if (!game) {
    return NextResponse.json({ error: "No se encontró la partida." }, { status: 404 });
  }

  const notes = await db
    .select()
    .from(gameNotes)
    .where(eq(gameNotes.gameId, gameId))
    .orderBy(asc(gameNotes.createdAt), sql`rowid`);

  return NextResponse.json({ notes });
}
