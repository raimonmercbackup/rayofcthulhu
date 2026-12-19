import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { gameNotes, gamePlayers, games } from "@/db/schema";
import { gameNoteSchema, invalidJsonResponse } from "@/lib/validation";

async function findParticipant(gameId: string, playerId: string) {
  const [participant] = await db
    .select({ player: gamePlayers, game: games })
    .from(gamePlayers)
    .innerJoin(games, eq(gamePlayers.gameId, games.id))
    .where(and(eq(gamePlayers.gameId, gameId), eq(gamePlayers.id, playerId)))
    .limit(1);
  return participant;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ gameId: string }> },
) {
  const { gameId } = await params;
  const playerId = new URL(request.url).searchParams.get("playerId") ?? "";
  const participant = await findParticipant(gameId, playerId);
  if (!participant) {
    return NextResponse.json({ error: "No se encontró el participante." }, { status: 404 });
  }
  if (participant.player.role === "player" && !participant.game.startedAt) {
    return NextResponse.json({ error: "La partida aún no ha comenzado." }, { status: 403 });
  }

  const notes = await db
    .select()
    .from(gameNotes)
    .where(
      participant.player.role === "master"
        ? eq(gameNotes.gameId, gameId)
        : and(eq(gameNotes.gameId, gameId), eq(gameNotes.playerId, playerId)),
    )
    .orderBy(desc(gameNotes.createdAt), desc(gameNotes.id));
  return NextResponse.json({ notes });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ gameId: string }> },
) {
  const { gameId } = await params;
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return invalidJsonResponse();
  }
  const result = gameNoteSchema.safeParse(payload);
  if (!result.success) {
    return NextResponse.json(
      { error: "La nota no es válida.", issues: result.error.issues },
      { status: 400 },
    );
  }

  const participant = await findParticipant(gameId, result.data.playerId);
  if (!participant) {
    return NextResponse.json({ error: "No se encontró el participante." }, { status: 404 });
  }
  if (participant.player.role === "player" && !participant.game.startedAt) {
    return NextResponse.json({ error: "La partida aún no ha comenzado." }, { status: 403 });
  }

  const [note] = await db.insert(gameNotes).values({
    id: crypto.randomUUID(),
    gameId,
    playerId: participant.player.id,
    playerName: participant.player.playerName,
    content: result.data.content,
  }).returning();
  return NextResponse.json({ note }, { status: 201 });
}
