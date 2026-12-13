import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { gamePlayers, games } from "@/db/schema";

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
