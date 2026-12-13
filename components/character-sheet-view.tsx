import {
  characterAttributeKeys,
  characterAttributeLabels,
  type CharacterSheet,
} from "@/lib/character-sheet";

function formatRoll(dice: number[], modifier: number, total: number) {
  const formula = `${dice.length}d6${modifier ? ` + ${modifier}` : ""}`;
  return `${formula}: ${dice.join(" + ")}${modifier ? ` + ${modifier}` : ""} = ${total}`;
}

export function CharacterSheetView({
  sheet,
  compact = false,
}: {
  sheet: CharacterSheet | null;
  compact?: boolean;
}) {
  if (!sheet) {
    return (
      <p className="text-sm text-muted-foreground">
        Este personaje todavía no tiene una ficha de características.
      </p>
    );
  }

  const ageNotes = [
    sheet.ageAdjustments.physicalDeduction > 0
      ? `−${sheet.ageAdjustments.physicalDeduction} aplicado a Fuerza`
      : "",
    sheet.ageAdjustments.appearanceDeduction > 0
      ? `−${sheet.ageAdjustments.appearanceDeduction} a Apariencia`
      : "",
    sheet.ageAdjustments.educationDeduction > 0
      ? `−${sheet.ageAdjustments.educationDeduction} a Educación`
      : "",
    sheet.ageAdjustments.movementDeduction > 0
      ? `−${sheet.ageAdjustments.movementDeduction} al movimiento`
      : "",
  ].filter(Boolean);

  return (
    <div className={`grid gap-5 ${compact ? "mt-6" : ""}`}>
      <section className="document-surface p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-heading text-2xl">Características</h3>
          <p className="font-mono text-xs">Edad: {sheet.age}</p>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {characterAttributeKeys.map((key) => {
            const attribute = sheet.attributes[key];
            return (
              <article className="border border-black/15 bg-white/30 p-3" key={key}>
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="font-medium">{characterAttributeLabels[key]}</h4>
                  <span className="font-mono text-lg font-semibold">{attribute.value}</span>
                </div>
                <p className="mt-1 text-xs text-black/70">
                  {attribute.rolls.map((roll, index) => (
                    <span className="block" key={`${roll.total}-${index}`}>
                      {attribute.rolls.length > 1
                        ? `${index === attribute.selectedRoll ? "Elegida" : "Alternativa"} · `
                        : ""}
                      {formatRoll(roll.dice, roll.modifier, roll.total)}
                    </span>
                  ))}
                </p>
                <p className="mt-2 font-mono text-xs text-black/75">
                  Base {attribute.baseValue} · ½ {attribute.half} · ⅕ {attribute.fifth}
                </p>
              </article>
            );
          })}
        </div>
        {ageNotes.length > 0 && (
          <p className="mt-4 border-t border-black/15 pt-3 text-xs text-black/70">
            Ajustes por edad: {ageNotes.join(" · ")}.
          </p>
        )}
        {sheet.ageAdjustments.educationChecks.length > 0 && (
          <p className="mt-2 text-xs text-black/70">
            Comprobaciones de Educación:{" "}
            {sheet.ageAdjustments.educationChecks
              .map(
                ({ roll, increase }) =>
                  `${roll} (${increase > 0 ? `+${increase}` : "sin aumento"})`,
              )
              .join(" · ")}
          </p>
        )}
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <DerivedValue label="Puntos de vida" value={`${sheet.derived.hitPoints.current} / ${sheet.derived.hitPoints.maximum}`} />
        <DerivedValue label="Cordura" value={`${sheet.derived.sanity.current} / ${sheet.derived.sanity.maximum}`} />
        <DerivedValue label="Puntos de magia" value={`${sheet.derived.magicPoints.current} / ${sheet.derived.magicPoints.maximum}`} />
        <DerivedValue label="Suerte" value={`${sheet.derived.luck.current} / ${sheet.derived.luck.maximum}`} />
        <DerivedValue
          label="Esquivar"
          value={`${sheet.derived.dodge.value} · ½ ${sheet.derived.dodge.half} · ⅕ ${sheet.derived.dodge.fifth}`}
        />
        <DerivedValue
          label="Movimiento"
          value={`${sheet.derived.movement.value} / ${sheet.derived.movement.maximum} · base ${sheet.derived.movement.base}, fuerza ${sheet.derived.movement.strengthBonus >= 0 ? "+" : ""}${sheet.derived.movement.strengthBonus}, edad −${sheet.derived.movement.ageDeduction}`}
        />
        <DerivedValue label="Bonificación al daño" value={sheet.derived.damageBonus} />
        <DerivedValue label="Build" value={String(sheet.derived.build)} />
      </section>
    </div>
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
