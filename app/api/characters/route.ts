import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { characters, occupationDefinitions, skillDefinitions } from "@/db/schema";
import {
  generateCharacterSheetFromRolls,
  getStartingAttributeValues,
} from "@/lib/character-sheet";
import {
  buildCharacterSkills,
  validateCharacterSkillAllocations,
} from "@/lib/character-skills";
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

  const [occupation] = await db
    .select()
    .from(occupationDefinitions)
    .where(eq(occupationDefinitions.id, result.data.occupationId))
    .limit(1);
  if (!occupation) {
    return validationErrorResponse("Selecciona una ocupación válida.");
  }
  const skillCatalog = await db
    .select()
    .from(skillDefinitions)
    .orderBy(skillDefinitions.sortOrder);
  const startingAttributes = getStartingAttributeValues(result.data.age, result.data.rolls);
  const skillIssue = validateCharacterSkillAllocations(
    occupation.id,
    result.data.skills,
    startingAttributes,
    [occupation],
    skillCatalog,
  );
  if (skillIssue) return validationErrorResponse(skillIssue);

  const { age, rolls, skills, occupationId, ...characterData } = result.data;
  const sheet = generateCharacterSheetFromRolls(age, rolls);
  sheet.skills = buildCharacterSkills(
    occupationId,
    skills,
    startingAttributes,
    [occupation],
    skillCatalog,
  );
  const [character] = await db
    .insert(characters)
    .values({
      ...characterData,
      occupation: occupation.name,
      occupationId: occupation.id,
      photoUrl: characterData.photoUrl || null,
      sheet,
      id: crypto.randomUUID(),
    })
    .returning();

  return NextResponse.json({ character }, { status: 201 });
}
