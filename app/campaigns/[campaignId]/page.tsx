"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowUpRight, CalendarDays, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageFrame } from "@/components/app-header";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { Campaign, Game } from "@/lib/types";

export default function CampaignDetailPage() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    requestJson<{ campaign: Campaign }>(`/api/campaigns/${campaignId}`)
      .then(({ campaign: record }) => setCampaign(record))
      .catch((cause: unknown) => setError(errorMessage(cause)));
  }, [campaignId]);

  return (
    <PageFrame
      description={campaign?.description || "La historia espera a sus investigadores."}
      eyebrow="Campaña"
      title={campaign?.name ?? (error ? "No se encontró la campaña" : "Cargando campaña…")}
    >
      {campaign && (
        <div className="grid gap-10">
          <div className="flex flex-wrap gap-3">
            <Button
              className="rounded-full bg-emerald-200 text-zinc-950 hover:bg-emerald-100"
              render={<Link href={`/new-game?campaignId=${campaign.id}`} />}
            >
              <Plus aria-hidden="true" />
              Crear partida
            </Button>
            {!campaign.oneShot && (
              <Button
                className="rounded-full"
                render={<Link href={`/campaigns/${campaign.id}/new-chapter`} />}
                variant="outline"
              >
                Añadir capítulo
              </Button>
            )}
          </div>

          {!campaign.oneShot && (
            <section>
              <h2 className="mb-4 text-lg font-semibold">Capítulos</h2>
              {campaign.chapters.length === 0 ? (
                <p className="text-sm text-muted-foreground">Aún no has añadido capítulos.</p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {campaign.chapters.map((chapter) => (
                    <Link
                      href={`/campaigns/${campaign.id}/chapters/${chapter.id}`}
                      key={chapter.id}
                    >
                      <Card className="h-full border-white/10 bg-white/[0.03] transition hover:border-emerald-200/30">
                        <CardHeader>
                          <div className="flex items-start justify-between gap-3">
                            <CardTitle>{chapter.name}</CardTitle>
                            <ArrowUpRight className="size-4 text-emerald-200" />
                          </div>
                          <CardDescription>{chapter.description || "Sin descripción."}</CardDescription>
                        </CardHeader>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}

          <section>
            <h2 className="mb-4 text-lg font-semibold">Partidas</h2>
            {(campaign.games ?? []).length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/15 p-6 text-sm text-muted-foreground">
                Todavía no hay partidas en esta campaña.
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {(campaign.games ?? []).map((game: Game) => (
                  <Link href={`/games/${game.id}`} key={game.id}>
                    <Card className="border-white/10 bg-white/[0.03] transition hover:border-emerald-200/30">
                      <CardHeader className="flex-row items-center gap-3">
                        <CalendarDays className="size-5 text-emerald-200" />
                        <div>
                          <CardTitle>
                            {new Date(game.playedAt).toLocaleString("es-ES", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </CardTitle>
                          <CardDescription className="mt-1">Ver sala de juego</CardDescription>
                        </div>
                      </CardHeader>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
      {error && <p className="text-sm text-red-300">{error}</p>}
    </PageFrame>
  );
}
