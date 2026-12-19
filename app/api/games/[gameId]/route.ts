import { and, eq, isNotNull, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { campaigns, chapters, characters, gamePlayers, games } from "@/db/schema";
import {
  gameActionSchema,
  invalidJsonResponse,
  joinGameSchema,
} from "@/lib/validation";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ gameId: string }> },
) {
  const { gameId } = await params;
  const [game] = await db
    .select()
    .from(games)
    .where(eq(games.id, gameId))
    .limit(1);

  if (!game) {
    return NextResponse.json({ error: "No se encontró la partida." }, { status: 404 });
  }

  const [[campaign], [chapter], playerRecords] = await Promise.all([
    db.select().from(campaigns).where(eq(campaigns.id, game.campaignId)).limit(1),
    game.chapterId
      ? db.select().from(chapters).where(eq(chapters.id, game.chapterId)).limit(1)
      : Promise.resolve([]),
    db
      .select({ participant: gamePlayers, character: characters })
      .from(gamePlayers)
      .leftJoin(characters, eq(gamePlayers.characterId, characters.id))
      .where(eq(gamePlayers.gameId, gameId)),
  ]);

  return NextResponse.json({
    game,
    campaign,
    chapter: chapter ?? null,
    players: playerRecords.map(({ participant, character }) => ({
      ...participant,
      character,
    })),
  });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ gameId: string }> },
) {
  const { gameId } = await params;
  const [game] = await db.delete(games)
    .where(eq(games.id, gameId))
    .returning({ id: games.id });

  if (!game) {
    return NextResponse.json({ error: "No se encontró la partida." }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}

export async function PATCH(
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

  const result = gameActionSchema.safeParse(payload);
  if (!result.success) {
    return NextResponse.json(
      { error: "La acción de la partida no es válida.", issues: result.error.issues },
      { status: 400 },
    );
  }

  const [game] = await db.select().from(games).where(eq(games.id, gameId)).limit(1);
  if (!game) {
    return NextResponse.json({ error: "No se encontró la partida." }, { status: 404 });
  }

  if (result.data.action === "start") {
    if (game.finishedAt) {
      return NextResponse.json(
        { error: "La partida ya ha finalizado." },
        { status: 409 },
      );
    }

    const [startedGame] = await db
      .update(games)
      .set({ startedAt: new Date() })
      .where(and(eq(games.id, gameId), isNull(games.startedAt), isNull(games.finishedAt)))
      .returning();

    if (startedGame) {
      return NextResponse.json({ game: startedGame });
    }
  } else if (result.data.action === "returnToLobby") {
    if (game.finishedAt) {
      return NextResponse.json({ error: "La partida ya ha finalizado." }, { status: 409 });
    }

    const [waitingGame] = await db
      .update(games)
      .set({ startedAt: null })
      .where(and(eq(games.id, gameId), isNotNull(games.startedAt), isNull(games.finishedAt)))
      .returning();

    if (waitingGame) {
      return NextResponse.json({ game: waitingGame });
    }
  } else {
    if (!game.startedAt) {
      return NextResponse.json(
        { error: "No se puede finalizar una partida que aún no ha comenzado." },
        { status: 409 },
      );
    }

    if (game.finishedAt) {
      return NextResponse.json({ game });
    }

    const [finishedGame] = await db
      .update(games)
      .set({ finishedAt: new Date() })
      .where(and(eq(games.id, gameId), isNull(games.finishedAt), isNotNull(games.startedAt)))
      .returning();

    if (finishedGame) {
      return NextResponse.json({ game: finishedGame });
    }
  }

  const [latestGame] = await db.select().from(games).where(eq(games.id, gameId)).limit(1);
  if (!latestGame) {
    return NextResponse.json({ error: "No se encontró la partida." }, { status: 404 });
  }
  if ((result.data.action === "start" || result.data.action === "returnToLobby") && latestGame.finishedAt) {
    return NextResponse.json({ error: "La partida ya ha finalizado." }, { status: 409 });
  }
  if (result.data.action === "finish" && !latestGame.startedAt) {
    return NextResponse.json(
      { error: "No se puede finalizar una partida que aún no ha comenzado." },
      { status: 409 },
    );
  }

  return NextResponse.json({ game: latestGame });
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

  const result = joinGameSchema.safeParse(payload);

  if (!result.success) {
    return NextResponse.json(
      { error: "Los datos de acceso no son válidos.", issues: result.error.issues },
      { status: 400 },
    );
  }

  const [game] = await db.select().from(games).where(eq(games.id, gameId)).limit(1);

  if (!game) {
    return NextResponse.json({ error: "No se encontró la partida." }, { status: 404 });
  }

  if (result.data.role === "master") {
    const [existingMaster] = await db
      .select()
      .from(gamePlayers)
      .where(and(eq(gamePlayers.gameId, gameId), eq(gamePlayers.role, "master")))
      .limit(1);

    if (existingMaster?.role === "master") {
      return NextResponse.json({ error: "Esta partida ya tiene un master." }, { status: 409 });
    }
  } else if (!result.data.characterId) {
    return NextResponse.json(
      { error: "Elige un personaje antes de unirte como jugador." },
      { status: 400 },
    );
  }

  if (result.data.characterId) {
    const [character] = await db
      .select()
      .from(characters)
      .where(eq(characters.id, result.data.characterId))
      .limit(1);

    if (!character) {
      return NextResponse.json({ error: "No se encontró el personaje." }, { status: 404 });
    }

    const [existingParticipant] = await db
      .select()
      .from(gamePlayers)
      .where(
        and(
          eq(gamePlayers.gameId, gameId),
          eq(gamePlayers.characterId, result.data.characterId),
        ),
      )
      .limit(1);

    if (existingParticipant) {
      if (result.data.role === "player" && existingParticipant.role === "player") {
        return NextResponse.json({ participant: existingParticipant });
      }

      return NextResponse.json(
        { error: "Este personaje ya forma parte de la partida." },
        { status: 409 },
      );
    }
  }

  const [participant] = await db
    .insert(gamePlayers)
    .values({
      id: crypto.randomUUID(),
      gameId,
      characterId: result.data.role === "player" ? result.data.characterId ?? null : null,
      playerName: result.data.playerName,
      role: result.data.role,
    })
    .returning();

  return NextResponse.json({ participant }, { status: 201 });
}
