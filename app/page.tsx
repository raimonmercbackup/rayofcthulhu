"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Eye, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AppHeader } from "@/components/app-header";
import { inputClassName } from "@/components/app-header";

export default function Home() {
  const [joinOpen, setJoinOpen] = useState(false);
  const [gameId, setGameId] = useState("");
  const [error, setError] = useState("");

  function joinGame(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = gameId.trim();
    if (!id) {
      setError("Introduce el ID que te ha compartido el master.");
      return;
    }
    window.location.assign(`/games/${encodeURIComponent(id)}/choose-player`);
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,oklch(0.42_0.12_175/0.18),transparent_55%)]"
      />
      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-6 sm:px-10 lg:px-12">
        <AppHeader />
        <section className="grid flex-1 items-center gap-12 py-16 md:grid-cols-[1.2fr_0.8fr] md:py-24">
          <div className="max-w-2xl">
            <p className="mb-6 text-xs font-medium tracking-[0.3em] text-emerald-200 uppercase">
              Tu mesa de juego, al otro lado de la niebla
            </p>
            <h1 className="font-heading text-5xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-7xl">
              Prepara la partida.
              <br />
              <span className="text-emerald-200">Enfrenta lo desconocido.</span>
            </h1>
            <p className="mt-7 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg">
              Organiza campañas, comparte el código de tu partida y reúne a tus
              investigadores. Tú llevas el misterio; nosotros, las notas.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button
                className="h-11 rounded-full bg-emerald-200 px-6 text-zinc-950 hover:bg-emerald-100"
                render={<Link href="/new-game" />}
              >
                Crear partida
                <ArrowDown aria-hidden="true" />
              </Button>
              <Button
                className="h-11 rounded-full border-white/15 px-6"
                onClick={() => {
                  setError("");
                  setJoinOpen(true);
                }}
                variant="outline"
              >
                Unirse a partida
                <ArrowUpRight aria-hidden="true" />
              </Button>
            </div>
            <div className="mt-6 flex gap-5 text-sm text-muted-foreground">
              <Link className="hover:text-foreground" href="/campaigns">
                Ver campañas
              </Link>
              <Link className="hover:text-foreground" href="/characters">
                Mis personajes
              </Link>
            </div>
          </div>

          <Card className="border-white/10 bg-white/[0.03] shadow-2xl shadow-emerald-950/20">
            <CardHeader className="border-b border-white/10 pb-5">
              <p className="text-xs tracking-[0.2em] text-emerald-200 uppercase">
                Archivo de la sociedad
              </p>
              <CardTitle className="font-heading mt-3 text-2xl">
                El faro sigue encendido.
              </CardTitle>
              <p className="text-sm leading-6 text-muted-foreground">
                Pero nadie recuerda haberlo construido.
              </p>
            </CardHeader>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Próximo paso</span>
                <span className="text-foreground/80">Reúne a tus investigadores</span>
              </div>
              <div className="mt-4 h-px bg-white/10" />
              <p className="mt-4 flex items-center gap-2 text-xs text-emerald-200">
                <Eye aria-hidden="true" className="size-4" />
                Sin cuentas. Solo tú y tu grupo.
              </p>
            </CardContent>
          </Card>
        </section>
        <footer className="border-t border-white/10 py-5 text-xs text-muted-foreground">
          Ray of Cthulhu · Una herramienta para tus partidas de Call of Cthulhu.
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
                  Invitación
                </p>
                <h2 className="font-heading mt-2 text-2xl font-semibold" id="join-title">
                  Unirse a una partida
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Pide al master el ID de la partida y escríbelo aquí.
                </p>
              </div>
              <button
                aria-label="Cerrar"
                className="rounded-full p-2 text-muted-foreground hover:bg-white/10 hover:text-foreground"
                onClick={() => setJoinOpen(false)}
                type="button"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>
            <form className="mt-6 grid gap-4" onSubmit={joinGame}>
              <label className="grid gap-2 text-sm font-medium" htmlFor="game-id">
                ID de partida
                <input
                  autoFocus
                  className={inputClassName}
                  id="game-id"
                  onChange={(event) => setGameId(event.target.value)}
                  placeholder="Pega aquí el código"
                  value={gameId}
                />
              </label>
              {error && <p className="text-sm text-red-300">{error}</p>}
              <Button className="h-10 rounded-full bg-emerald-200 text-zinc-950 hover:bg-emerald-100" type="submit">
                Continuar
              </Button>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
