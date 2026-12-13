import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { campaigns, chapters, gamePlayers, games } from "@/db/schema";
import {
  gameSchema,
  invalidJsonResponse,
  validationErrorResponse,
} from "@/lib/validation";

export async function GET() {
  const records = await db.select().from(games).orderBy(desc(games.createdAt));
  return NextResponse.json({ games: records });
}

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return invalidJsonResponse();
  }

  const result = gameSchema.safeParse(payload);

  if (!result.success) {
    return validationErrorResponse("Los datos de la partida no son válidos.", result.error.issues);
  }

  const [campaign] = await db
    .select()
    .from(campaigns)
    .where(eq(campaigns.id, result.data.campaignId))
    .limit(1);

  if (!campaign) {
    return NextResponse.json({ error: "No se encontró la campaña." }, { status: 404 });
  }

  if (result.data.chapterId) {
    const [chapter] = await db
      .select()
      .from(chapters)
      .where(eq(chapters.id, result.data.chapterId))
      .limit(1);

    if (!chapter || chapter.campaignId !== campaign.id || campaign.oneShot) {
      return NextResponse.json(
        { error: "El capítulo no pertenece a esta campaña." },
        { status: 400 },
      );
    }
  }

  const gameId = crypto.randomUUID();
  const [createdGames] = await db.batch([
    db
      .insert(games)
      .values({
        id: gameId,
        campaignId: campaign.id,
        chapterId: campaign.oneShot ? null : result.data.chapterId,
        playedAt: new Date(),
      })
      .returning(),
    db
      .insert(gamePlayers)
      .values({
        id: crypto.randomUUID(),
        gameId,
        playerName: "Master",
        role: "master",
      })
      .returning(),
  ]);
  const [game] = createdGames;

  return NextResponse.json({ game }, { status: 201 });
}
