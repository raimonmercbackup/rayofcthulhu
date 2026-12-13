"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FormField, inputClassName } from "@/components/app-header";
import { errorMessage, requestJson } from "@/lib/client-api";
import {
  type CharacterSkillDefinition,
  type SkillGroup,
} from "@/lib/character-skills";
import {
  localizeSkillName,
  localizeSkillNote,
  restoreSkillName,
  restoreSkillNote,
} from "@/lib/spanish-localization";

interface SkillRecord extends CharacterSkillDefinition {
  id: string;
  sortOrder: number;
  notes: string;
  requiresSpecialization: boolean;
}

interface SkillForm {
  name: string;
  baseValue: string;
  notes: string;
  groups: SkillGroup[];
  requiresSpecialization: boolean;
}

const emptyForm: SkillForm = {
  name: "",
  baseValue: "0",
  notes: "",
  groups: [],
  requiresSpecialization: false,
};

const skillGroups: { value: SkillGroup; label: string }[] = [
  { value: "arts", label: "Arte y oficio" },
  { value: "fighting", label: "Lucha" },
  { value: "firearms", label: "Armas de fuego" },
  { value: "language", label: "Idiomas" },
  { value: "lore", label: "Conocimiento" },
  { value: "pilot", label: "Pilotaje" },
  { value: "science", label: "Ciencia" },
  { value: "survival", label: "Supervivencia" },
];

export function SkillsEditor() {
  const [skills, setSkills] = useState<SkillRecord[]>([]);
  const [form, setForm] = useState<SkillForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const visibleSkills = skills.filter((skill) =>
    `${skill.name} ${localizeSkillName(skill.name)}`
      .toLocaleLowerCase("es")
      .includes(search.toLocaleLowerCase("es").trim()),
  );

  useEffect(() => {
    let active = true;
    requestJson<{ skills: SkillRecord[] }>("/api/skills")
      .then(({ skills: records }) => {
        if (active) setSkills(records);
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

  function startEditing(skill: SkillRecord) {
    setForm({
      name: localizeSkillName(skill.name),
      baseValue: String(skill.baseValue),
      notes: localizeSkillNote(skill.notes),
      groups: skillGroups
        .map(({ value }) => value)
        .filter((group) => skill.groups.includes(group)),
      requiresSpecialization: skill.requiresSpecialization,
    });
    setEditingId(skill.id);
    setError("");
    setNotice("");
  }

  function toggleGroup(group: SkillGroup) {
    setForm((current) => ({
      ...current,
      groups: current.groups.includes(group)
        ? current.groups.filter((item) => item !== group)
        : [...current.groups, group],
    }));
  }

  async function saveSkill(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    try {
      const { skill } = await requestJson<{ skill: SkillRecord }>(
        editingId ? `/api/skills/${editingId}` : "/api/skills",
        {
          method: editingId ? "PATCH" : "POST",
          body: JSON.stringify({
            ...form,
            name: restoreSkillName(form.name),
            notes: restoreSkillNote(form.notes),
            baseValue: Number(form.baseValue),
          }),
        },
      );
      setSkills((current) =>
        editingId
          ? current.map((item) => (item.id === skill.id ? skill : item))
          : [...current, skill].sort((a, b) => a.name.localeCompare(b.name, "es")),
      );
      setNotice(editingId ? "Habilidad actualizada." : "Habilidad añadida.");
      resetForm();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  async function deleteSkill(skill: SkillRecord) {
    setError("");
    setNotice("");
    setSaving(true);
    try {
      await requestJson<{ deleted: boolean }>(`/api/skills/${skill.id}`, { method: "DELETE" });
      setSkills((current) => current.filter((item) => item.id !== skill.id));
      setDeleteId(null);
      if (editingId === skill.id) resetForm();
      setNotice("Habilidad eliminada.");
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-8">
      <form className="grid gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-4 sm:p-5" onSubmit={saveSkill}>
        <div>
          <h2 className="text-lg font-semibold">
            {editingId ? "Editar habilidad" : "Añadir habilidad"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Define el valor base y, si corresponde, su especialización.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Nombre">
            <input
              className={inputClassName}
              maxLength={100}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              required
              value={form.name}
            />
          </FormField>
          <FormField label="Valor base (%)">
            <input
              className={inputClassName}
              max={99}
              min={0}
              onChange={(event) =>
                setForm((current) => ({ ...current, baseValue: event.target.value }))
              }
              required
              type="number"
              value={form.baseValue}
            />
          </FormField>
        </div>
        <FormField label="Nota o categoría visible">
          <input
            className={inputClassName}
            maxLength={120}
            onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
            placeholder="Moderno, Poco común, Especialización científica…"
            value={form.notes}
          />
        </FormField>
        <fieldset className="grid gap-2">
          <legend className="mb-1 text-sm font-medium">Grupos de especialización</legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {skillGroups.map(({ label, value }) => (
              <label className="flex items-center gap-2 text-sm" key={value}>
                <input
                  checked={form.groups.includes(value)}
                  onChange={() => toggleGroup(value)}
                  type="checkbox"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex items-center gap-2 text-sm">
          <input
            checked={form.requiresSpecialization}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                requiresSpecialization: event.target.checked,
              }))
            }
            type="checkbox"
          />
          Requiere indicar una especialidad
        </label>
        {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
        {notice && <p className="text-sm text-emerald-200" role="status">{notice}</p>}
        <div className="flex flex-wrap gap-3">
          <Button disabled={saving} type="submit">
            {saving ? "Guardando…" : editingId ? "Guardar cambios" : "Añadir habilidad"}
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
          Habilidades ({visibleSkills.length}/{skills.length})
        </h2>
        <input
          aria-label="Buscar habilidad"
          className={inputClassName}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar habilidad"
          value={search}
        />
        {loading ? (
          <p className="text-sm text-muted-foreground">Cargando habilidades…</p>
        ) : (
          visibleSkills.map((skill) => (
            <article
              className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-white/[0.02] p-4"
              key={skill.id}
            >
              <div>
                <h3 className="font-medium">{localizeSkillName(skill.name)}</h3>
                <p className="text-sm text-muted-foreground">
                  Base {skill.baseValue}% ·{" "}
                  {skill.groups.length
                    ? skill.groups
                        .map((group) => skillGroups.find((item) => item.value === group)?.label ?? group)
                        .join(", ")
                    : "Sin grupo"}
                  {skill.requiresSpecialization ? " · requiere especialidad" : ""}
                  {skill.notes ? ` · ${skill.notes}` : ""}
                </p>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => startEditing(skill)} type="button" variant="outline">
                  Editar
                </Button>
                {deleteId === skill.id ? (
                  <>
                    <Button
                      disabled={saving}
                      onClick={() => void deleteSkill(skill)}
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
                    onClick={() => setDeleteId(skill.id)}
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
        {!loading && visibleSkills.length === 0 && (
          <p className="text-sm text-muted-foreground">No se encontraron habilidades.</p>
        )}
      </section>
    </div>
  );
}
