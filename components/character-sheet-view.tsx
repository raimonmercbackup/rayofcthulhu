import {
  characterAttributeKeys,
  characterAttributeLabels,
  type CharacterAttributeKey,
  type CharacterCurrentKey,
  type CharacterSheet,
} from "@/lib/character-sheet";
import type { CharacterSkillDefinition } from "@/lib/character-skills";
import { localizeSkillName, localizeSkillNote } from "@/lib/spanish-localization";

export function CharacterSheetView({
  sheet,
  compact = false,
  defaultSkills,
  defaultSkillsError = "",
  defaultSkillsLoading = false,
  onAttributeChange,
  onCurrentChange,
}: {
  sheet: CharacterSheet | null;
  compact?: boolean;
  defaultSkills?: readonly CharacterSkillDefinition[];
  defaultSkillsError?: string;
  defaultSkillsLoading?: boolean;
  onAttributeChange?: (key: CharacterAttributeKey, value: number) => void;
  onCurrentChange?: (key: CharacterCurrentKey, value: number) => void;
}) {
  const skillDefaults = defaultSkills ?? [];
  const showDefaultSkills = defaultSkills !== undefined;

  if (!sheet) {
    return (
      <p className="text-sm text-muted-foreground">
        Este personaje todavía no tiene una ficha de características.
      </p>
    );
  }

  const canChangeAttribute = Boolean(onAttributeChange);

  return (
    <div className={`grid gap-5 ${compact ? "mt-6" : ""}`}>
      <section className="document-surface p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className={`${compact ? "font-mono" : "font-heading"} text-2xl`}>
            Características
          </h3>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {characterAttributeKeys.map((key) => {
            const attribute = sheet.attributes[key];
            return (
              <article className="border border-black/15 bg-white/30 p-3" key={key}>
                <h4 className="font-medium">{characterAttributeLabels[key]}</h4>
                <dl
                  className={`mt-2 grid gap-2 font-mono ${
                    canChangeAttribute ? "grid-cols-2" : "grid-cols-3"
                  }`}
                >
                  <div
                    className={
                      canChangeAttribute
                        ? "col-span-2 flex items-center justify-between gap-2"
                        : ""
                    }
                  >
                    <dt className="text-[0.65rem] text-black/65">Normal</dt>
                    <dd className={`${canChangeAttribute ? "" : "mt-1"} text-lg font-semibold`}>
                      {onAttributeChange ? (
                        <NumericStepper
                          label={characterAttributeLabels[key]}
                          max={99}
                          min={1}
                          onChange={(value) => onAttributeChange(key, value)}
                          value={attribute.value}
                        />
                      ) : (
                        attribute.value
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[0.65rem] text-black/65">Difícil ½</dt>
                    <dd className="text-lg font-semibold">{attribute.half}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.65rem] text-black/65">Extremo ⅕</dt>
                    <dd className="text-lg font-semibold">{attribute.fifth}</dd>
                  </div>
                </dl>
              </article>
            );
          })}
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <CurrentValue
          current={sheet.derived.hitPoints.current}
          label="Puntos de vida"
          maximum={sheet.derived.hitPoints.maximum}
          onChange={onCurrentChange ? (value) => onCurrentChange("hitPoints", value) : undefined}
        />
        <CurrentValue
          current={sheet.derived.sanity.current}
          label="Cordura"
          maximum={sheet.derived.sanity.maximum}
          onChange={onCurrentChange ? (value) => onCurrentChange("sanity", value) : undefined}
        />
        <CurrentValue
          current={sheet.derived.magicPoints.current}
          label="Puntos de magia"
          maximum={sheet.derived.magicPoints.maximum}
          onChange={onCurrentChange ? (value) => onCurrentChange("magicPoints", value) : undefined}
        />
        <CurrentValue
          current={sheet.derived.luck.current}
          label="Suerte actual"
          maximum={sheet.derived.luck.maximum}
          onChange={onCurrentChange ? (value) => onCurrentChange("luck", value) : undefined}
        />
        <DerivedValue
          label="Esquivar"
          value={`${sheet.derived.dodge.value} · ½ ${sheet.derived.dodge.half} · ⅕ ${sheet.derived.dodge.fifth}`}
        />
        <DerivedValue
          label="Movimiento"
          value={`${sheet.derived.movement.value} / ${sheet.derived.movement.maximum}`}
        />
        <DerivedValue label="Bonificación al daño" value={sheet.derived.damageBonus} />
        <DerivedValue label="Build" value={String(sheet.derived.build)} />
      </section>

      {(sheet.skills?.length > 0 || showDefaultSkills) && (
        <section className="document-surface p-4 sm:p-5">
          {sheet.skills?.length > 0 && (
            <>
              <div className="mb-4">
                <h3 className={`${compact ? "font-mono" : "font-heading"} text-2xl`}>
                  Habilidades mejoradas
                </h3>
                <p className="mt-1 text-sm text-black/65">
                  Tus habilidades personalizadas aparecen primero.
                </p>
              </div>
              <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {sheet.skills.map((skill) => (
                  <li
                    className="flex items-center justify-between gap-3 border border-black/15 bg-white/30 p-3"
                    key={`${skill.name}:${skill.specialization}`}
                  >
                    <span>
                      {localizeSkillName(skill.name)}
                      {skill.specialization ? ` (${skill.specialization})` : ""}
                      <span className="mt-1 block text-xs text-black/60">
                        Base {skill.baseValue}% · +{skill.occupationPoints} ocupación · +
                        {skill.personalInterestPoints} interés
                        {skill.notes ? ` · ${localizeSkillNote(skill.notes)}` : ""}
                      </span>
                    </span>
                    <strong className="font-mono text-lg">{skill.value}%</strong>
                  </li>
                ))}
              </ul>
            </>
          )}
          {showDefaultSkills && (
            <details className="mt-4 border-t border-black/15 pt-4">
              <summary className="cursor-pointer font-semibold">
                Valores base de todas las habilidades ({skillDefaults.length})
              </summary>
              {defaultSkillsLoading ? (
                <p className="mt-3 text-sm text-black/65">Cargando valores base…</p>
              ) : defaultSkillsError ? (
                <p className="mt-3 text-sm text-red-700" role="alert">
                  No se pudieron cargar los valores base: {defaultSkillsError}
                </p>
              ) : (
                <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {skillDefaults.map((skill) => (
                    <li
                      className="flex items-center justify-between gap-3 border border-black/15 bg-white/30 p-3"
                      key={skill.name}
                    >
                      <span>
                        {localizeSkillName(skill.name)}
                        {skill.notes && (
                          <span className="mt-1 block text-xs text-black/60">
                            {localizeSkillNote(skill.notes)}
                          </span>
                        )}
                      </span>
                      <strong className="font-mono text-lg">{skill.baseValue}%</strong>
                    </li>
                  ))}
                </ul>
              )}
            </details>
          )}
        </section>
      )}
    </div>
  );
}

function CurrentValue({
  current,
  label,
  maximum,
  onChange,
}: {
  current: number;
  label: string;
  maximum: number;
  onChange?: (value: number) => void;
}) {
  return (
    <div className="border border-border bg-card px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-mono text-lg">
        {onChange ? (
          <span className="flex items-center gap-2">
            <NumericStepper
              label={label}
              max={maximum}
              min={0}
              onChange={onChange}
              value={current}
            />
            <span className="text-sm text-muted-foreground">/ {maximum}</span>
          </span>
        ) : (
          `${current} / ${maximum}`
        )}
      </p>
    </div>
  );
}

function NumericStepper({
  label,
  min,
  max,
  onChange,
  value,
}: {
  label: string;
  min: number;
  max: number;
  onChange: (value: number) => void;
  value: number;
}) {
  return (
    <span className="inline-flex items-center gap-1">
      <button
        aria-label={`Disminuir ${label}`}
        className="grid size-11 touch-manipulation place-items-center border-0 bg-transparent p-0 text-lg leading-none hover:text-primary disabled:opacity-40"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        type="button"
      >
        −
      </button>
      <span aria-live="polite" className="min-w-7 text-center">
        {value}
      </span>
      <button
        aria-label={`Aumentar ${label}`}
        className="grid size-11 touch-manipulation place-items-center border-0 bg-transparent p-0 text-lg leading-none hover:text-primary disabled:opacity-40"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        type="button"
      >
        +
      </button>
    </span>
  );
}

function DerivedValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-border bg-card px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-mono text-lg">{value}</p>
    </div>
  );
}
