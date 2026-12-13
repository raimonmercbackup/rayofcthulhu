"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { BookOpen, Eye, UserRound, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageFrame } from "@/components/app-header";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { GameDetails } from "@/lib/types";

export function GamePerspective({ mode }: { mode: "master" | "player" }) {
  const { gameId, characterId } = useParams<{ gameId: string; characterId?: string }>();
  const [details, setDetails] = useState<GameDetails | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    requestJson<GameDetails>(`/api/games/${gameId}`)
      .then(setDetails)
      .catch((cause: unknown) => setError(errorMessage(cause)));
  }, [gameId]);

  const playerCharacter =
    mode === "player"
      ? details?.players.find((player) => player.characterId === characterId)?.character
      : null;

  return (
    <PageFrame
      description={details ? `${details.campaign.name}${details.chapter ? ` · ${details.chapter.name}` : ""}` : ""}
      eyebrow={mode === "master" ? "Vista del master" : "Vista del investigador"}
      title={
        mode === "player"
          ? playerCharacter?.name ?? (error ? "No se encontró la partida" : "Preparando tu investigador…")
          : details
            ? "Mesa de dirección"
            : error
              ? "No se encontró la partida"
              : "Preparando la sala…"
      }
    >
      {details && (
        <div className="grid gap-8">
          {mode === "master" ? (
            <Card className="border-emerald-200/20 bg-emerald-200/[0.04]">
              <CardHeader>
                <Eye aria-hidden="true" className="size-5 text-emerald-200" />
                <CardTitle>La mesa es tuya</CardTitle>
                <CardDescription className="leading-6">
                  Esta vista reúne la información básica para dirigir. Comparte el código de la
                  sala para que tus jugadores puedan entrar.
                </CardDescription>
                <Button
                  className="mt-3 w-fit rounded-full"
                  render={<Link href={`/games/${gameId}`} />}
                  variant="outline"
                >
                  Volver a la sala y compartir el ID
                </Button>
              </CardHeader>
            </Card>
          ) : (
            <Card className="border-emerald-200/20 bg-emerald-200/[0.04]">
              <CardHeader className="flex-row items-center gap-4">
                {playerCharacter?.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img alt="" className="size-14 rounded-full object-cover" src={playerCharacter.photoUrl} />
                ) : (
                  <span className="grid size-14 place-items-center rounded-full bg-emerald-200/10 text-emerald-200">
                    <UserRound aria-hidden="true" className="size-6" />
                  </span>
                )}
                <div>
                  <CardTitle>{playerCharacter?.name ?? "Investigador"}</CardTitle>
                  <CardDescription>Jugador: {playerCharacter?.playerName ?? "—"}</CardDescription>
                </div>
              </CardHeader>
            </Card>
          )}

          <section>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
              <Users aria-hidden="true" className="size-5 text-emerald-200" />
              Grupo de investigación
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {details.players.map((player) => (
                <Card className="border-white/10 bg-white/[0.03]" key={player.id}>
                  <CardHeader className="flex-row items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-full bg-emerald-200/10 text-emerald-200">
                      {player.role === "master" ? (
                        <Eye aria-hidden="true" className="size-5" />
                      ) : (
                        <UserRound aria-hidden="true" className="size-5" />
                      )}
                    </span>
                    <div>
                      <CardTitle>
                        {player.role === "master"
                          ? `${player.playerName} · Master`
                          : player.character?.name ?? player.playerName}
                      </CardTitle>
                      <CardDescription>
                        {player.role === "master" ? "Dirige la partida" : player.playerName}
                      </CardDescription>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </section>

          {mode === "player" && playerCharacter && (
            <Button className="w-fit rounded-full" render={<Link href={`/characters/${playerCharacter.id}`} />} variant="outline">
              <BookOpen aria-hidden="true" />
              Ver ficha del personaje
            </Button>
          )}
        </div>
      )}
      {error && <p className="text-sm text-red-300">{error}</p>}
    </PageFrame>
  );
}
