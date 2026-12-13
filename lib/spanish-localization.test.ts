import assert from "node:assert/strict";
import { test } from "node:test";
import { characterSkillDefinitions } from "./character-skills.ts";
import { occupations } from "./occupations.ts";
import {
  localizeOccupationFormula,
  localizeOccupationName,
  localizeOccupationSkillOption,
  localizeCreditRatingDescription,
  localizeSkillNote,
  localizeSkillName,
  restoreCreditRatingDescription,
  restoreOccupationFormula,
  restoreOccupationName,
  restoreOccupationSkillOption,
  restoreSkillNote,
  restoreSkillName,
} from "./spanish-localization.ts";

test("localizes built-in skill labels while preserving their stored names", () => {
  assert.equal(localizeSkillName("Cthulhu Mythos"), "Mitos de Cthulhu");
  assert.equal(localizeSkillName("Spot Hidden"), "Descubrir");

  for (const skill of characterSkillDefinitions) {
    assert.equal(restoreSkillName(localizeSkillName(skill.name)), skill.name);
  }
});

test("localizes profession labels and skill options without changing their identifiers", () => {
  assert.equal(localizeOccupationName("Programador/Técnico de Coupers [Moderno]"), "Programador/técnico informático [moderno]");
  assert.equal(
    localizeOccupationSkillOption("Computer Use or Library Use"),
    "Informática o Uso de bibliotecas",
  );
  assert.equal(localizeOccupationSkillOption("any other skill"), "Cualquier otra habilidad");
  assert.equal(
    restoreOccupationSkillOption("Informática o Uso de bibliotecas"),
    "Computer Use or Library Use",
  );
  assert.equal(localizeOccupationSkillOption("skill:Fighting"), "Habilidad: Lucha");
  assert.equal(restoreOccupationSkillOption("Habilidad: Lucha"), "skill:Fighting");
  assert.equal(localizeOccupationSkillOption("Fighting"), "Grupo: Lucha");

  for (const occupation of occupations) {
    assert.equal(
      restoreOccupationName(localizeOccupationName(occupation.name)),
      occupation.name,
    );
    for (const option of occupation.skillOptions) {
      assert.equal(
        restoreOccupationSkillOption(localizeOccupationSkillOption(option)),
        option,
      );
    }
  }
});

test("localizes occupation formulas for display and restores them for validation", () => {
  const formula = "EDU2 + (DEX2 or STR2)";
  const localized = localizeOccupationFormula(formula);
  assert.equal(localized, "EDU2 + (DEX2 o STR2)");
  assert.equal(restoreOccupationFormula(localized), formula);
});

test("localizes catalog notes and credit descriptions while preserving stored values", () => {
  assert.equal(localizeSkillNote("Uncommon"), "Poco común");
  assert.equal(restoreSkillNote("Poco común"), "Uncommon");
  assert.equal(localizeCreditRatingDescription("Lower to Middle class"), "Clase baja a clase media");
  assert.equal(restoreCreditRatingDescription("Clase baja a clase media"), "Lower to Middle class");
});
