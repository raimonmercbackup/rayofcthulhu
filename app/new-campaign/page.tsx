"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CampaignPhotoManager } from "@/components/campaign-photo-manager";
import { FormField, inputClassName, PageFrame } from "@/components/app-header";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { Campaign, CampaignPhoto } from "@/lib/types";

interface ChapterInput {
  name: string;
  description: string;
}

export default function NewCampaignPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [oneShot, setOneShot] = useState(false);
  const [chapters, setChapters] = useState<ChapterInput[]>([]);
  const [photos, setPhotos] = useState<CampaignPhoto[]>([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function updateChapter(index: number, patch: Partial<ChapterInput>) {
    setChapters((previous) =>
      previous.map((chapter, current) =>
        current === index ? { ...chapter, ...patch } : chapter,
      ),
    );
  }

  function addPhoto(imageData: string) {
    setPhotos((previous) => [
      ...previous,
      {
        id: crypto.randomUUID(),
        campaignId: "",
        imageData,
        revealed: false,
        createdAt: new Date().toISOString(),
      },
    ]);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const { campaign } = await requestJson<{ campaign: Campaign }>("/api/campaigns", {
        method: "POST",
        body: JSON.stringify({
          name,
          description,
          oneShot,
          photos: photos.map(({ imageData }) => ({ imageData })),
          chapters: oneShot ? [] : chapters.filter((chapter) => chapter.name.trim()),
        }),
      });
      router.push(`/campaigns/${campaign.id}`);
    } catch (cause) {
      setError(errorMessage(cause));
      setSaving(false);
    }
  }

  return (
    <PageFrame
      description="Guarda el marco de tu historia. Podrás añadir capítulos y partidas cuando quieras."
      eyebrow="Archivo de campañas"
      title="Nueva campaña"
    >
      <form className="grid max-w-2xl gap-5" onSubmit={submit}>
        <FormField label="Nombre de la campaña">
          <input
            className={inputClassName}
            maxLength={100}
            onChange={(event) => setName(event.target.value)}
            placeholder="Las sombras de Arkham"
            required
            value={name}
          />
        </FormField>
        <FormField label="Descripción">
          <textarea
            className={`${inputClassName} min-h-28 resize-y`}
            maxLength={2000}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="¿Qué misterio aguarda a los investigadores?"
            value={description}
          />
        </FormField>
        <label className="flex items-start gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-4">
          <input
            checked={oneShot}
            className="mt-1 accent-emerald-200"
            onChange={(event) => {
              setOneShot(event.target.checked);
              if (event.target.checked) setChapters([]);
            }}
            type="checkbox"
          />
          <span>
            <span className="block text-sm font-medium">Es una partida única</span>
            <span className="mt-1 block text-xs leading-5 text-muted-foreground">
              Una historia autoconclusiva sin capítulos.
            </span>
          </span>
        </label>

        {!oneShot && (
          <section className="grid gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold">Capítulos iniciales</h2>
                <p className="mt-1 text-xs text-muted-foreground">Opcional; puedes añadirlos más tarde.</p>
              </div>
              <Button
                className="rounded-full"
                onClick={() => setChapters((previous) => [...previous, { name: "", description: "" }])}
                type="button"
                variant="outline"
              >
                <Plus aria-hidden="true" />
                Añadir
              </Button>
            </div>
            {chapters.map((chapter, index) => (
              <div className="grid gap-3 rounded-lg border border-white/10 p-3 sm:grid-cols-[1fr_auto]" key={index}>
                <div className="grid gap-3">
                  <input
                    aria-label={`Nombre del capítulo ${index + 1}`}
                    className={inputClassName}
                    maxLength={100}
                    onChange={(event) => updateChapter(index, { name: event.target.value })}
                    placeholder={`Capítulo ${index + 1}`}
                    value={chapter.name}
                  />
                  <input
                    aria-label={`Descripción del capítulo ${index + 1}`}
                    className={inputClassName}
                    maxLength={2000}
                    onChange={(event) => updateChapter(index, { description: event.target.value })}
                    placeholder="Breve descripción (opcional)"
                    value={chapter.description}
                  />
                </div>
                <Button
                  aria-label={`Eliminar capítulo ${index + 1}`}
                  className="self-start"
                  onClick={() => setChapters((previous) => previous.filter((_, i) => i !== index))}
                  type="button"
                  variant="ghost"
                >
                  <Trash2 aria-hidden="true" className="size-4" />
                </Button>
              </div>
            ))}
          </section>
        )}

        <CampaignPhotoManager
          onAdd={addPhoto}
          onDelete={(photo) =>
            setPhotos((previous) => previous.filter((item) => item.id !== photo.id))
          }
          photos={photos}
          disabled={saving}
        />

        {error && <p className="text-sm text-red-300">{error}</p>}
        <div className="flex flex-wrap gap-3">
          <Button
            className="h-10 rounded-full bg-emerald-200 px-5 text-zinc-950 hover:bg-emerald-100"
            disabled={saving}
            type="submit"
          >
            {saving ? "Guardando…" : "Guardar campaña"}
          </Button>
          <Button className="h-10 rounded-full" render={<Link href="/new-game" />} variant="outline">
            Volver
          </Button>
        </div>
      </form>
    </PageFrame>
  );
}
