import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { characters } from "@/db/schema";
import {
  characterSchema,
  invalidJsonResponse,
  validationErrorResponse,
} from "@/lib/validation";

export async function GET() {
  const records = await db.select().from(characters).orderBy(desc(characters.createdAt));
  return NextResponse.json({ characters: records });
}

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return invalidJsonResponse();
  }

  const result = characterSchema.safeParse(payload);

  if (!result.success) {
    return validationErrorResponse(
      "Los datos del personaje no son válidos.",
      result.error.issues,
    );
  }

  const [character] = await db
    .insert(characters)
    .values({
      ...result.data,
      photoUrl: result.data.photoUrl || null,
      id: crypto.randomUUID(),
    })
    .returning();

  return NextResponse.json({ character }, { status: 201 });
}
