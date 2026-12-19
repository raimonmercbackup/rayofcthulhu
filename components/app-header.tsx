import Link from "next/link";
import { Eye } from "lucide-react";
import { HeaderDiceRoller } from "@/components/header-dice-roller";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-white/10 bg-background py-3">
      <Link className="flex items-center gap-3" href="/">
        <span className="grid size-9 place-items-center rounded-full border border-emerald-300/30 bg-emerald-300/10 text-emerald-200">
          <Eye aria-hidden="true" className="size-4" />
        </span>
        <span className="grid gap-0.5">
          <span className="text-xs font-semibold tracking-[0.1em] uppercase sm:text-sm sm:tracking-[0.18em]">
            Ray of Cthulhu
          </span>
          <span className="hidden font-mono text-[0.6rem] tracking-[0.14em] text-muted-foreground uppercase sm:block">
            Archivo de investigación · Est. 1936
          </span>
        </span>
      </Link>
      <nav className="flex items-center gap-3 text-sm text-muted-foreground sm:gap-5">
        <Link className="transition-colors hover:text-foreground" href="/data">
          Datos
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
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="archive-page relative min-h-screen bg-background text-foreground">
      <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col px-4 sm:px-10">
        <AppHeader />
        <section className="flex-1 py-8 sm:py-14">
          <p className="text-xs tracking-[0.25em] text-emerald-200 uppercase">{eyebrow}</p>
          <h1 className="font-heading mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            {title}
          </h1>
          {description && (
            <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">{description}</p>
          )}
          <div className="mt-8">{children}</div>
        </section>
        <footer className="border-t border-white/10 py-5 text-xs text-muted-foreground">
          Ray of Cthulhu · Ningún investigador debería ir solo.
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
