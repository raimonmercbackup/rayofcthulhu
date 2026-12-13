import { FormField, inputClassName } from "@/components/app-header";
import type { CharacterProfile } from "@/lib/types";

const personalFields: { key: keyof CharacterProfile; label: string; maxLength: number }[] = [
  { key: "birthPlace", label: "Lugar de nacimiento", maxLength: 200 },
  { key: "residence", label: "Lugar de residencia", maxLength: 200 },
  { key: "gender", label: "Género", maxLength: 100 },
];

const backgroundFields: { key: keyof CharacterProfile; label: string }[] = [
  { key: "personalDescription", label: "Descripción personal" },
  { key: "traits", label: "Rasgos" },
  { key: "ideologyBeliefs", label: "Ideología / creencias" },
  { key: "injuriesScars", label: "Lesiones y cicatrices" },
  { key: "significantPeople", label: "Allegados" },
  { key: "phobiasManias", label: "Fobias y manías" },
  { key: "significantPlaces", label: "Lugares significativos" },
  { key: "treasuredPossessions", label: "Posesiones preciadas" },
  { key: "arcaneItems", label: "Tomos arcanos, hechizos y artefactos" },
  { key: "strangeEncounters", label: "Encuentros con entidades extrañas" },
];

export function CharacterProfileFields({
  typewriter = false,
  value,
  onChange,
}: {
  typewriter?: boolean;
  value: CharacterProfile;
  onChange: (field: keyof CharacterProfile, text: string) => void;
}) {
  return (
    <div className="grid gap-5">
      <section className="grid gap-4 border-t border-border pt-4 sm:grid-cols-3">
        <h3
          className={`${typewriter ? "font-mono" : "font-heading"} text-xl sm:col-span-3`}
        >
          Datos personales opcionales
        </h3>
        {personalFields.map((field) => (
          <FormField key={field.key} label={field.label}>
            <input
              className={inputClassName}
              maxLength={field.maxLength}
              onChange={(event) => onChange(field.key, event.target.value)}
              value={value[field.key]}
            />
          </FormField>
        ))}
      </section>

      <details className="border border-border bg-black/10 p-4">
        <summary className="cursor-pointer font-medium">
          Añadir más datos opcionales del investigador
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {backgroundFields.map((field) => (
            <FormField key={field.key} label={field.label}>
              <textarea
                className={inputClassName}
                maxLength={2000}
                onChange={(event) => onChange(field.key, event.target.value)}
                rows={3}
                value={value[field.key]}
              />
            </FormField>
          ))}
        </div>
      </details>
    </div>
  );
}
