"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FormField, inputClassName } from "@/components/app-header";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { OccupationDefinition } from "@/lib/occupations";
import {
  localizeCreditRatingDescription,
  localizeOccupationFormula,
  localizeOccupationName,
  localizeOccupationSkillOption,
  restoreCreditRatingDescription,
  restoreOccupationFormula,
  restoreOccupationName,
  restoreOccupationSkillOption,
} from "@/lib/spanish-localization";

interface OccupationRecord extends OccupationDefinition {
  sortOrder: number;
}

interface OccupationForm {
  name: string;
  skillPointsFormula: string;
  creditRatingMode: "range" | "description";
  creditRatingMinimum: string;
  creditRatingMaximum: string;
  creditRatingDescription: string;
  skillOptionsText: string;
}

const emptyForm: OccupationForm = {
  name: "",
  skillPointsFormula: "EDU4",
  creditRatingMode: "range",
  creditRatingMinimum: "0",
  creditRatingMaximum: "0",
  creditRatingDescription: "",
  skillOptionsText: "",
};

export function OccupationsEditor() {
  const [occupations, setOccupations] = useState<OccupationRecord[]>([]);
  const [form, setForm] = useState<OccupationForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const visibleOccupations = occupations.filter((occupation) =>
    `${occupation.name} ${localizeOccupationName(occupation.name)}`
      .toLocaleLowerCase("es")
      .includes(search.toLocaleLowerCase("es").trim()),
  );

  useEffect(() => {
    let active = true;
    requestJson<{ occupations: OccupationRecord[] }>("/api/occupations")
      .then(({ occupations: records }) => {
        if (active) setOccupations(records);
      })
      .catch((cause: unknown) => {
        if (active) setError(errorMessage(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function startEditing(occupation: OccupationRecord) {
    const creditRatingRange = /^(\d+)\s*-\s*(\d+)$/.exec(occupation.creditRating);
    setForm({
      name: localizeOccupationName(occupation.name),
      skillPointsFormula: localizeOccupationFormula(occupation.skillPointsFormula),
      creditRatingMode: creditRatingRange ? "range" : "description",
      creditRatingMinimum: creditRatingRange?.[1] ?? "",
      creditRatingMaximum: creditRatingRange?.[2] ?? "",
      creditRatingDescription: creditRatingRange
        ? ""
        : localizeCreditRatingDescription(occupation.creditRating),
      skillOptionsText: occupation.skillOptions
        .map(localizeOccupationSkillOption)
        .join("\n"),
    });
    setEditingId(occupation.id);
    setError("");
    setNotice("");
  }

  async function saveOccupation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    const creditRating =
      form.creditRatingMode === "range"
        ? `${form.creditRatingMinimum}-${form.creditRatingMaximum}`
        : restoreCreditRatingDescription(form.creditRatingDescription.trim());
    const skillOptions = form.skillOptionsText
      .split(/\r?\n/)
      .map((option) => option.trim())
      .filter(Boolean)
      .map(restoreOccupationSkillOption);
    if (
      form.creditRatingMode === "range" &&
      Number(form.creditRatingMinimum) > Number(form.creditRatingMaximum)
    ) {
      setError("El mínimo de Crédito Rating no puede superar el máximo.");
      setSaving(false);
      return;
    }

    try {
      const { occupation } = await requestJson<{ occupation: OccupationRecord }>(
        editingId ? `/api/occupations/${editingId}` : "/api/occupations",
        {
          method: editingId ? "PATCH" : "POST",
          body: JSON.stringify({
            name: restoreOccupationName(form.name),
            skillPointsFormula: restoreOccupationFormula(form.skillPointsFormula),
            creditRating,
            skillOptions,
          }),
        },
      );
      setOccupations((current) =>
        editingId
          ? current.map((item) => (item.id === occupation.id ? occupation : item))
          : [...current, occupation].sort((a, b) => a.name.localeCompare(b.name, "es")),
      );
      setNotice(editingId ? "Profesión actualizada." : "Profesión añadida.");
      resetForm();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  async function deleteOccupation(occupation: OccupationRecord) {
    setError("");
    setNotice("");
    setSaving(true);
    try {
      await requestJson<{ deleted: boolean }>(`/api/occupations/${occupation.id}`, {
        method: "DELETE",
      });
      setOccupations((current) => current.filter((item) => item.id !== occupation.id));
      setDeleteId(null);
      if (editingId === occupation.id) resetForm();
      setNotice("Profesión eliminada.");
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-8">
      <form
        className="grid gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-4 sm:p-5"
        onSubmit={saveOccupation}
      >
        <div>
          <h2 className="text-lg font-semibold">
            {editingId ? "Editar profesión" : "Añadir profesión"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Escribe una habilidad o una alternativa por línea, como aparece en la tabla de ocupaciones.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Nombre">
            <input
              className={inputClassName}
              maxLength={120}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              required
              value={form.name}
            />
          </FormField>
        </div>
        <div className="grid gap-4">
          <label className="grid gap-2 text-sm">
            Formato de Crédito Rating
            <select
              className={inputClassName}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  creditRatingMode: event.target.value === "description" ? "description" : "range",
                }))
              }
              value={form.creditRatingMode}
            >
              <option value="range">Rango numérico</option>
              <option value="description">Descripción</option>
            </select>
          </label>
          {form.creditRatingMode === "range" ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Crédito Rating mínimo (%)">
                  <input
                    className={inputClassName}
                    max={99}
                    min={0}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        creditRatingMinimum: event.target.value,
                      }))
                    }
                    required
                    type="number"
                    value={form.creditRatingMinimum}
                  />
                </FormField>
                <FormField label="Crédito Rating máximo (%)">
                  <input
                    className={inputClassName}
                    max={99}
                    min={0}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        creditRatingMaximum: event.target.value,
                      }))
                    }
                    required
                    type="number"
                    value={form.creditRatingMaximum}
                  />
                </FormField>
              </div>
              <p className="text-sm text-muted-foreground">
                Por ejemplo, introduce 9 como mínimo y 30 como máximo para guardar el rango 9–30.
              </p>
            </>
          ) : (
            <FormField label="Descripción de Crédito Rating">
              <input
                className={inputClassName}
                maxLength={100}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    creditRatingDescription: event.target.value,
                  }))
                }
                placeholder="Clase baja a clase media"
                required
                value={form.creditRatingDescription}
              />
            </FormField>
          )}
        </div>
        <FormField label="Fórmula de puntos de ocupación">
          <input
            className={inputClassName}
            maxLength={100}
            onChange={(event) =>
              setForm((current) => ({ ...current, skillPointsFormula: event.target.value }))
            }
            placeholder="EDU2 + (DEX2 o STR2)"
            required
            value={form.skillPointsFormula}
          />
        </FormField>
        <FormField label="Habilidades disponibles (una por línea)">
          <textarea
            className={`${inputClassName} min-h-40 resize-y`}
            maxLength={2400}
            onChange={(event) =>
              setForm((current) => ({ ...current, skillOptionsText: event.target.value }))
            }
            placeholder={"Contabilidad\nHabilidad interpersonal\nCualquier otra habilidad"}
            required
            value={form.skillOptionsText}
          />
        </FormField>
        {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
        {notice && <p className="text-sm text-emerald-200" role="status">{notice}</p>}
        <div className="flex flex-wrap gap-3">
          <Button disabled={saving} type="submit">
            {saving ? "Guardando…" : editingId ? "Guardar cambios" : "Añadir profesión"}
          </Button>
          {editingId && (
            <Button onClick={resetForm} type="button" variant="outline">
              Cancelar
            </Button>
          )}
        </div>
      </form>

      <section className="grid gap-3">
        <h2 className="text-lg font-semibold">
          Profesiones ({visibleOccupations.length}/{occupations.length})
        </h2>
        <input
          aria-label="Buscar profesión"
          className={inputClassName}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar profesión"
          value={search}
        />
        {loading ? (
          <p className="text-sm text-muted-foreground">Cargando profesiones…</p>
        ) : (
          visibleOccupations.map((occupation) => (
            <article
              className="flex flex-wrap items-start justify-between gap-4 border border-white/10 bg-white/[0.02] p-4"
              key={occupation.id}
            >
              <div className="min-w-0 flex-1">
                <h3 className="font-medium">                {localizeOccupationName(occupation.name)}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {localizeOccupationFormula(occupation.skillPointsFormula)} · Crédito{" "}
                  {localizeCreditRatingDescription(occupation.creditRating)}
                </p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {occupation.skillOptions.map(localizeOccupationSkillOption).join(" · ")}
                </p>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => startEditing(occupation)} type="button" variant="outline">
                  Editar
                </Button>
                {deleteId === occupation.id ? (
                  <>
                    <Button
                      disabled={saving}
                      onClick={() => void deleteOccupation(occupation)}
                      type="button"
                      variant="destructive"
                    >
                      Confirmar
                    </Button>
                    <Button onClick={() => setDeleteId(null)} type="button" variant="outline">
                      No
                    </Button>
                  </>
                ) : (
                  <Button
                    onClick={() => setDeleteId(occupation.id)}
                    type="button"
                    variant="destructive"
                  >
                    Eliminar
                  </Button>
                )}
              </div>
            </article>
          ))
        )}
        {!loading && visibleOccupations.length === 0 && (
          <p className="text-sm text-muted-foreground">No se encontraron profesiones.</p>
        )}
      </section>
    </div>
  );
}
