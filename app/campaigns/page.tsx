"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageFrame } from "@/components/app-header";
import { DeleteRecordButton } from "@/components/delete-record-button";
import { useLanguage } from "@/components/language-provider";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { Campaign } from "@/lib/types";

export default function CampaignsPage() {
  const { t } = useLanguage();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    requestJson<{ campaigns: Campaign[] }>("/api/campaigns")
      .then(({ campaigns: records }) => setCampaigns(records))
      .catch((cause: unknown) => setError(errorMessage(cause)));
  }, []);

  return (
    <PageFrame
      description={t("campaignsDescription")}
      eyebrow={t("archive")}
      title={t("campaigns")}
    >
      <div className="mb-6">
        <Button
          className="rounded-full bg-emerald-200 text-zinc-950 hover:bg-emerald-100"
          render={<Link href="/new-campaign" />}
        >
          <Plus aria-hidden="true" />
          {t("newCampaign")}
        </Button>
      </div>
      {error && <p className="text-sm text-red-300">{error}</p>}
      {campaigns.length === 0 && !error ? (
        <div className="rounded-xl border border-dashed border-white/15 p-8 text-center">
          <BookOpen aria-hidden="true" className="mx-auto size-7 text-emerald-200" />
          <p className="mt-3 font-medium">{t("noCampaigns")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("createFirstCampaign")}</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {campaigns.map((campaign) => (
            <article className="relative" key={campaign.id}>
              <Link href={`/campaigns/${campaign.id}`}>
                <Card className="h-full border-white/10 bg-white/[0.03] transition hover:border-emerald-200/30 hover:bg-white/[0.05]">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3 pr-12">
                      <CardTitle translate="no">{campaign.name}</CardTitle>
                      <ArrowUpRight aria-hidden="true" className="size-4 text-emerald-200" />
                    </div>
                    <CardDescription
                      className="line-clamp-3 leading-6"
                      translate={campaign.description ? "no" : undefined}
                    >
                      {campaign.description || t("noDescription")}
                    </CardDescription>
                    <p className="pt-2 text-xs text-muted-foreground">
                      {campaign.oneShot ? t("oneShot") : `${campaign.chapters.length} ${t("chapters")}`}
                    </p>
                  </CardHeader>
                </Card>
              </Link>
              <div className="absolute right-4 top-4">
                <DeleteRecordButton
                  description={t("deleteCampaignDescription")}
                  endpoint={`/api/campaigns/${campaign.id}`}
                  name={`${t("deleteCampaign")} ${campaign.name}`}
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
