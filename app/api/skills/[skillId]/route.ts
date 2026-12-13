import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { occupationDefinitions, skillDefinitions } from "@/db/schema";
import {
  invalidJsonResponse,
  skillDefinitionUpdateSchema,
  validationErrorResponse,
} from "@/lib/validation";

function replaceSkillReference(
  options: string[],
  previousName: string,
  nextName: string,
): string[] {
  return options.map((option) => {
    const skillReference = /^skill:(.+)$/i.exec(option.trim());
    if (skillReference) {
      return skillReference[1].trim().toLowerCase() === previousName.toLowerCase()
        ? `skill:${nextName}`
        : option;
    }

    return option
      .split(/\s+or\s+/i)
      .map((item) => (item.trim().toLowerCase() === previousName.toLowerCase() ? nextName : item))
      .join(" or ");
  });
}

function removeSkillReference(options: string[], name: string): string[] {
  return options.flatMap((option) => {
    const skillReference = /^skill:(.+)$/i.exec(option.trim());
    if (skillReference) {
      return skillReference[1].trim().toLowerCase() === name.toLowerCase() ? [] : [option];
    }

    const remaining = option
      .split(/\s+or\s+/i)
      .map((item) => item.trim())
      .filter((item) => item.toLowerCase() !== name.toLowerCase());
    return remaining.length > 0 ? [remaining.join(" or ")] : [];
  });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ skillId: string }> },
) {
  const { skillId } = await params;
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return invalidJsonResponse();
  }

  const result = skillDefinitionUpdateSchema.safeParse(payload);
  if (!result.success) {
    return validationErrorResponse("Los cambios de la habilidad no son válidos.", result.error.issues);
  }

  const [existingSkill] = await db
    .select()
    .from(skillDefinitions)
    .where(eq(skillDefinitions.id, skillId))
    .limit(1);
  if (!existingSkill) {
    return NextResponse.json({ error: "No se encontró la habilidad." }, { status: 404 });
  }

  const nextName = result.data.name ?? existingSkill.name;
  if (nextName !== existingSkill.name) {
    const existingSkills = await db
      .select({ id: skillDefinitions.id, name: skillDefinitions.name })
      .from(skillDefinitions);
    if (
      existingSkills.some(
        (skill) =>
          skill.id !== skillId && skill.name.toLowerCase() === nextName.toLowerCase(),
      )
    ) {
      return NextResponse.json({ error: "Ya existe una habilidad con ese nombre." }, { status: 409 });
    }

    const occupations = await db.select().from(occupationDefinitions);
    for (const occupation of occupations) {
      const skillOptions = replaceSkillReference(
        occupation.skillOptions,
        existingSkill.name,
        nextName,
      );
      if (skillOptions.some((option, index) => option !== occupation.skillOptions[index])) {
        await db
          .update(occupationDefinitions)
          .set({ skillOptions })
          .where(eq(occupationDefinitions.id, occupation.id));
      }
    }
  }

  const [skill] = await db
    .update(skillDefinitions)
    .set(result.data)
    .where(eq(skillDefinitions.id, skillId))
    .returning();
  return NextResponse.json({ skill });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ skillId: string }> },
) {
  const { skillId } = await params;
  const [existingSkill] = await db
    .select()
    .from(skillDefinitions)
    .where(eq(skillDefinitions.id, skillId))
    .limit(1);
  if (!existingSkill) {
    return NextResponse.json({ error: "No se encontró la habilidad." }, { status: 404 });
  }

  const occupations = await db.select().from(occupationDefinitions);
  for (const occupation of occupations) {
    const skillOptions = removeSkillReference(occupation.skillOptions, existingSkill.name);
    if (
      skillOptions.length !== occupation.skillOptions.length ||
      skillOptions.some((option, index) => option !== occupation.skillOptions[index])
    ) {
      await db
        .update(occupationDefinitions)
        .set({ skillOptions })
        .where(eq(occupationDefinitions.id, occupation.id));
    }
  }

  await db.delete(skillDefinitions).where(eq(skillDefinitions.id, skillId));
  return NextResponse.json({ deleted: true });
}
