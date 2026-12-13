import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { campaigns, chapters, games } from "@/db/schema";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ chapterId: string }> },
) {
  const { chapterId } = await params;
  const [chapter] = await db
    .select()
    .from(chapters)
    .where(eq(chapters.id, chapterId))
    .limit(1);

  if (!chapter) {
    return NextResponse.json({ error: "No se encontró el capítulo." }, { status: 404 });
  }

  const [[campaign], chapterGames] = await Promise.all([
    db.select().from(campaigns).where(eq(campaigns.id, chapter.campaignId)).limit(1),
    db.select().from(games).where(eq(games.chapterId, chapterId)),
  ]);

  return NextResponse.json({ chapter, campaign, games: chapterGames });
}
