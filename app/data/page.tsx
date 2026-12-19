"use client";

import Link from "next/link";
import { BriefcaseBusiness, BookOpenText, CalendarDays, ScrollText, UsersRound } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageFrame } from "@/components/app-header";
import { useLanguage } from "@/components/language-provider";

const dataSections = [
  {
    href: "/campaigns",
    title: "campaigns",
    description: "campaignsDataDescription",
    icon: ScrollText,
  },
  {
    href: "/games",
    title: "games",
    description: "gamesDataDescription",
    icon: CalendarDays,
  },
  {
    href: "/characters",
    title: "characters",
    description: "charactersDataDescription",
    icon: UsersRound,
  },
  {
    href: "/skills",
    title: "skills",
    description: "skillsDataDescription",
    icon: BookOpenText,
  },
  {
    href: "/occupations",
    title: "occupations",
    description: "occupationsDataDescription",
    icon: BriefcaseBusiness,
  },
] as const;

export default function DataPage() {
  const { t } = useLanguage();

  return (
    <PageFrame
      description={t("dataDescription")}
      eyebrow={t("archive")}
      title={t("data")}
      titleIsUserContent
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {dataSections.map(({ description, href, icon: Icon, title }) => (
          <Link href={href} key={href}>
            <Card className="h-full border-white/10 bg-white/[0.03] transition-colors hover:border-emerald-200/30 hover:bg-white/[0.05]">
              <CardHeader>
                <Icon aria-hidden="true" className="size-5 text-emerald-200" />
                <CardTitle>{t(title)}</CardTitle>
                <CardDescription>{t(description)}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </PageFrame>
  );
}
