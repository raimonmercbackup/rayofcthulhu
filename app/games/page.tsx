"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageFrame } from "@/components/app-header";
import { DeleteRecordButton } from "@/components/delete-record-button";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { Campaign, Game } from "@/lib/types";

export default function GamesPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      requestJson<{ games: Game[] }>("/api/games"),
      requestJson<{ campaigns: Campaign[] }>("/api/campaigns"),
    ])
      .then(([gameResult, campaignResult]) => {
        if (!active) return;
        setGames(gameResult.games);
        setCampaigns(campaignResult.campaigns);
      })
      .catch((cause: unknown) => {
        if (active) setError(errorMessage(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  return (
    <PageFrame
      description="Las partidas preparadas y jugadas en tus campañas."
      eyebrow="Archivo"
      title="Partidas"
    >
      <Button
        className="mb-6 rounded-full bg-emerald-200 text-zinc-950 hover:bg-emerald-100"
        render={<Link href="/new-game" />}
      >
        <Plus aria-hidden="true" />
        Nueva partida
      </Button>
      {loading ? (
        <p className="text-sm text-muted-foreground">Cargando partidas…</p>
      ) : error ? (
        <p className="text-sm text-red-300" role="alert">{error}</p>
      ) : games.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/15 p-8 text-center">
          <CalendarDays aria-hidden="true" className="mx-auto size-7 text-emerald-200" />
          <p className="mt-3 font-medium">Todavía no hay partidas</p>
          <p className="mt-1 text-sm text-muted-foreground">Crea la primera para empezar a jugar.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {games.map((game) => {
            const campaign = campaigns.find((item) => item.id === game.campaignId);
            const chapter = campaign?.chapters.find((item) => item.id === game.chapterId);
            return (
              <article className="relative" key={game.id}>
                <Link href={`/games/${game.id}`}>
                  <Card className="h-full border-white/10 bg-white/[0.03] transition hover:border-emerald-200/30 hover:bg-white/[0.05]">
                    <CardHeader>
                      <div className="flex items-start justify-between gap-3 pr-12">
                        <CardTitle>{campaign?.name ?? "Campaña no disponible"}</CardTitle>
                        <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-emerald-200" />
                      </div>
                      {chapter && <CardDescription>{chapter.name}</CardDescription>}
                      <p className="text-sm text-muted-foreground">
                        {new Date(game.playedAt).toLocaleString("es-ES", {
                          dateStyle: "long",
                          timeStyle: "short",
                        })}
                      </p>
                      <p className="pt-2 text-xs text-emerald-200">
                        {game.finishedAt ? "Finalizada" : game.startedAt ? "En curso" : "En espera"}
                      </p>
                    </CardHeader>
                  </Card>
                </Link>
                <div className="absolute right-4 top-4">
                  <DeleteRecordButton
                    description="Se eliminarán sus participantes y notas. La campaña y los personajes se conservarán."
                    endpoint={`/api/games/${game.id}`}
                    name={`la partida de ${campaign?.name ?? "campaña no disponible"} del ${new Date(game.playedAt).toLocaleString("es-ES")}`}
                    onDeleted={() => setGames((current) => current.filter((item) => item.id !== game.id))}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </PageFrame>
  );
}
