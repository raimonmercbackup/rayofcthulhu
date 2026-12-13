import {
  characterAttributeKeys,
  characterAttributeLabels,
  type CharacterSheet,
} from "@/lib/character-sheet";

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

  return (
    <div className={`grid gap-5 ${compact ? "mt-6" : ""}`}>
      <section className="document-surface p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-heading text-2xl">Características</h3>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {characterAttributeKeys.map((key) => {
            const attribute = sheet.attributes[key];
            return (
              <article className="border border-black/15 bg-white/30 p-3" key={key}>
                <h4 className="font-medium">{characterAttributeLabels[key]}</h4>
                <dl className="mt-2 grid grid-cols-3 gap-2 font-mono">
                  <div>
                    <dt className="text-[0.65rem] text-black/65">Normal</dt>
                    <dd className="text-lg font-semibold">{attribute.value}</dd>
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
          value={`${sheet.derived.movement.value} / ${sheet.derived.movement.maximum}`}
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
