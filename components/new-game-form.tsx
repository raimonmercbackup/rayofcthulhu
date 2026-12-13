"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FormField, inputClassName, PageFrame } from "@/components/app-header";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { Campaign, Game } from "@/lib/types";

export function NewGameForm() {
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [campaignId, setCampaignId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [playedAt, setPlayedAt] = useState(new Date().toISOString().slice(0, 16));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    requestJson<{ campaigns: Campaign[] }>("/api/campaigns")
      .then(({ campaigns: loadedCampaigns }) => {
        setCampaigns(loadedCampaigns);
        const selectedId = new URLSearchParams(window.location.search).get("campaignId");
        const initial = loadedCampaigns.find((campaign) => campaign.id === selectedId);
        if (initial) setCampaignId(initial.id);
        else if (loadedCampaigns[0]) setCampaignId(loadedCampaigns[0].id);
      })
      .catch((cause: unknown) => setError(errorMessage(cause)))
      .finally(() => setLoading(false));
  }, []);

  const selectedCampaign = campaigns.find((campaign) => campaign.id === campaignId);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const { game } = await requestJson<{ game: Game }>("/api/games", {
        method: "POST",
        body: JSON.stringify({
          campaignId,
          chapterId: selectedCampaign?.oneShot ? null : chapterId || null,
          playedAt: new Date(playedAt).toISOString(),
        }),
      });
      router.push(`/games/${game.id}`);
    } catch (cause) {
      setError(errorMessage(cause));
      setSaving(false);
    }
  }

  return (
    <PageFrame
      description="Elige una campaña y fija cuándo se reúne el grupo."
      eyebrow="Preparar sesión"
      title="Crear partida"
    >
      {loading ? (
        <p className="text-sm text-muted-foreground">Cargando campañas…</p>
      ) : campaigns.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
          <p className="text-muted-foreground">Primero necesitas crear una campaña.</p>
          <Button className="mt-5 rounded-full bg-emerald-200 text-zinc-950 hover:bg-emerald-100" render={<Link href="/new-campaign" />}>
            Crear campaña
          </Button>
        </div>
      ) : (
        <form className="grid max-w-xl gap-5" onSubmit={submit}>
          <FormField label="Campaña">
            <select
              className={inputClassName}
              onChange={(event) => {
                setCampaignId(event.target.value);
                setChapterId("");
              }}
              required
              value={campaignId}
            >
              {campaigns.map((campaign) => (
                <option key={campaign.id} value={campaign.id}>
                  {campaign.name}{campaign.oneShot ? " · Partida única" : ""}
                </option>
              ))}
            </select>
          </FormField>
          {selectedCampaign && !selectedCampaign.oneShot && (
            <FormField label="Capítulo (opcional)">
              <select
                className={inputClassName}
                onChange={(event) => setChapterId(event.target.value)}
                value={chapterId}
              >
                <option value="">Sin capítulo asignado</option>
                {selectedCampaign.chapters.map((chapter) => (
                  <option key={chapter.id} value={chapter.id}>
                    {chapter.name}
                  </option>
                ))}
              </select>
              <span className="text-xs text-muted-foreground">
                {selectedCampaign.chapters.length === 0
                  ? "Esta campaña todavía no tiene capítulos."
                  : ""}
                <Link
                  className="ml-1 text-emerald-200 hover:text-emerald-100"
                  href={`/campaigns/${selectedCampaign.id}/new-chapter`}
                >
                  Añadir capítulo
                </Link>
              </span>
            </FormField>
          )}
          <FormField label="Fecha y hora de juego">
            <input
              className={inputClassName}
              onChange={(event) => setPlayedAt(event.target.value)}
              required
              type="datetime-local"
              value={playedAt}
            />
          </FormField>
          {error && <p className="text-sm text-red-300">{error}</p>}
          <div className="flex flex-wrap gap-3">
            <Button
              className="h-10 rounded-full bg-emerald-200 px-5 text-zinc-950 hover:bg-emerald-100"
              disabled={saving}
              type="submit"
            >
              {saving ? "Creando…" : "Crear partida"}
            </Button>
            <Button className="h-10 rounded-full" render={<Link href="/" />} variant="outline">
              Cancelar
            </Button>
          </div>
        </form>
      )}
    </PageFrame>
  );
}
