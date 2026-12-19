"use client";

import { useEffect, useState } from "react";
import {
  getCharacterSkillBudgets,
  getCreditRatingRange,
  getOccupationLabel,
  getOccupationSkillOptions,
  getSkillDefinition,
  type CharacterSkillDefinition,
} from "@/lib/character-skills";
import {
  getStartingAttributeValues,
  type CharacterAttributeKey,
  type CharacterAttributeRolls,
  type CharacterSkillAllocation,
  type DiceRoll,
} from "@/lib/character-sheet";
import type { OccupationDefinition } from "@/lib/occupations";
import { hasAllCharacterAttributeRolls } from "@/components/character-attribute-dice";
import { errorMessage, requestJson } from "@/lib/client-api";
import {
  localizeCreditRatingDescription,
  localizeSkillName,
} from "@/lib/spanish-localization";

export interface CharacterSkillDraft extends CharacterSkillAllocation {
  occupationSelected: boolean;
  personalInterestSelected: boolean;
}

export interface CharacterSkillsSelection {
  occupation: string;
  skills: CharacterSkillDraft[];
}

export const emptyCharacterSkillsSelection: CharacterSkillsSelection = {
  occupation: "",
  skills: [],
};

function getSkillKey(name: string, specialization: string) {
  return `${name.toLowerCase()}|${specialization.trim().toLowerCase()}`;
}

function getSkillLabel(name: string, specialization: string) {
  const localizedName = localizeSkillName(name);
  return specialization ? `${localizedName} (${specialization})` : localizedName;
}

export function serializeCharacterSkills(skills: CharacterSkillDraft[]) {
  const merged = new Map<string, CharacterSkillAllocation>();
  for (const skill of skills) {
    const key = getSkillKey(skill.name, skill.specialization);
    const current = merged.get(key) ?? {
      name: skill.name,
      specialization: skill.specialization.trim(),
      occupationPoints: 0,
      personalInterestPoints: 0,
    };
    current.occupationPoints += skill.occupationPoints;
    current.personalInterestPoints += skill.personalInterestPoints;
    merged.set(key, current);
  }
  return [...merged.values()].filter(
    (skill) => skill.occupationPoints + skill.personalInterestPoints > 0,
  );
}

export function CharacterSkillsBuilder({
  age,
  rolls,
  value,
  onChange,
}: {
  age: number;
  rolls: Partial<Record<CharacterAttributeKey, DiceRoll[]>>;
  value: CharacterSkillsSelection;
  onChange: (selection: CharacterSkillsSelection) => void;
}) {
  const [occupationSkillName, setOccupationSkillName] = useState("");
  const [occupationSpecialization, setOccupationSpecialization] = useState("");
  const [personalSkillName, setPersonalSkillName] = useState("");
  const [personalSpecialization, setPersonalSpecialization] = useState("");
  const [availableSkills, setAvailableSkills] = useState<CharacterSkillDefinition[]>([]);
  const [availableOccupations, setAvailableOccupations] = useState<OccupationDefinition[]>([]);
  const [catalogError, setCatalogError] = useState("");
  const [catalogLoading, setCatalogLoading] = useState(true);
  const allAttributesRolled = hasAllCharacterAttributeRolls(rolls);
  const attributes =
    allAttributesRolled && rolls
      ? getStartingAttributeValues(age, rolls as CharacterAttributeRolls)
      : null;
  const occupation = availableOccupations.find((item) => item.id === value.occupation);
  const budgets =
    occupation && attributes
      ? getCharacterSkillBudgets(occupation.id, attributes, availableOccupations)
      : { occupation: 0, personalInterest: 0 };
  const creditRatingRange = occupation ? getCreditRatingRange(occupation) : null;
  const availableOccupationSkills = occupation
    ? getOccupationSkillOptions(occupation, availableSkills)
    : [];
  const personalSkillKeys = new Set(
    value.skills
      .filter((skill) => skill.personalInterestSelected)
      .map((skill) => getSkillKey(skill.name, skill.specialization)),
  );
  const occupationSkillKeys = new Set(
    value.skills
      .filter((skill) => skill.occupationSelected)
      .map((skill) => getSkillKey(skill.name, skill.specialization)),
  );
  const occupationPointsUsed = value.skills.reduce(
    (total, skill) => total + skill.occupationPoints,
    0,
  );
  const personalInterestPointsUsed = value.skills.reduce(
    (total, skill) => total + skill.personalInterestPoints,
    0,
  );
  const budgetExceeded =
    occupationPointsUsed > budgets.occupation ||
    personalInterestPointsUsed > budgets.personalInterest;
  const selectedOccupationSkill = getSkillDefinition(occupationSkillName, availableSkills);
  const selectedPersonalSkill = getSkillDefinition(personalSkillName, availableSkills);

  function chooseOccupation(name: string) {
    const selected = availableOccupations.find((item) => item.id === name);
    const range = selected ? getCreditRatingRange(selected) : null;
    const creditBase = getSkillDefinition("Credit Rating", availableSkills)?.baseValue ?? 0;
    const creditPoints = range ? Math.max(0, range.minimum - creditBase) : 0;
    const skills: CharacterSkillDraft[] =
      selected && range && creditPoints > 0
        ? [
            {
              name: "Credit Rating",
              specialization: "",
              occupationPoints: creditPoints,
              personalInterestPoints: 0,
              occupationSelected: true,
              personalInterestSelected: false,
            },
          ]
        : [];
    onChange({ occupation: name, skills });
    setOccupationSkillName("");
    setOccupationSpecialization("");
  }

  function addSkill(
    name: string,
    specialization: string,
    group: "occupation" | "personal",
  ) {
    const definition = getSkillDefinition(name, availableSkills);
    const normalizedSpecialization = specialization.trim();
    if (!definition || (definition.requiresSpecialization && !normalizedSpecialization)) return;

    const key = getSkillKey(name, normalizedSpecialization);
    const existing = value.skills.find(
      (skill) => getSkillKey(skill.name, skill.specialization) === key,
    );
    if (
      existing &&
      ((group === "occupation" && existing.personalInterestSelected) ||
        (group === "personal" && existing.occupationSelected))
    ) {
      return;
    }
    const nextSkills = existing
      ? value.skills.map((skill) =>
          getSkillKey(skill.name, skill.specialization) === key
            ? {
                ...skill,
                occupationSelected:
                  group === "occupation" ? true : skill.occupationSelected,
                personalInterestSelected:
                  group === "personal" ? true : skill.personalInterestSelected,
              }
            : skill,
        )
      : [
          ...value.skills,
          {
            name,
            specialization: normalizedSpecialization,
            occupationPoints: 0,
            personalInterestPoints: 0,
            occupationSelected: group === "occupation",
            personalInterestSelected: group === "personal",
          },
        ];
    onChange({ ...value, skills: nextSkills });
    if (group === "occupation") {
      setOccupationSkillName("");
      setOccupationSpecialization("");
    } else {
      setPersonalSkillName("");
      setPersonalSpecialization("");
    }
  }

  function updateSkill(
    skill: CharacterSkillDraft,
    group: "occupation" | "personal",
    points: number,
  ) {
    const key = getSkillKey(skill.name, skill.specialization);
    onChange({
      ...value,
      skills: value.skills.map((current) =>
        getSkillKey(current.name, current.specialization) === key
          ? {
              ...current,
              ...(group === "occupation"
                ? { occupationPoints: points }
                : { personalInterestPoints: points }),
            }
          : current,
      ),
    });
  }

  function removeSkillFromGroup(skill: CharacterSkillDraft, group: "occupation" | "personal") {
    const key = getSkillKey(skill.name, skill.specialization);
    onChange({
      ...value,
      skills: value.skills
        .map((current) =>
          getSkillKey(current.name, current.specialization) === key
            ? group === "occupation"
              ? { ...current, occupationPoints: 0, occupationSelected: false }
              : { ...current, personalInterestPoints: 0, personalInterestSelected: false }
            : current,
        )
        .filter((current) => current.occupationSelected || current.personalInterestSelected),
    });
  }

  function getPointInputMaximum(
    skill: CharacterSkillDraft,
    group: "occupation" | "personal",
  ) {
    const currentPoints =
      group === "occupation" ? skill.occupationPoints : skill.personalInterestPoints;
    const usedByOthers =
      group === "occupation"
        ? occupationPointsUsed - currentPoints
        : personalInterestPointsUsed - currentPoints;
    const budget = group === "occupation" ? budgets.occupation : budgets.personalInterest;
    const skillDefinition = getSkillDefinition(skill.name, availableSkills);
    const skillMaximum = 99 - (skillDefinition?.baseValue ?? 99);
    const creditMaximum =
      group === "occupation" && skill.name === "Credit Rating"
        ? (creditRatingRange?.maximum ?? 99) - (skillDefinition?.baseValue ?? 0)
        : 99;
    return Math.max(currentPoints, Math.min(skillMaximum, creditMaximum, budget - usedByOthers));
  }

  function renderSkillInput(skill: CharacterSkillDraft, group: "occupation" | "personal") {
    const points =
      group === "occupation" ? skill.occupationPoints : skill.personalInterestPoints;
    const pool = group === "occupation" ? budgets.occupation : budgets.personalInterest;
    const max = getPointInputMaximum(skill, group);
    return (
      <label className="grid gap-1 text-xs text-muted-foreground" key={group}>
        {group === "occupation" ? "Puntos de ocupación" : "Puntos de interés personal"}
        <input
          aria-label={`${group === "occupation" ? "Puntos de ocupación" : "Puntos de interés personal"} para ${getSkillLabel(skill.name, skill.specialization)}`}
          className="h-10 w-24 rounded-md border border-white/15 bg-background px-2 text-sm text-foreground"
          max={max}
          min={
            group === "occupation" && skill.name === "Credit Rating"
              ? Math.max(
                  0,
                  (creditRatingRange?.minimum ?? 0) -
                    (getSkillDefinition(skill.name, availableSkills)?.baseValue ?? 0),
                )
              : 0
          }
          onChange={(event) => {
            const parsed = Number(event.target.value);
            if (Number.isInteger(parsed) && parsed >= 0 && parsed <= max) {
              updateSkill(skill, group, parsed);
            }
          }}
          step={1}
          type="number"
          value={points}
        />
        <span className="sr-only">de {pool} puntos disponibles</span>
      </label>
    );
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      requestJson<{ skills: CharacterSkillDefinition[] }>("/api/skills"),
      requestJson<{ occupations: OccupationDefinition[] }>("/api/occupations"),
    ])
      .then(([skillResult, occupationResult]) => {
        if (!active) return;
        setAvailableSkills(skillResult.skills);
        setAvailableOccupations(occupationResult.occupations);
      })
      .catch((cause: unknown) => {
        if (active) setCatalogError(errorMessage(cause));
      })
      .finally(() => {
        if (active) setCatalogLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="grid gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-4 sm:p-5">
      <div>
        <h2 className="font-heading text-2xl">Ocupación y habilidades</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Reparte los puntos entre las habilidades disponibles. Las que no mejores conservarán su
          valor base y no aparecerán en la ficha.
        </p>
      </div>

      <label className="grid gap-2 text-sm">
        Ocupación
        <select
          className="h-11 rounded-md border border-white/15 bg-background px-3 text-foreground"
          disabled={catalogLoading || Boolean(catalogError)}
          onChange={(event) => chooseOccupation(event.target.value)}
          required
          value={value.occupation}
        >
          <option value="">Selecciona una ocupación</option>
          {availableOccupations.map((item) => (
            <option key={item.id} translate="no" value={item.id}>
              {getOccupationLabel(item.id, availableOccupations)}
            </option>
          ))}
        </select>
      </label>

      {catalogLoading && (
        <p className="text-sm text-muted-foreground">Cargando habilidades y ocupaciones…</p>
      )}
      {catalogError && (
        <p className="text-sm text-red-300" role="alert">
          No se pudieron cargar las habilidades y ocupaciones: {catalogError}
        </p>
      )}

      {occupation && (
        <div className="grid gap-2 border border-white/10 bg-black/10 p-3 text-sm sm:grid-cols-2">
          <p>
            <span className="text-muted-foreground">Crédito: </span>
            {localizeCreditRatingDescription(occupation.creditRating)}
          </p>
          <p>
            <span className="text-muted-foreground">Fórmula: </span>
            {occupation.skillPointsFormula}
          </p>
          {creditRatingRange && (
            <p className="text-xs text-muted-foreground sm:col-span-2">
              Crédito Rating se añade automáticamente con el mínimo del rango. Puedes ajustar su
              valor en los puntos de ocupación asignados.
            </p>
          )}
        </div>
      )}

      {!attributes ? (
        <p className="text-sm text-muted-foreground">
          Tira primero los dados de características para calcular los puntos disponibles.
        </p>
      ) : (
        <>
          <section className="grid gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-semibold">Habilidades de ocupación</h3>
              <p className="text-sm text-muted-foreground">
                {occupationPointsUsed} / {budgets.occupation} puntos
              </p>
            </div>
            <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
              <select
                aria-label="Habilidad de ocupación"
                className="h-11 min-w-0 rounded-md border border-white/15 bg-background px-3 text-foreground"
                disabled={!occupation}
                onChange={(event) => setOccupationSkillName(event.target.value)}
                value={occupationSkillName}
              >
                <option value="">Selecciona una habilidad de ocupación</option>
                {availableOccupationSkills
                  .filter((name) => !personalSkillKeys.has(getSkillKey(name, "")))
                  .map((name) => (
                  <option key={name} translate="no" value={name}>
                    {name === "Credit Rating" && creditRatingRange
                      ? `${localizeSkillName(name)} (${creditRatingRange.minimum}–${creditRatingRange.maximum})`
                      : localizeSkillName(name)}
                  </option>
                  ))}
              </select>
              <button
                className="h-11 rounded-md border border-white/15 px-4 text-sm hover:bg-white/5 disabled:opacity-50"
                disabled={!occupationSkillName}
                onClick={() =>
                  addSkill(occupationSkillName, occupationSpecialization, "occupation")
                }
                type="button"
              >
                Añadir habilidad
              </button>
            </div>
            {selectedOccupationSkill?.requiresSpecialization && (
              <input
                aria-label="Especialidad de la habilidad de ocupación"
                className="h-11 rounded-md border border-white/15 bg-background px-3 text-foreground"
                maxLength={80}
                onChange={(event) => setOccupationSpecialization(event.target.value)}
                placeholder="Escribe la especialidad"
                value={occupationSpecialization}
              />
            )}
          </section>

          <section className="grid gap-3 border-t border-white/10 pt-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-semibold">Puntos de interés personal</h3>
              <p className="text-sm text-muted-foreground">
                {personalInterestPointsUsed} / {budgets.personalInterest} puntos
              </p>
            </div>
            <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
              <select
                aria-label="Habilidad de interés personal"
                className="h-11 min-w-0 rounded-md border border-white/15 bg-background px-3 text-foreground"
                onChange={(event) => setPersonalSkillName(event.target.value)}
                value={personalSkillName}
              >
                <option value="">Selecciona cualquier habilidad</option>
                {availableSkills
                  .filter(({ name }) => !occupationSkillKeys.has(getSkillKey(name, "")))
                  .map(({ name }) => (
                    <option key={name} translate="no" value={name}>
                      {localizeSkillName(name)}
                    </option>
                  ))}
              </select>
              <button
                className="h-11 rounded-md border border-white/15 px-4 text-sm hover:bg-white/5 disabled:opacity-50"
                disabled={!personalSkillName}
                onClick={() =>
                  addSkill(personalSkillName, personalSpecialization, "personal")
                }
                type="button"
              >
                Añadir habilidad
              </button>
            </div>
            {selectedPersonalSkill?.requiresSpecialization && (
              <input
                aria-label="Especialidad de la habilidad de interés personal"
                className="h-11 rounded-md border border-white/15 bg-background px-3 text-foreground"
                maxLength={80}
                onChange={(event) => setPersonalSpecialization(event.target.value)}
                placeholder="Escribe la especialidad"
                value={personalSpecialization}
              />
            )}
          </section>

          {value.skills.length > 0 && (
            <div className="grid gap-3 border-t border-white/10 pt-4">
              <h3 className="font-semibold">Puntos asignados</h3>
              {value.skills.map((skill) => (
                <article
                  className="grid gap-3 border border-white/10 bg-black/10 p-3 sm:grid-cols-[minmax(0,1fr)_auto]"
                  key={getSkillKey(skill.name, skill.specialization)}
                >
                  <div className="self-center">
                    <p className="font-medium" translate="no">
                      {getSkillLabel(skill.name, skill.specialization)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Base {getSkillDefinition(skill.name, availableSkills)?.baseValue ?? 0}%
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <p className="self-center font-mono text-lg">
                      {((getSkillDefinition(skill.name, availableSkills)?.baseValue ?? 0) +
                        skill.occupationPoints +
                        skill.personalInterestPoints)}%
                    </p>
                    {skill.occupationSelected && (
                      <div className="flex items-end gap-2">
                        {renderSkillInput(skill, "occupation")}
                        <button
                          aria-label={`Quitar ${getSkillLabel(skill.name, skill.specialization)} de habilidades de ocupación`}
                          className="mb-1 size-10 text-muted-foreground hover:text-foreground"
                          onClick={() => removeSkillFromGroup(skill, "occupation")}
                          type="button"
                        >
                          ×
                        </button>
                      </div>
                    )}
                    {skill.personalInterestSelected && (
                      <div className="flex items-end gap-2">
                        {renderSkillInput(skill, "personal")}
                        <button
                          aria-label={`Quitar ${getSkillLabel(skill.name, skill.specialization)} de interés personal`}
                          className="mb-1 size-10 text-muted-foreground hover:text-foreground"
                          onClick={() => removeSkillFromGroup(skill, "personal")}
                          type="button"
                        >
                          ×
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

          {budgetExceeded && (
            <p className="text-sm text-red-300" role="alert">
              Reduce los puntos asignados para ajustarlos a los máximos disponibles.
            </p>
          )}
        </>
      )}
    </section>
  );
}
