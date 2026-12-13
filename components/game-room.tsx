"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Check, Copy, DoorOpen, UserRound, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageFrame } from "@/components/app-header";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { GameDetails } from "@/lib/types";

export function GameRoom() {
  const { gameId } = useParams<{ gameId: string }>();
  const [details, setDetails] = useState<GameDetails | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    requestJson<GameDetails>(`/api/games/${gameId}`)
      .then(setDetails)
      .catch((cause: unknown) => setError(errorMessage(cause)));
  }, [gameId]);

  async function copyGameId() {
    try {
      await navigator.clipboard.writeText(gameId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("No se pudo copiar. Selecciona y copia el ID manualmente.");
    }
  }

  return (
    <PageFrame
      description={details ? `${details.campaign.name}${details.chapter ? ` · ${details.chapter.name}` : ""}` : ""}
      eyebrow="Sala de partida"
      title={details ? new Date(details.game.playedAt).toLocaleString("es-ES", {
        dateStyle: "full",
        timeStyle: "short",
      }) : error ? "No se encontró la partida" : "Cargando partida…"}
    >
      {details && (
        <div className="grid gap-8">
          <Card className="border-emerald-200/20 bg-emerald-200/[0.04]">
            <CardHeader>
              <CardTitle className="text-base">Comparte esta partida</CardTitle>
              <CardDescription>
                Tus amigos pueden usar este ID en «Unirse a partida». No hace falta crear una cuenta.
              </CardDescription>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <code className="max-w-full break-all rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs text-emerald-100">
                  {details.game.id}
                </code>
                <Button className="rounded-full" onClick={copyGameId} type="button" variant="outline">
                  {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                  {copied ? "Copiado" : "Copiar ID"}
                </Button>
              </div>
            </CardHeader>
          </Card>

          <section>
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <Users aria-hidden="true" className="size-5 text-emerald-200" />
                En la mesa ({details.players.length})
              </h2>
              <Button
                className="rounded-full bg-emerald-200 text-zinc-950 hover:bg-emerald-100"
                render={<Link href={`/games/${gameId}/choose-player`} />}
              >
                <DoorOpen aria-hidden="true" />
                Elegir papel
              </Button>
            </div>
            {details.players.length === 0 ? (
              <p className="rounded-xl border border-dashed border-white/15 p-6 text-sm text-muted-foreground">
                Todavía no hay nadie. Comparte el ID para que se una el grupo.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {details.players.map((player) => (
                  <Card className="border-white/10 bg-white/[0.03]" key={player.id}>
                    <CardHeader className="flex-row items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-full bg-emerald-200/10 text-emerald-200">
                        <UserRound aria-hidden="true" className="size-5" />
                      </span>
                      <div className="min-w-0">
                        <CardTitle className="truncate">
                          {player.role === "master" ? `${player.playerName} · Master` : player.character?.name ?? player.playerName}
                        </CardTitle>
                        <CardDescription>
                          {player.role === "master" ? "Dirige la partida" : `Jugador: ${player.playerName}`}
                        </CardDescription>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            )}
          </section>
          <div className="flex flex-wrap gap-3">
            <Button className="rounded-full" render={<Link href={`/campaigns/${details.game.campaignId}`} />} variant="outline">
              Ver campaña
            </Button>
          </div>
        </div>
      )}
      {error && <p className="text-sm text-red-300">{error}</p>}
    </PageFrame>
  );
}
