"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageFrame } from "@/components/app-header";
import { DeleteRecordButton } from "@/components/delete-record-button";
import { useLanguage } from "@/components/language-provider";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { Campaign, Game } from "@/lib/types";

export default function GamesPage() {
  const { language, t } = useLanguage();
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
      description={t("gamesDescription")}
      eyebrow={t("archive")}
      title={t("games")}
    >
      <Button
        className="mb-6 rounded-full bg-emerald-200 text-zinc-950 hover:bg-emerald-100"
        render={<Link href="/new-game" />}
      >
        <Plus aria-hidden="true" />
        {t("newGame")}
      </Button>
      {loading ? (
        <p className="text-sm text-muted-foreground">{t("loadingGames")}</p>
      ) : error ? (
        <p className="text-sm text-red-300" role="alert">{error}</p>
      ) : games.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/15 p-8 text-center">
          <CalendarDays aria-hidden="true" className="mx-auto size-7 text-emerald-200" />
          <p className="mt-3 font-medium">{t("noGames")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("createFirstGame")}</p>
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
                        <CardTitle translate={campaign ? "no" : undefined}>
                          {campaign?.name ?? t("missingCampaign")}
                        </CardTitle>
                        <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-emerald-200" />
                      </div>
                      {chapter && <CardDescription translate="no">{chapter.name}</CardDescription>}
                      <p className="text-sm text-muted-foreground">
                        {new Date(game.playedAt).toLocaleString(language, {
                          dateStyle: "long",
                          timeStyle: "short",
                        })}
                      </p>
                      <p className="pt-2 text-xs text-emerald-200">
                        {game.finishedAt ? t("finished") : game.startedAt ? t("inProgress") : t("waiting")}
                      </p>
                    </CardHeader>
                  </Card>
                </Link>
                <div className="absolute right-4 top-4">
                  <DeleteRecordButton
                    description={t("deleteGameDescription")}
                    endpoint={`/api/games/${game.id}`}
                    name={`${t("deleteGame")} ${campaign?.name ?? t("missingCampaign")} ${t("ofDate")} ${new Date(game.playedAt).toLocaleString(language)}`}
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
