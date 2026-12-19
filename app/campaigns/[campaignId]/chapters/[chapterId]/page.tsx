"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageFrame } from "@/components/app-header";
import { useLanguage } from "@/components/language-provider";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { Campaign, Chapter, Game } from "@/lib/types";

export default function ChapterDetailPage() {
  const { chapterId } = useParams<{ campaignId: string; chapterId: string }>();
  const { language } = useLanguage();
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [games, setGames] = useState<Game[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    requestJson<{ chapter: Chapter; campaign: Campaign; games: Game[] }>(
      `/api/chapters/${chapterId}`,
    )
      .then((result) => {
        setChapter(result.chapter);
        setCampaign(result.campaign);
        setGames(result.games);
      })
      .catch((cause: unknown) => setError(errorMessage(cause)));
  }, [chapterId]);

  return (
    <PageFrame
      description={chapter?.description || campaign?.name || "Sesiones de este capítulo."}
      descriptionIsUserContent={Boolean(chapter?.description || campaign?.name)}
      eyebrow={campaign?.name ?? "Capítulo"}
      eyebrowIsUserContent={Boolean(campaign)}
      title={chapter?.name ?? (error ? "No se encontró el capítulo" : "Cargando capítulo…")}
      titleIsUserContent={Boolean(chapter)}
    >
      <h2 className="mb-4 text-lg font-semibold">Partidas del capítulo</h2>
      {games.length === 0 && !error ? (
        <p className="text-sm text-muted-foreground">Todavía no hay partidas en este capítulo.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {games.map((game) => (
            <Link href={`/games/${game.id}`} key={game.id}>
              <Card className="border-white/10 bg-white/[0.03]">
                <CardHeader className="flex-row items-center gap-3">
                  <CalendarDays className="size-5 text-emerald-200" />
                  <div>
                    <CardTitle>
                      {new Date(game.playedAt).toLocaleString(language, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </CardTitle>
                    <CardDescription>Ver partida</CardDescription>
                  </div>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
      {error && <p className="mt-4 text-sm text-red-300">{error}</p>}
    </PageFrame>
  );
}
