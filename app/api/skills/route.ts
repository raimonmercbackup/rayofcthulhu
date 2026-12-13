import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { skillDefinitions } from "@/db/schema";
import {
  invalidJsonResponse,
  skillDefinitionSchema,
  validationErrorResponse,
} from "@/lib/validation";

export async function GET() {
  const skills = await db
    .select()
    .from(skillDefinitions)
    .orderBy(asc(skillDefinitions.sortOrder), asc(skillDefinitions.name));
  return NextResponse.json({ skills });
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return invalidJsonResponse();
  }

  const result = skillDefinitionSchema.safeParse(payload);
  if (!result.success) {
    return validationErrorResponse("Los datos de la habilidad no son válidos.", result.error.issues);
  }

  const existingSkills = await db
    .select({ name: skillDefinitions.name })
    .from(skillDefinitions);
  if (
    existingSkills.some(
      (skill) => skill.name.toLowerCase() === result.data.name.toLowerCase(),
    )
  ) {
    return NextResponse.json({ error: "Ya existe una habilidad con ese nombre." }, { status: 409 });
  }

  const currentSkills = await db
    .select({ sortOrder: skillDefinitions.sortOrder })
    .from(skillDefinitions);
  const sortOrder = currentSkills.reduce(
    (maximum, skill) => Math.max(maximum, skill.sortOrder),
    -1,
  ) + 1;
  const [skill] = await db
    .insert(skillDefinitions)
    .values({ ...result.data, id: crypto.randomUUID(), sortOrder })
    .returning();
  return NextResponse.json({ skill }, { status: 201 });
}
