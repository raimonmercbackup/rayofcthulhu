import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { campaigns, chapters } from "@/db/schema";
import {
  chapterSchema,
  invalidJsonResponse,
  validationErrorResponse,
} from "@/lib/validation";

export async function POST(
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

  const result = chapterSchema.safeParse(payload);

  if (!result.success) {
    return validationErrorResponse(
      "Los datos del capítulo no son válidos.",
      result.error.issues,
    );
  }

  const [campaign] = await db
    .select()
    .from(campaigns)
    .where(eq(campaigns.id, campaignId))
    .limit(1);

  if (!campaign) {
    return NextResponse.json({ error: "No se encontró la campaña." }, { status: 404 });
  }

  if (campaign.oneShot) {
    return NextResponse.json(
      { error: "No se pueden añadir capítulos a una partida única." },
      { status: 400 },
    );
  }

  const [chapter] = await db
    .insert(chapters)
    .values({ ...result.data, campaignId, id: crypto.randomUUID() })
    .returning();

  return NextResponse.json({ chapter }, { status: 201 });
}
