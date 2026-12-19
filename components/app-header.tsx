"use client";

import Link from "next/link";
import { HeaderDiceRoller } from "@/components/header-dice-roller";
import { useLanguage } from "@/components/language-provider";

export function AppHeader() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-white/10 bg-background py-3">
      <Link aria-label="Ray of Cthulhu" className="flex min-w-0 items-center gap-2 sm:gap-3" href="/">
        <img alt="" aria-hidden="true" className="size-9 shrink-0" src="/icon.svg" />
        <span className="hidden gap-0.5 min-[380px]:grid">
          <span className="text-xs font-semibold tracking-[0.1em] uppercase sm:text-sm sm:tracking-[0.18em]">
            Ray of Cthulhu
          </span>
          <span className="hidden font-mono text-[0.6rem] tracking-[0.14em] text-muted-foreground uppercase sm:block">
            {t("archiveSubtitle")}
          </span>
        </span>
      </Link>
      <nav className="flex shrink-0 items-center gap-2 text-sm text-muted-foreground sm:gap-5">
        <select
          aria-label={t("language")}
          className="min-h-11 border border-white/15 bg-background px-1 text-xs text-foreground"
          onChange={(event) => {
            const value = event.target.value;
            if (value === "es" || value === "ca" || value === "en") setLanguage(value);
          }}
          value={language}
        >
          <option value="ca">CAT</option>
          <option value="es">ES</option>
          <option value="en">EN</option>
        </select>
        <Link className="transition-colors hover:text-foreground" href="/data">
          <span translate="no">{t("data")}</span>
        </Link>
        <HeaderDiceRoller />
      </nav>
    </header>
  );
}

export function PageFrame({
  eyebrow,
  title,
  description,
  eyebrowIsUserContent = false,
  titleIsUserContent = false,
  descriptionIsUserContent = false,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  eyebrowIsUserContent?: boolean;
  titleIsUserContent?: boolean;
  descriptionIsUserContent?: boolean;
  children: React.ReactNode;
}) {
  const { t } = useLanguage();
  return (
    <main className="archive-page relative min-h-screen bg-background text-foreground">
      <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col px-4 sm:px-10">
        <AppHeader />
        <section className="flex-1 py-8 sm:py-14">
          <p
            className="text-xs tracking-[0.25em] text-emerald-200 uppercase"
            translate={eyebrowIsUserContent ? "no" : undefined}
          >
            {eyebrow}
          </p>
          <h1
            className="font-heading mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"
            translate={titleIsUserContent ? "no" : undefined}
          >
            {title}
          </h1>
          {description && (
            <p
              className="mt-3 max-w-2xl leading-7 text-muted-foreground"
              translate={descriptionIsUserContent ? "no" : undefined}
            >
              {description}
            </p>
          )}
          <div className="mt-8">{children}</div>
        </section>
        <footer className="border-t border-white/10 py-5 text-xs text-muted-foreground">
          {t("footer")}
        </footer>
      </div>
    </main>
  );
}

export function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-2 text-sm font-medium">
      {label}
      {children}
    </label>
  );
}

export const inputClassName =
  "w-full rounded-lg border border-white/15 bg-black/20 px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-emerald-200/60 focus:ring-2 focus:ring-emerald-200/15";
