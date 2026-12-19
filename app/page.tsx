"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppHeader } from "@/components/app-header";
import { inputClassName } from "@/components/app-header";
import { useLanguage } from "@/components/language-provider";

export default function Home() {
  const { t } = useLanguage();
  const [joinOpen, setJoinOpen] = useState(false);
  const [gameId, setGameId] = useState("");
  const [error, setError] = useState(false);

  function joinGame(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = gameId.trim();
    if (!id) {
      setError(true);
      return;
    }
    window.location.assign(`/games/${encodeURIComponent(id)}/choose-player`);
  }

  return (
    <main className="archive-page relative min-h-screen bg-background text-foreground">
      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-4 sm:px-10 lg:px-12">
        <AppHeader />
        <section className="flex flex-1 items-center justify-center py-16 md:py-24">
          <div className="flex w-full max-w-md flex-col items-center text-center">
            <h1 className="font-heading text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
              Ray of Cthulhu
            </h1>
            <img alt="" className="mt-8 size-36 sm:size-44" src="/icon.svg" />
            <p className="mt-8 text-base text-muted-foreground sm:text-lg">
              {t("enterHorror")}
            </p>
            <div className="mt-9 grid w-full grid-cols-2 gap-3">
              <Button
                className="h-auto min-h-12 min-w-0 rounded-full bg-emerald-200 px-2 py-2 text-xs whitespace-normal text-zinc-950 hover:bg-emerald-100 sm:px-4 sm:text-sm"
                render={<Link href="/new-game" />}
              >
                {t("createGame")}
              </Button>
              <Button
                className="h-auto min-h-12 min-w-0 rounded-full border-white/15 px-2 py-2 text-xs whitespace-normal sm:px-4 sm:text-sm"
                onClick={() => {
                  setError(false);
                  setJoinOpen(true);
                }}
                variant="outline"
              >
                {t("joinGame")}
              </Button>
            </div>
          </div>
        </section>
        <footer className="border-t border-white/10 py-5 text-xs text-muted-foreground">
          {t("homeFooter")}
        </footer>
      </div>

      {joinOpen && (
        <div
          className="fixed inset-0 z-10 grid place-items-center bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setJoinOpen(false);
          }}
        >
          <section
            aria-labelledby="join-title"
            aria-modal="true"
            className="w-full max-w-md rounded-xl border border-white/15 bg-zinc-950 p-6 shadow-2xl"
            role="dialog"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs tracking-[0.2em] text-emerald-200 uppercase">
                  {t("invitation")}
                </p>
                <h2 className="font-heading mt-2 text-2xl font-semibold" id="join-title">
                  {t("joinTitle")}
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {t("joinDescription")}
                </p>
              </div>
              <button
                aria-label={t("close")}
                className="rounded-full p-2 text-muted-foreground hover:bg-white/10 hover:text-foreground"
                onClick={() => setJoinOpen(false)}
                type="button"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>
            <form className="mt-6 grid gap-4" onSubmit={joinGame}>
              <label className="grid gap-2 text-sm font-medium" htmlFor="game-id">
                {t("gameId")}
                <input
                  autoFocus
                  className={inputClassName}
                  id="game-id"
                  onChange={(event) => setGameId(event.target.value)}
                  placeholder={t("pasteCode")}
                  value={gameId}
                />
              </label>
              {error && <p className="text-sm text-red-300">{t("missingGameId")}</p>}
              <Button className="h-10 rounded-full bg-emerald-200 text-zinc-950 hover:bg-emerald-100" type="submit">
                {t("continue")}
              </Button>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
