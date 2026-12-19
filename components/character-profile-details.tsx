import type { Character } from "@/lib/types";
import { localizeOccupationName } from "@/lib/spanish-localization";

export function CharacterProfileDetails({
  character,
  compact = false,
}: {
  character: Character;
  compact?: boolean;
}) {
  const personalDetails = [
    { label: "Edad", value: character.sheet?.age ? String(character.sheet.age) : "" },
    { label: "Ocupación", value: localizeOccupationName(character.occupation) },
    { label: "Lugar de nacimiento", value: character.birthPlace },
    { label: "Lugar de residencia", value: character.residence },
    { label: "Género", value: character.gender },
  ].filter((detail) => detail.value);

  const backgroundDetails = [
    { label: "Descripción personal", value: character.personalDescription },
    { label: "Rasgos", value: character.traits },
    { label: "Ideología / creencias", value: character.ideologyBeliefs },
    { label: "Lesiones y cicatrices", value: character.injuriesScars },
    { label: "Allegados", value: character.significantPeople },
    { label: "Fobias y manías", value: character.phobiasManias },
    { label: "Lugares significativos", value: character.significantPlaces },
    { label: "Posesiones preciadas", value: character.treasuredPossessions },
    { label: "Tomos arcanos, hechizos y artefactos", value: character.arcaneItems },
    { label: "Encuentros con entidades extrañas", value: character.strangeEncounters },
  ].filter((detail) => detail.value);

  if (personalDetails.length === 0 && backgroundDetails.length === 0) return null;

  return (
    <div className={`grid gap-5 ${compact ? "mt-5" : ""}`}>
      {personalDetails.length > 0 && (
        <section className="document-surface p-4 sm:p-5">
          <h3 className={`mb-4 ${compact ? "font-mono" : "font-heading"} text-2xl`}>
            Datos personales
          </h3>
          <dl className="grid gap-4 sm:grid-cols-2">
            {personalDetails.map((detail) => (
              <div key={detail.label}>
                <dt className="text-xs text-black/65">{detail.label}</dt>
                <dd className="mt-1 whitespace-pre-wrap font-mono" translate="no">{detail.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {backgroundDetails.length > 0 && (
        <section className="document-surface p-4 sm:p-5">
          <h3 className={`mb-4 ${compact ? "font-mono" : "font-heading"} text-2xl`}>
            Trasfondo y notas
          </h3>
          <dl className="grid gap-4 sm:grid-cols-2">
            {backgroundDetails.map((detail) => (
              <div key={detail.label}>
                <dt className="text-xs text-black/65">{detail.label}</dt>
                <dd className="mt-1 whitespace-pre-wrap font-mono" translate="no">{detail.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}
