import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { campaigns, chapters, games } from "@/db/schema";
import {
  campaignUpdateSchema,
  invalidJsonResponse,
  validationErrorResponse,
} from "@/lib/validation";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ campaignId: string }> },
) {
  const { campaignId } = await params;
  const [campaign] = await db
    .select()
    .from(campaigns)
    .where(eq(campaigns.id, campaignId))
    .limit(1);

  if (!campaign) {
    return NextResponse.json({ error: "No se encontró la campaña." }, { status: 404 });
  }

  const [campaignChapters, campaignGames] = await Promise.all([
    db.select().from(chapters).where(eq(chapters.campaignId, campaignId)),
    db.select().from(games).where(eq(games.campaignId, campaignId)),
  ]);

  return NextResponse.json({
    campaign: { ...campaign, chapters: campaignChapters, games: campaignGames },
  });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ campaignId: string }> },
) {
  const { campaignId } = await params;
  const [campaign] = await db.delete(campaigns)
    .where(eq(campaigns.id, campaignId))
    .returning({ id: campaigns.id });

  if (!campaign) {
    return NextResponse.json({ error: "No se encontró la campaña." }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ campaignId: string }> },
) {
  const { campaignId } = await params;
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return invalidJsonResponse();
  }

  const result = campaignUpdateSchema.safeParse(payload);
  if (!result.success) {
    return validationErrorResponse(
      "Los cambios de la campaña no son válidos.",
      result.error.issues,
    );
  }

  const [existingCampaign] = await db
    .select()
    .from(campaigns)
    .where(eq(campaigns.id, campaignId))
    .limit(1);

  if (!existingCampaign) {
    return NextResponse.json({ error: "No se encontró la campaña." }, { status: 404 });
  }

  if (result.data.oneShot ?? existingCampaign.oneShot) {
    const [existingChapter] = await db
      .select({ id: chapters.id })
      .from(chapters)
      .where(eq(chapters.campaignId, campaignId))
      .limit(1);
    if (existingChapter) {
      return validationErrorResponse(
        "No se puede cambiar a partida única mientras la campaña tenga capítulos.",
      );
    }
  }

  const [campaign] = await db
    .update(campaigns)
    .set(result.data)
    .where(eq(campaigns.id, campaignId))
    .returning();

  const [campaignChapters, campaignGames] = await Promise.all([
    db.select().from(chapters).where(eq(chapters.campaignId, campaignId)),
    db.select().from(games).where(eq(games.campaignId, campaignId)),
  ]);

  return NextResponse.json({
    campaign: { ...campaign, chapters: campaignChapters, games: campaignGames },
  });
}
