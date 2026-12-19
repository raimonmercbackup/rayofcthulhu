"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { DoorOpen, UserRound, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageFrame } from "@/components/app-header";
import { GameNoteList } from "@/components/game-note-list";
import { useLanguage } from "@/components/language-provider";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { GameDetails, GameNote } from "@/lib/types";

export function GameRoom() {
  const { gameId } = useParams<{ gameId: string }>();
  const { language } = useLanguage();
  const [details, setDetails] = useState<GameDetails | null>(null);
  const [error, setError] = useState("");
  const [notes, setNotes] = useState<GameNote[] | null>(null);
  const [notesError, setNotesError] = useState("");

  useEffect(() => {
    requestJson<GameDetails>(`/api/games/${gameId}`)
      .then(setDetails)
      .catch((cause: unknown) => setError(errorMessage(cause)));
  }, [gameId]);

  useEffect(() => {
    let active = true;
    setNotes(null);
    setNotesError("");
    requestJson<{ notes: GameNote[] }>(`/api/games/${gameId}/recap`)
      .then((result) => { if (active) setNotes(result.notes); })
      .catch((cause: unknown) => { if (active) setNotesError(errorMessage(cause)); });
    return () => { active = false; };
  }, [gameId]);

  return (
    <PageFrame
      description={details ? `${details.campaign.name}${details.chapter ? ` · ${details.chapter.name}` : ""}` : ""}
      descriptionIsUserContent
      eyebrow="Sala de partida"
      title={details ? new Date(details.game.playedAt).toLocaleString(language, {
        dateStyle: "full",
        timeStyle: "short",
      }) : error ? "No se encontró la partida" : "Cargando partida…"}
    >
      {details && (
        <div className="grid gap-8">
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
                        <CardTitle className="truncate" translate="no">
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
          <section className="grid gap-4">
            <div>
              <h2 className="text-lg font-semibold">Notas de la partida</h2>
              <p className="mt-1 text-sm text-muted-foreground">Historial cronológico de toda la mesa.</p>
            </div>
            {notesError ? (
              <p className="text-sm text-red-300" role="alert">{notesError}</p>
            ) : notes === null ? (
              <p className="text-sm text-muted-foreground">Cargando notas…</p>
            ) : (
              <GameNoteList notes={notes} />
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
