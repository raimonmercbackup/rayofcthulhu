"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { BookOpen, Check, Copy, Play, UserRound, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageFrame } from "@/components/app-header";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { Game, GameDetails } from "@/lib/types";

export function GamePerspective({ mode }: { mode: "master" | "player" }) {
  const { gameId, characterId } = useParams<{ gameId: string; characterId?: string }>();
  const latestDetails = useRef<GameDetails | null>(null);
  const announcementTimeout = useRef<number | null>(null);
  const [details, setDetails] = useState<GameDetails | null>(null);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [copied, setCopied] = useState(false);
  const [starting, setStarting] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const playerCharacter =
    mode === "player"
      ? details?.players.find((player) => player.characterId === characterId)?.character
      : null;
  const players = details?.players.filter((player) => player.role === "player") ?? [];

  const notify = useCallback((message: string) => {
    setAnnouncement(message);
    if (announcementTimeout.current !== null) {
      window.clearTimeout(announcementTimeout.current);
    }
    announcementTimeout.current = window.setTimeout(() => {
      setAnnouncement("");
      announcementTimeout.current = null;
    }, 6000);
  }, []);

  async function copyGameId() {
    try {
      await navigator.clipboard.writeText(gameId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setActionError("No se pudo copiar. Selecciona y copia el ID manualmente.");
    }
  }

  async function startGame() {
    setActionError("");
    setStarting(true);

    try {
      const { game } = await requestJson<{ game: Game }>(`/api/games/${gameId}`, {
        method: "PATCH",
      });
      if (latestDetails.current) {
        latestDetails.current = { ...latestDetails.current, game };
      }
      setDetails((current) => (current ? { ...current, game } : current));
    } catch (cause) {
      setActionError(errorMessage(cause));
    } finally {
      setStarting(false);
    }
  }

  useEffect(() => {
    let active = true;
    let timeoutId: number | undefined;
    latestDetails.current = null;
    setDetails(null);
    setError("");
    setAnnouncement("");

    async function loadDetails() {
      try {
        const result = await requestJson<GameDetails>(`/api/games/${gameId}`);
        if (active) {
          const previous = latestDetails.current;
          if (previous) {
            const joinedPlayers =
              mode === "master"
                ? result.players.filter(
                    (player) =>
                      player.role === "player" &&
                      !previous.players.some((previousPlayer) => previousPlayer.id === player.id),
                  )
                : [];
            const messages = joinedPlayers.map(
              (player) => `${player.character?.name ?? player.playerName} se ha unido a la partida.`,
            );

            if (!previous.game.startedAt && result.game.startedAt) {
              messages.push(
                mode === "player"
                  ? "El master ha iniciado la partida."
                  : "La partida ha comenzado.",
              );
            }

            if (messages.length > 0) {
              notify(messages.join(" "));
            }
          }
          latestDetails.current = result;
          setDetails(result);
          setError("");
        }
      } catch (cause) {
        if (active) {
          setError(errorMessage(cause));
        }
      } finally {
        if (active) {
          timeoutId = window.setTimeout(() => void loadDetails(), 2500);
        }
      }
    }

    void loadDetails();

    return () => {
      active = false;
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
      if (announcementTimeout.current !== null) {
        window.clearTimeout(announcementTimeout.current);
      }
    };
  }, [gameId, mode, notify]);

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
              : "Cargando partida…"
      }
    >
      {details && (
        <div className="grid gap-8">
          {announcement && (
            <p
              aria-live="polite"
              className="border border-emerald-200/30 bg-emerald-200/[0.06] px-4 py-3 text-sm text-emerald-100"
              role="status"
            >
              {announcement}
            </p>
          )}
          <Card className="border-emerald-200/20 bg-emerald-200/[0.04]">
            <CardHeader>
              <CardTitle className="text-base">ID de partida</CardTitle>
              <CardDescription>
                Comparte este ID para que los jugadores puedan unirse.
              </CardDescription>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <code className="max-w-full break-all border border-white/10 bg-black/30 px-3 py-2 font-mono text-xs text-emerald-100">
                  {details.game.id}
                </code>
                <Button className="rounded-full" onClick={copyGameId} type="button" variant="outline">
                  {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                  {copied ? "Copiado" : "Copiar ID"}
                </Button>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <CardDescription>
                  {details.game.startedAt
                    ? `Partida iniciada · ${new Date(details.game.startedAt).toLocaleString("es-ES")}`
                    : "La partida aún no ha comenzado."}
                </CardDescription>
                {mode === "master" && (
                  <Button
                    className="rounded-full"
                    disabled={starting || Boolean(details.game.startedAt)}
                    onClick={startGame}
                    type="button"
                  >
                    <Play aria-hidden="true" />
                    {details.game.startedAt ? "Partida iniciada" : starting ? "Iniciando…" : "Start game"}
                  </Button>
                )}
              </div>
            </CardHeader>
          </Card>

          {mode === "player" && (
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
              Grupo de investigación ({players.length})
            </h2>
            {players.length === 0 ? (
              <p className="text-sm text-muted-foreground">Esperando a que se unan los jugadores.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {players.map((player) => (
                  <Card className="border-white/10 bg-white/[0.03]" key={player.id}>
                    <CardHeader className="flex-row items-center gap-3">
                      {player.character?.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          alt={`Retrato de ${player.character.name}`}
                          className="size-10 rounded-full object-cover"
                          src={player.character.photoUrl}
                        />
                      ) : (
                        <span className="grid size-10 place-items-center rounded-full bg-emerald-200/10 text-emerald-200">
                          <UserRound aria-hidden="true" className="size-5" />
                        </span>
                      )}
                      <div className="min-w-0">
                        <CardTitle className="truncate">
                          {player.character?.name ?? player.playerName}
                        </CardTitle>
                        <CardDescription>Jugador: {player.playerName}</CardDescription>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            )}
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
      {actionError && <p className="text-sm text-red-300">{actionError}</p>}
    </PageFrame>
  );
}
