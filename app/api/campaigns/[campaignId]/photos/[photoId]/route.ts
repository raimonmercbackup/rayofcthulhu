import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { campaignPhotos } from "@/db/schema";
import {
  invalidJsonResponse,
  validationErrorResponse,
  campaignPhotoVisibilitySchema,
} from "@/lib/validation";

export async function PATCH(
  request: Request,
  {
    params,
  }: { params: Promise<{ campaignId: string; photoId: string }> },
) {
  const { campaignId, photoId } = await params;
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return invalidJsonResponse();
  }

  const result = campaignPhotoVisibilitySchema.safeParse(payload);
  if (!result.success) {
    return validationErrorResponse(
      "El estado de visibilidad de la imagen no es válido.",
      result.error.issues,
    );
  }

  const [photo] = await db
    .update(campaignPhotos)
    .set(result.data)
    .where(
      and(
        eq(campaignPhotos.id, photoId),
        eq(campaignPhotos.campaignId, campaignId),
      ),
    )
    .returning();

  if (!photo) {
    return NextResponse.json({ error: "No se encontró la imagen." }, { status: 404 });
  }

  return NextResponse.json({ photo });
}

export async function DELETE(
  _request: Request,
  {
    params,
  }: { params: Promise<{ campaignId: string; photoId: string }> },
) {
  const { campaignId, photoId } = await params;
  const [photo] = await db
    .delete(campaignPhotos)
    .where(
      and(
        eq(campaignPhotos.id, photoId),
        eq(campaignPhotos.campaignId, campaignId),
      ),
    )
    .returning({ id: campaignPhotos.id });

  if (!photo) {
    return NextResponse.json({ error: "No se encontró la imagen." }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}
