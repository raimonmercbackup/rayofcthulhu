import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { campaigns, chapters, games } from "@/db/schema";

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
