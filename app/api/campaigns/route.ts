import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { campaignPhotos, campaigns, chapters } from "@/db/schema";
import {
  campaignSchema,
  invalidJsonResponse,
  validationErrorResponse,
} from "@/lib/validation";

export async function GET() {
  const records = await db.select().from(campaigns).orderBy(desc(campaigns.createdAt));
  const chapterRecords = await db.select().from(chapters);
  const campaignsWithChapters = records.map((campaign) => ({
    ...campaign,
    chapters: chapterRecords.filter((chapter) => chapter.campaignId === campaign.id),
  }));

  return NextResponse.json({ campaigns: campaignsWithChapters });
}

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return invalidJsonResponse();
  }

  const result = campaignSchema.safeParse(payload);

  if (!result.success) {
    return validationErrorResponse(
      "Los datos de la campaña no son válidos.",
      result.error.issues,
    );
  }

  if (result.data.oneShot && result.data.chapters.length > 0) {
    return validationErrorResponse("Una partida única no puede tener capítulos.");
  }

  const id = crypto.randomUUID();
  const {
    chapters: chapterInputs,
    photos: photoInputs,
    ...campaignInput
  } = result.data;
  const [campaign] = await db
    .insert(campaigns)
    .values({ ...campaignInput, id })
    .returning();

  const createdPhotos =
    photoInputs.length > 0
      ? await db
          .insert(campaignPhotos)
          .values(
            photoInputs.map((photo) => ({
              ...photo,
              campaignId: id,
              id: crypto.randomUUID(),
            })),
          )
          .returning()
      : [];

  const createdChapters =
    chapterInputs.length > 0
      ? await db
          .insert(chapters)
          .values(
            chapterInputs.map((chapter) => ({
              ...chapter,
              campaignId: id,
              id: crypto.randomUUID(),
            })),
          )
          .returning()
      : [];

  return NextResponse.json(
    { campaign: { ...campaign, chapters: createdChapters, photos: createdPhotos } },
    { status: 201 },
  );
}
