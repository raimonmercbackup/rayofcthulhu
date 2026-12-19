import { asc, eq, and } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { campaignPhotos, campaigns } from "@/db/schema";
import {
  campaignPhotoSchema,
  invalidJsonResponse,
  validationErrorResponse,
} from "@/lib/validation";

const maxCampaignPhotos = 10;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ campaignId: string }> },
) {
  const { campaignId } = await params;
  const audience = new URL(request.url).searchParams.get("audience");
  const [campaign] = await db
    .select({ id: campaigns.id })
    .from(campaigns)
    .where(eq(campaigns.id, campaignId))
    .limit(1);

  if (!campaign) {
    return NextResponse.json({ error: "No se encontró la campaña." }, { status: 404 });
  }

  const photos = await db
    .select()
    .from(campaignPhotos)
    .where(
      audience === "master"
        ? eq(campaignPhotos.campaignId, campaignId)
        : and(
            eq(campaignPhotos.campaignId, campaignId),
            eq(campaignPhotos.revealed, true),
          ),
    )
    .orderBy(asc(campaignPhotos.createdAt), asc(campaignPhotos.id));

  return NextResponse.json({ photos });
}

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

  const result = campaignPhotoSchema.safeParse(payload);
  if (!result.success) {
    return validationErrorResponse(
      "La imagen de la campaña no es válida.",
      result.error.issues,
    );
  }

  const [campaign] = await db
    .select({ id: campaigns.id })
    .from(campaigns)
    .where(eq(campaigns.id, campaignId))
    .limit(1);

  if (!campaign) {
    return NextResponse.json({ error: "No se encontró la campaña." }, { status: 404 });
  }

  const existingPhotos = await db
    .select({ id: campaignPhotos.id })
    .from(campaignPhotos)
    .where(eq(campaignPhotos.campaignId, campaignId));

  if (existingPhotos.length >= maxCampaignPhotos) {
    return validationErrorResponse(
      `Una campaña puede tener hasta ${maxCampaignPhotos} imágenes.`,
    );
  }

  const [photo] = await db
    .insert(campaignPhotos)
    .values({ ...result.data, campaignId, id: crypto.randomUUID() })
    .returning();

  return NextResponse.json({ photo }, { status: 201 });
}
