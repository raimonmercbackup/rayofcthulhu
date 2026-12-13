"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FormField, inputClassName, PageFrame } from "@/components/app-header";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { Chapter } from "@/lib/types";

export default function NewChapterPage() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const { chapter } = await requestJson<{ chapter: Chapter }>(
        `/api/campaigns/${campaignId}/chapters`,
        { method: "POST", body: JSON.stringify({ name, description }) },
      );
      router.push(`/campaigns/${campaignId}/chapters/${chapter.id}`);
    } catch (cause) {
      setError(errorMessage(cause));
      setSaving(false);
    }
  }

  return (
    <PageFrame
      description="Añade un capítulo a tu campaña para organizar sus sesiones."
      eyebrow="Campaña"
      title="Nuevo capítulo"
    >
      <form className="grid max-w-xl gap-5" onSubmit={submit}>
        <FormField label="Nombre del capítulo">
          <input
            className={inputClassName}
            maxLength={100}
            onChange={(event) => setName(event.target.value)}
            placeholder="La llamada de lo profundo"
            required
            value={name}
          />
        </FormField>
        <FormField label="Descripción">
          <textarea
            className={`${inputClassName} min-h-28 resize-y`}
            maxLength={2000}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Notas para el master (opcional)"
            value={description}
          />
        </FormField>
        {error && <p className="text-sm text-red-300">{error}</p>}
        <div className="flex gap-3">
          <Button
            className="rounded-full bg-emerald-200 px-5 text-zinc-950 hover:bg-emerald-100"
            disabled={saving}
            type="submit"
          >
            {saving ? "Guardando…" : "Guardar capítulo"}
          </Button>
          <Button
            className="rounded-full"
            render={<Link href={`/campaigns/${campaignId}`} />}
            variant="outline"
          >
            Cancelar
          </Button>
        </div>
      </form>
    </PageFrame>
  );
}
