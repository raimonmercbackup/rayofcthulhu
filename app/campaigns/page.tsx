"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageFrame } from "@/components/app-header";
import { DeleteRecordButton } from "@/components/delete-record-button";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { Campaign } from "@/lib/types";

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    requestJson<{ campaigns: Campaign[] }>("/api/campaigns")
      .then(({ campaigns: records }) => setCampaigns(records))
      .catch((cause: unknown) => setError(errorMessage(cause)));
  }, []);

  return (
    <PageFrame
      description="Tus historias y aventuras preparadas para la mesa."
      eyebrow="Archivo"
      title="Campañas"
    >
      <div className="mb-6">
        <Button
          className="rounded-full bg-emerald-200 text-zinc-950 hover:bg-emerald-100"
          render={<Link href="/new-campaign" />}
        >
          <Plus aria-hidden="true" />
          Nueva campaña
        </Button>
      </div>
      {error && <p className="text-sm text-red-300">{error}</p>}
      {campaigns.length === 0 && !error ? (
        <div className="rounded-xl border border-dashed border-white/15 p-8 text-center">
          <BookOpen aria-hidden="true" className="mx-auto size-7 text-emerald-200" />
          <p className="mt-3 font-medium">Todavía no hay campañas</p>
          <p className="mt-1 text-sm text-muted-foreground">Crea la primera para empezar a jugar.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {campaigns.map((campaign) => (
            <article className="relative" key={campaign.id}>
              <Link href={`/campaigns/${campaign.id}`}>
                <Card className="h-full border-white/10 bg-white/[0.03] transition hover:border-emerald-200/30 hover:bg-white/[0.05]">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3 pr-12">
                      <CardTitle>{campaign.name}</CardTitle>
                      <ArrowUpRight aria-hidden="true" className="size-4 text-emerald-200" />
                    </div>
                    <CardDescription className="line-clamp-3 leading-6">
                      {campaign.description || "Sin descripción todavía."}
                    </CardDescription>
                    <p className="pt-2 text-xs text-muted-foreground">
                      {campaign.oneShot ? "Partida única" : `${campaign.chapters.length} capítulos`}
                    </p>
                  </CardHeader>
                </Card>
              </Link>
              <div className="absolute right-4 top-4">
                <DeleteRecordButton
                  description="Se eliminarán sus capítulos, partidas, notas e imágenes. Los personajes se conservarán."
                  endpoint={`/api/campaigns/${campaign.id}`}
                  name={`la campaña ${campaign.name}`}
                  onDeleted={() => setCampaigns((current) => current.filter((item) => item.id !== campaign.id))}
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </PageFrame>
  );
}
