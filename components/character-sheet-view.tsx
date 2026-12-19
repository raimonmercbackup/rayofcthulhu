import { useState } from "react";
import {
  classifyD100Check,
  characterAttributeKeys,
  characterAttributeLabels,
  getD100LuckCost,
  getD100LuckUpgradeOutcomes,
  type CharacterAttributeKey,
  type CharacterCurrentKey,
  type CharacterSheet,
  type D100CheckOutcome,
  type D100LuckUpgradeOutcome,
  type DiceRoll,
} from "@/lib/character-sheet";
import type { CharacterSkillDefinition } from "@/lib/character-skills";
import { localizeSkillName, localizeSkillNote } from "@/lib/spanish-localization";
import { DieRollButton } from "@/components/dice-roller";

export function CharacterSheetView({
  sheet,
  compact = false,
  defaultSkills,
  defaultSkillsError = "",
  defaultSkillsLoading = false,
  showSkillCheckDice = false,
  onAttributeChange,
  onCurrentChange,
}: {
  sheet: CharacterSheet | null;
  compact?: boolean;
  defaultSkills?: readonly CharacterSkillDefinition[];
  defaultSkillsError?: string;
  defaultSkillsLoading?: boolean;
  showSkillCheckDice?: boolean;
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

  const currentLuck = sheet.derived.luck.current;
  const spendLuck = onCurrentChange
    ? (amount: number) => onCurrentChange("luck", currentLuck - amount)
    : undefined;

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
              <article className="border border-black/15 bg-white/60 p-3" key={key}>
                <h4 className="font-medium">{characterAttributeLabels[key]}</h4>
                <dl className="mt-2 grid min-h-36 grid-cols-[minmax(7rem,1.3fr)_minmax(3.75rem,1fr)_minmax(2.5rem,.8fr)] grid-rows-[minmax(4.5rem,1fr)_minmax(4.5rem,1fr)] items-stretch gap-x-2 font-mono">
                  <div className="row-span-2 flex h-full flex-col items-center justify-evenly">
                    <dt className="text-[0.65rem] text-black/65">Normal</dt>
                    <dd className="relative flex h-11 w-full items-center justify-center text-2xl font-semibold">
                      {onAttributeChange && (
                        <>
                          <button
                            aria-label={`Disminuir ${characterAttributeLabels[key]}`}
                            className="absolute left-0 grid size-11 touch-manipulation place-items-center border-0 bg-transparent p-0 text-lg leading-none text-black/60 hover:text-black disabled:opacity-40"
                            disabled={attribute.value <= 1}
                            onClick={() => onAttributeChange(key, attribute.value - 1)}
                            type="button"
                          >
                            −
                          </button>
                          <button
                            aria-label={`Aumentar ${characterAttributeLabels[key]}`}
                            className="absolute right-0 grid size-11 touch-manipulation place-items-center border-0 bg-transparent p-0 text-lg leading-none text-black/60 hover:text-black disabled:opacity-40"
                            disabled={attribute.value >= 99}
                            onClick={() => onAttributeChange(key, attribute.value + 1)}
                            type="button"
                          >
                            +
                          </button>
                        </>
                      )}
                      <span aria-live={onAttributeChange ? "polite" : undefined}>
                        {attribute.value}
                      </span>
                    </dd>
                  </div>
                  <div className="col-start-2 row-start-1 flex flex-col justify-center">
                    <dt className="whitespace-nowrap text-[0.65rem] text-black/65">Difícil ½</dt>
                    <dd className="text-xl font-semibold">{attribute.half}</dd>
                  </div>
                  <div className="col-start-2 row-start-2 flex flex-col justify-center">
                    <dt className="whitespace-nowrap text-[0.65rem] text-black/65">Extremo ⅕</dt>
                    <dd className="text-xl font-semibold">{attribute.fifth}</dd>
                  </div>
                  <div className="col-start-3 row-span-2 flex items-center justify-center">
                    {showSkillCheckDice && (
                      <D100RollButton
                        currentLuck={currentLuck}
                        onSpendLuck={spendLuck}
                        targetValue={attribute.value}
                      />
                    )}
                  </div>
                </dl>
              </article>
            );
          })}
        </div>
      </section>

      <section className="document-surface grid gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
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
          currentLuck={currentLuck}
          onSpendLuck={spendLuck}
          showDiceCheck={showSkillCheckDice}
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
          currentLuck={currentLuck}
          onSpendLuck={spendLuck}
          showDiceCheck={showSkillCheckDice}
        />
        <DerivedValue
          label="Esquivar"
          value={`${sheet.derived.dodge.value} · ½ ${sheet.derived.dodge.half} · ⅕ ${sheet.derived.dodge.fifth}`}
          showDiceCheck={showSkillCheckDice}
          currentLuck={currentLuck}
          onSpendLuck={spendLuck}
          targetValue={sheet.derived.dodge.value}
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
                    className="flex items-center gap-3 border border-black/15 bg-white/60 p-3"
                    key={`${skill.name}:${skill.specialization}`}
                  >
                    <span className="min-w-0 flex-1">
                      <span translate="no">
                        {localizeSkillName(skill.name)}
                        {skill.specialization ? ` (${skill.specialization})` : ""}
                      </span>
                      <span className="mt-1 block text-xs text-black/60">
                        Base <span translate="no">{skill.baseValue}%</span> · +
                        <span translate="no">{skill.occupationPoints}</span> ocupación · +
                        <span translate="no">{skill.personalInterestPoints}</span> interés
                        {skill.notes && <span translate="no"> · {localizeSkillNote(skill.notes)}</span>}
                      </span>
                    </span>
                    <strong className="shrink-0 font-mono text-lg">{skill.value}%</strong>
                    {showSkillCheckDice && (
                      <div className="ml-auto shrink-0">
                        <D100RollButton
                          currentLuck={currentLuck}
                          onSpendLuck={spendLuck}
                          targetValue={skill.value}
                        />
                      </div>
                    )}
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
                      className="flex items-center gap-3 border border-black/15 bg-white/60 p-3"
                      key={skill.name}
                    >
                      <span className="min-w-0 flex-1">
                        <span translate="no">
                          {localizeSkillName(skill.name)}
                          {skill.notes && (
                            <span className="mt-1 block text-xs text-black/60">
                              {localizeSkillNote(skill.notes)}
                            </span>
                          )}
                        </span>
                      </span>
                      <strong className="shrink-0 font-mono text-lg">{skill.baseValue}%</strong>
                      {showSkillCheckDice && (
                        <div className="ml-auto shrink-0">
                          <D100RollButton
                            currentLuck={currentLuck}
                            onSpendLuck={spendLuck}
                            targetValue={skill.baseValue}
                          />
                        </div>
                      )}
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
  currentLuck,
  label,
  maximum,
  onSpendLuck,
  onChange,
  showDiceCheck = false,
}: {
  current: number;
  currentLuck?: number;
  label: string;
  maximum: number;
  onSpendLuck?: (amount: number) => void;
  onChange?: (value: number) => void;
  showDiceCheck?: boolean;
}) {
  return (
    <div className="border border-black/15 bg-white/60 px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="mt-1 flex w-full items-center gap-2 font-mono text-lg">
        {onChange || showDiceCheck ? (
          onChange ? (
            <>
              <NumericStepper
                label={label}
                max={maximum}
                min={0}
                onChange={onChange}
                value={current}
              />
              <span className="text-sm text-muted-foreground">/ {maximum}</span>
            </>
          ) : (
            <span className="shrink-0">{current} / {maximum}</span>
          )
        ) : `${current} / ${maximum}`}
        {showDiceCheck && currentLuck !== undefined && (
          <div className="ml-auto shrink-0">
            <D100RollButton
              currentLuck={currentLuck}
              onSpendLuck={onSpendLuck}
              targetValue={current}
            />
          </div>
        )}
      </div>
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

function DerivedValue({
  currentLuck,
  label,
  onSpendLuck,
  value,
  showDiceCheck = false,
  targetValue,
}: {
  currentLuck?: number;
  label: string;
  onSpendLuck?: (amount: number) => void;
  value: string;
  showDiceCheck?: boolean;
  targetValue?: number;
}) {
  return (
    <div className="border border-black/15 bg-white/60 px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="mt-1 flex w-full items-center justify-between gap-2 font-mono text-lg">
        <span className="min-w-0">{value}</span>
        {showDiceCheck && currentLuck !== undefined && targetValue !== undefined && (
          <div className="ml-auto shrink-0">
            <D100RollButton
              currentLuck={currentLuck}
              onSpendLuck={onSpendLuck}
              targetValue={targetValue}
            />
          </div>
        )}
      </div>
    </div>
  );
}

const d100OutcomePresentation: Record<D100CheckOutcome, { label: string; className: string }> = {
  fumble: { label: "PIFIA", className: "border-red-950 bg-red-900 text-white" },
  failure: { label: "FALLO", className: "border-red-700 bg-red-100 text-red-950" },
  normal: { label: "NORMAL", className: "border-emerald-700 bg-emerald-100 text-emerald-950" },
  hard: { label: "DIFÍCIL", className: "border-emerald-700 bg-emerald-300 text-emerald-950" },
  extreme: { label: "EXTREMO", className: "border-emerald-950 bg-emerald-700 text-white" },
  critical: { label: "CRÍTICO", className: "border-emerald-300 bg-emerald-950 text-white" },
};

function D100RollButton({
  currentLuck,
  onSpendLuck,
  targetValue,
}: {
  currentLuck: number;
  onSpendLuck?: (amount: number) => void;
  targetValue: number;
}) {
  const [outcome, setOutcome] = useState<D100CheckOutcome | null>(null);
  const [rollValue, setRollValue] = useState<number | null>(null);
  const [luckSpent, setLuckSpent] = useState(false);
  const [tooltipDismissed, setTooltipDismissed] = useState(false);
  const [luckDialogOpen, setLuckDialogOpen] = useState(false);
  const [desiredOutcome, setDesiredOutcome] = useState<D100LuckUpgradeOutcome | null>(null);
  const presentation = outcome ? d100OutcomePresentation[outcome] : null;
  const upgradeOptions = outcome ? getD100LuckUpgradeOutcomes(outcome, targetValue) : [];
  const selectedUpgrade =
    desiredOutcome && upgradeOptions.includes(desiredOutcome) ? desiredOutcome : null;
  const luckCost =
    rollValue !== null && selectedUpgrade !== null
      ? getD100LuckCost(rollValue, targetValue, selectedUpgrade)
      : null;
  const remainingLuck = luckCost === null ? null : currentLuck - luckCost;
  const canApplyLuck =
    selectedUpgrade !== null &&
    luckCost !== null &&
    luckCost <= currentLuck &&
    onSpendLuck !== undefined;
  const canOpenLuckDialog =
    outcome !== null && outcome !== "fumble" && outcome !== "critical" && !luckSpent;

  function handleRoll(rolls: DiceRoll[]) {
    const [roll] = rolls;
    if (!roll) throw new Error("The D100 roll returned no result.");
    setRollValue(roll.total);
    setOutcome(classifyD100Check(roll.total, targetValue));
    setLuckSpent(false);
    setTooltipDismissed(false);
    setLuckDialogOpen(false);
    setDesiredOutcome(null);
  }

  function openLuckDialog() {
    if (!canOpenLuckDialog || !outcome) return;
    const options = getD100LuckUpgradeOutcomes(outcome, targetValue);
    setDesiredOutcome(options.includes("normal") ? "normal" : (options[0] ?? null));
    setLuckDialogOpen(true);
  }

  function applyLuck() {
    if (!canApplyLuck || !selectedUpgrade || luckCost === null || !onSpendLuck) return;
    onSpendLuck(luckCost);
    setOutcome(selectedUpgrade);
    setLuckSpent(true);
    setLuckDialogOpen(false);
  }

  return (
    <div className="relative inline-flex">
      {presentation && !tooltipDismissed && (
        <div
          className={`absolute bottom-full left-1/2 z-20 mb-1.5 flex -translate-x-1/2 flex-col items-center gap-1 whitespace-nowrap rounded-md border-2 px-2 pb-1 pt-3 pr-4 text-[0.65rem] font-bold tracking-wide shadow-md ${presentation.className}`}
        >
          <button
            aria-label="Cerrar resultado"
            className="absolute right-1 top-1 grid size-3 place-items-center border-0 bg-transparent p-0 text-[0.55rem] leading-none opacity-70 hover:opacity-100"
            onClick={() => setTooltipDismissed(true)}
            type="button"
          >
            ×
          </button>
          <span role="status">{presentation.label}</span>
          {canOpenLuckDialog && (
            <button
              aria-haspopup="dialog"
              className="rounded-md border-2 border-[#302d26] bg-[#e5d9bd] px-2 py-1 text-[0.65rem] font-bold leading-none text-[#302d26] shadow-sm hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#302d26]"
              onClick={openLuckDialog}
              type="button"
            >
              Usa Suerte
            </button>
          )}
        </div>
      )}
      <DieRollButton
        contrast="document"
        count={1}
        hideLabel
        id="d100-check"
        label="D100"
        onRoll={handleRoll}
        sides={100}
        size="md"
      />
      {luckDialogOpen && presentation && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setLuckDialogOpen(false);
          }}
        >
          <section
            aria-label="Usar Suerte"
            aria-modal="true"
            className="w-full max-w-md border border-white/15 bg-background p-5 text-foreground shadow-2xl"
            onKeyDown={(event) => {
              if (event.key === "Escape") setLuckDialogOpen(false);
            }}
            role="dialog"
          >
            <h2 className="mb-4 text-xl font-semibold">Usar Suerte</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid content-start gap-2">
                <p className="text-xs text-muted-foreground">Resultado actual</p>
                <span
                  className={`w-fit rounded-md border-2 px-2 py-1 text-xs font-bold tracking-wide ${presentation.className}`}
                >
                  {presentation.label}
                </span>
              </div>
              <div className="grid content-start gap-2">
                <p className="text-xs text-muted-foreground">Resultado deseado</p>
                {upgradeOptions.length > 0 ? (
                  upgradeOptions.map((option) => {
                    const optionPresentation = d100OutcomePresentation[option];
                    return (
                      <button
                        aria-pressed={selectedUpgrade === option}
                        className={`w-full rounded-md border-2 px-2 py-1 text-xs font-bold tracking-wide ${optionPresentation.className} ${
                          selectedUpgrade === option
                            ? "ring-2 ring-offset-2 ring-offset-background ring-emerald-500"
                            : ""
                        }`}
                        key={option}
                        onClick={() => setDesiredOutcome(option)}
                        type="button"
                      >
                        {optionPresentation.label}
                      </button>
                    );
                  })
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No hay un resultado superior disponible sin elegir crítico.
                  </p>
                )}
              </div>
            </div>

            {luckCost !== null && remainingLuck !== null ? (
              <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3 border border-border p-3 text-center">
                <div>
                  <p className="text-xs text-muted-foreground">Suerte actual</p>
                  <p className="mt-1 font-mono text-lg font-bold">{currentLuck}</p>
                </div>
                <p
                  aria-label={`Suerte que se gastará: ${luckCost}`}
                  className="font-mono font-bold text-red-700"
                >
                  −{luckCost}
                </p>
                <div>
                  <p className="text-xs text-muted-foreground">Suerte restante</p>
                  <p
                    className={`mt-1 font-mono text-lg font-bold ${
                      remainingLuck < 0 ? "text-red-700" : ""
                    }`}
                  >
                    {remainingLuck}
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-5 border border-border p-3 text-center text-sm text-muted-foreground">
                Selecciona un resultado superior para calcular la Suerte necesaria.
              </p>
            )}

            {luckCost !== null && luckCost > currentLuck && (
              <p className="mt-2 text-sm text-red-700" role="alert">
                No tienes suficiente Suerte para alcanzar ese resultado.
              </p>
            )}

            <div className="mt-5 flex justify-end gap-2 border-t border-border pt-4">
              <button
                autoFocus
                className="rounded-md border border-border px-3 py-2 text-sm hover:bg-muted"
                onClick={() => setLuckDialogOpen(false)}
                type="button"
              >
                Cancelar
              </button>
              <button
                className="rounded-md border-2 border-[#302d26] bg-[#e5d9bd] px-3 py-2 text-sm font-bold text-[#302d26] shadow-sm hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
                disabled={!canApplyLuck}
                onClick={applyLuck}
                type="button"
              >
                Usa Suerte
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
