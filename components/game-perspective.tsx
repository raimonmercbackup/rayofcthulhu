"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { BookOpen, Check, Copy, Play, Trash2, UserRound, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageFrame } from "@/components/app-header";
import { CharacterProfileDetails } from "@/components/character-profile-details";
import { CharacterSheetView } from "@/components/character-sheet-view";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { GameDetails, GamePlayer } from "@/lib/types";

type PendingGameAction =
  | { type: "start" }
  | { type: "finish" }
  | { type: "removePlayer"; player: GamePlayer };

export function GamePerspective({ mode }: { mode: "master" | "player" }) {
  const { gameId, characterId } = useParams<{ gameId: string; characterId?: string }>();
  const latestDetails = useRef<GameDetails | null>(null);
  const announcementTimeout = useRef<number | null>(null);
  const [details, setDetails] = useState<GameDetails | null>(null);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [copied, setCopied] = useState<"id" | "link" | null>(null);
  const [shareLink, setShareLink] = useState("");
  const [pendingAction, setPendingAction] = useState<PendingGameAction | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<GamePlayer | null>(null);
  const [actionPending, setActionPending] = useState(false);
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

  async function copyToClipboard(value: string, copiedItem: "id" | "link") {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(copiedItem);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setActionError("No se pudo copiar. Selecciona y copia el texto manualmente.");
    }
  }

  async function confirmGameAction() {
    if (!pendingAction) return;

    setActionError("");
    setActionPending(true);

    try {
      if (pendingAction.type === "removePlayer") {
        await requestJson<{ participant: GamePlayer }>(
          `/api/games/${gameId}/players/${pendingAction.player.id}`,
          { method: "DELETE" },
        );
        if (latestDetails.current) {
          latestDetails.current = {
            ...latestDetails.current,
            players: latestDetails.current.players.filter(
              (player) => player.id !== pendingAction.player.id,
            ),
          };
        }
        setDetails((current) =>
          current
            ? {
                ...current,
                players: current.players.filter(
                  (player) => player.id !== pendingAction.player.id,
                ),
              }
            : current,
        );
      } else {
        const { game } = await requestJson<{ game: GameDetails["game"] }>(
          `/api/games/${gameId}`,
          {
            method: "PATCH",
            body: JSON.stringify({ action: pendingAction.type }),
          },
        );
        if (latestDetails.current) {
          latestDetails.current = { ...latestDetails.current, game };
        }
        setDetails((current) => (current ? { ...current, game } : current));
      }
      setPendingAction(null);
    } catch (cause) {
      setActionError(errorMessage(cause));
    } finally {
      setActionPending(false);
    }
  }

  useEffect(() => {
    let active = true;
    let timeoutId: number | undefined;
    latestDetails.current = null;
    setDetails(null);
    setError("");
    setAnnouncement("");
    setShareLink(`${window.location.origin}/games/${gameId}/choose-player`);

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

  useEffect(() => {
    if (!pendingAction && !selectedPlayer) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setPendingAction(null);
        setSelectedPlayer(null);
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [pendingAction, selectedPlayer]);

  const confirmationTitle =
    pendingAction?.type === "start"
      ? "¿Iniciar la partida?"
      : pendingAction?.type === "finish"
        ? "¿Finalizar la partida?"
        : "¿Quitar al jugador?";

  const confirmationDescription =
    pendingAction?.type === "start"
      ? "Los jugadores pasarán a la vista de juego."
      : pendingAction?.type === "finish"
        ? "La partida quedará marcada como finalizada."
        : pendingAction
          ? `Se quitará a ${pendingAction.player.character?.name ?? pendingAction.player.playerName} de esta partida. Su personaje no se eliminará.`
          : "";

  const confirmationLabel =
    pendingAction?.type === "start"
      ? "Iniciar partida"
      : pendingAction?.type === "finish"
        ? "Finalizar partida"
        : "Quitar jugador";

  return (
    <PageFrame
      description={details ? `${details.campaign.name}${details.chapter ? ` · ${details.chapter.name}` : ""}` : ""}
      eyebrow={mode === "master" ? "Vista del master" : "Vista del investigador"}
      title={
        mode === "player"
          ? playerCharacter?.name ?? (error ? "No se encontró la partida" : "Preparando tu investigador…")
          : details
            ? details.game.finishedAt
              ? "Partida finalizada"
              : details.game.startedAt
                ? "Partida en curso"
                : "Mesa de dirección"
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

          {mode === "master" ? (
            details.game.startedAt ? (
              <>
                <section>
                  <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
                    <Users aria-hidden="true" className="size-5 text-emerald-200" />
                    Investigadores ({players.length})
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {players.map((player) => (
                      <button
                        className="grid gap-3 border border-white/10 bg-white/[0.03] p-4 text-left transition hover:border-emerald-200/40 hover:bg-emerald-200/[0.06]"
                        key={player.id}
                        onClick={() => setSelectedPlayer(player)}
                        type="button"
                      >
                        {player.character?.photoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            alt=""
                            className="aspect-square w-full object-cover"
                            src={player.character.photoUrl}
                          />
                        ) : (
                          <span className="grid aspect-square w-full place-items-center bg-emerald-200/10 text-emerald-200">
                            <UserRound aria-hidden="true" className="size-12" />
                          </span>
                        )}
                        <span className="font-semibold">
                          {player.character?.name ?? player.playerName}
                        </span>
                        <span className="text-sm text-muted-foreground">{player.playerName}</span>
                      </button>
                    ))}
                  </div>
                </section>
                <div className="border-t border-white/10 pt-6">
                  <Button
                    className="rounded-full"
                    disabled={actionPending || Boolean(details.game.finishedAt)}
                    onClick={() => setPendingAction({ type: "finish" })}
                    type="button"
                    variant="destructive"
                  >
                    {details.game.finishedAt ? "Partida finalizada" : "Finalizar partida"}
                  </Button>
                  {details.game.finishedAt && (
                    <p className="mt-3 text-sm text-muted-foreground">
                      Finalizada el {new Date(details.game.finishedAt).toLocaleString("es-ES")}.
                    </p>
                  )}
                </div>
              </>
            ) : (
              <>
                <Card className="border-emerald-200/20 bg-emerald-200/[0.04]">
                  <CardHeader>
                    <CardTitle className="text-base">ID de partida</CardTitle>
                    <div className="flex flex-wrap items-center gap-3">
                      <code className="max-w-full break-all border border-white/10 bg-black/30 px-3 py-2 font-mono text-xs text-emerald-100">
                        {details.game.id}
                      </code>
                      <Button
                        className="rounded-full"
                        onClick={() => void copyToClipboard(details.game.id, "id")}
                        type="button"
                        variant="outline"
                      >
                        {copied === "id" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                        {copied === "id" ? "Copiado" : "Copiar ID"}
                      </Button>
                    </div>
                    <CardDescription>Enlace para compartir con los jugadores</CardDescription>
                    <div className="flex flex-wrap items-center gap-3">
                      <code className="max-w-full break-all border border-white/10 bg-black/30 px-3 py-2 font-mono text-xs text-emerald-100">
                        {shareLink}
                      </code>
                      <Button
                        className="rounded-full"
                        onClick={() => void copyToClipboard(shareLink, "link")}
                        type="button"
                        variant="outline"
                      >
                        {copied === "link" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                        {copied === "link" ? "Copiado" : "Copiar enlace"}
                      </Button>
                    </div>
                  </CardHeader>
                </Card>

                <section>
                  <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
                    <Users aria-hidden="true" className="size-5 text-emerald-200" />
                    Jugadores ({players.length})
                  </h2>
                  {players.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Esperando a que se unan los jugadores.
                    </p>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {players.map((player) => (
                        <Card className="border-white/10 bg-white/[0.03]" key={player.id}>
                          <CardHeader className="flex-row items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              {player.character?.photoUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  alt={`Retrato de ${player.character.name}`}
                                  className="size-10 rounded-full object-cover"
                                  src={player.character.photoUrl}
                                />
                              ) : (
                                <span className="grid size-10 shrink-0 place-items-center bg-emerald-200/10 text-emerald-200">
                                  <UserRound aria-hidden="true" className="size-5" />
                                </span>
                              )}
                              <div className="min-w-0">
                                <CardTitle className="truncate">
                                  {player.character?.name ?? player.playerName}
                                </CardTitle>
                                <CardDescription>Jugador: {player.playerName}</CardDescription>
                              </div>
                            </div>
                            <Button
                              aria-label={`Quitar a ${player.character?.name ?? player.playerName}`}
                              className="shrink-0"
                              disabled={actionPending}
                              onClick={() => setPendingAction({ type: "removePlayer", player })}
                              size="icon"
                              type="button"
                              variant="destructive"
                            >
                              <Trash2 aria-hidden="true" />
                            </Button>
                          </CardHeader>
                        </Card>
                      ))}
                    </div>
                  )}
                </section>

                <div className="border-t border-white/10 pt-6">
                  <Button
                    className="rounded-full"
                    disabled={actionPending}
                    onClick={() => setPendingAction({ type: "start" })}
                    type="button"
                  >
                    <Play aria-hidden="true" />
                    Iniciar partida
                  </Button>
                </div>
              </>
            )
          ) : (
            <>
              <Card className="border-emerald-200/20 bg-emerald-200/[0.04]">
                <CardHeader>
                  <CardTitle className="text-base">ID de partida</CardTitle>
                  <div className="flex flex-wrap items-center gap-3">
                    <code className="max-w-full break-all border border-white/10 bg-black/30 px-3 py-2 font-mono text-xs text-emerald-100">
                      {details.game.id}
                    </code>
                    <Button
                      className="rounded-full"
                      onClick={() => void copyToClipboard(details.game.id, "id")}
                      type="button"
                      variant="outline"
                    >
                      {copied === "id" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                      {copied === "id" ? "Copiado" : "Copiar ID"}
                    </Button>
                  </div>
                  <CardDescription>
                    {details.game.finishedAt
                      ? `Partida finalizada · ${new Date(details.game.finishedAt).toLocaleString("es-ES")}`
                      : details.game.startedAt
                        ? `Partida iniciada · ${new Date(details.game.startedAt).toLocaleString("es-ES")}`
                        : "La partida aún no ha comenzado."}
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="border-emerald-200/20 bg-emerald-200/[0.04]">
                <CardHeader className="flex-row items-center gap-4">
                  {playerCharacter?.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img alt="" className="size-14 rounded-full object-cover" src={playerCharacter.photoUrl} />
                  ) : (
                    <span className="grid size-14 place-items-center bg-emerald-200/10 text-emerald-200">
                      <UserRound aria-hidden="true" className="size-6" />
                    </span>
                  )}
                  <div>
                    <CardTitle>{playerCharacter?.name ?? "Investigador"}</CardTitle>
                    <CardDescription>Jugador: {playerCharacter?.playerName ?? "—"}</CardDescription>
                  </div>
                </CardHeader>
              </Card>

              <section>
                <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
                  <Users aria-hidden="true" className="size-5 text-emerald-200" />
                  Grupo de investigación ({players.length})
                </h2>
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
                          <span className="grid size-10 place-items-center bg-emerald-200/10 text-emerald-200">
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
              </section>

              {playerCharacter && (
                <Button className="w-fit rounded-full" render={<Link href={`/characters/${playerCharacter.id}`} />} variant="outline">
                  <BookOpen aria-hidden="true" />
                  Ver ficha del personaje
                </Button>
              )}
            </>
          )}

          {mode === "master" && selectedPlayer && (
            <div
              className="fixed inset-0 z-20 grid place-items-center bg-black/75 p-4"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setSelectedPlayer(null);
              }}
            >
              <section
                aria-labelledby="character-detail-title"
                aria-modal="true"
                className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-white/15 bg-background p-6 shadow-2xl"
                role="dialog"
              >
                <button
                  aria-label="Cerrar ficha"
                  className="absolute right-4 top-4 p-2 text-muted-foreground hover:text-foreground"
                  onClick={() => setSelectedPlayer(null)}
                  type="button"
                >
                  <X aria-hidden="true" className="size-5" />
                </button>
                <div className="mb-5 flex items-start justify-between gap-4 pt-12">
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-[0.2em] text-emerald-200">
                      Expediente del investigador
                    </p>
                    <h2 className="font-heading mt-2 text-3xl" id="character-detail-title">
                      {selectedPlayer.character?.name ?? selectedPlayer.playerName}
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Jugador: {selectedPlayer.playerName}
                    </p>
                  </div>
                  {selectedPlayer.character?.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      alt={`Retrato de ${selectedPlayer.character.name}`}
                      className="size-20 shrink-0 border border-white/15 object-cover sm:size-24"
                      src={selectedPlayer.character.photoUrl}
                    />
                  ) : (
                    <span className="grid size-20 shrink-0 place-items-center border border-white/15 bg-card text-emerald-200 sm:size-24">
                      <UserRound aria-hidden="true" className="size-8" />
                    </span>
                  )}
                </div>
                {selectedPlayer.character && (
                  <>
                    <CharacterProfileDetails character={selectedPlayer.character} compact />
                    <CharacterSheetView sheet={selectedPlayer.character.sheet} compact />
                  </>
                )}
                {!selectedPlayer.character && (
                  <p className="mt-5 text-sm text-muted-foreground">
                    No hay una ficha de personaje asociada.
                  </p>
                )}
              </section>
            </div>
          )}

          {mode === "master" && pendingAction && (
            <div
              className="fixed inset-0 z-30 grid place-items-center bg-black/75 p-4"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget && !actionPending) {
                  setPendingAction(null);
                  setActionError("");
                }
              }}
            >
              <section
                aria-labelledby="game-action-title"
                aria-modal="true"
                className="w-full max-w-md border border-white/15 bg-background p-6 shadow-2xl"
                role="dialog"
              >
                <h2 className="font-heading text-2xl" id="game-action-title">
                  {confirmationTitle}
                </h2>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {confirmationDescription}
                </p>
                {actionError && <p className="mt-4 text-sm text-red-300">{actionError}</p>}
                <div className="mt-6 flex flex-wrap justify-end gap-3">
                  <Button
                    disabled={actionPending}
                    onClick={() => {
                      setPendingAction(null);
                      setActionError("");
                    }}
                    type="button"
                    variant="outline"
                  >
                    Cancelar
                  </Button>
                  <Button
                    disabled={actionPending}
                    onClick={() => void confirmGameAction()}
                    type="button"
                    variant={pendingAction.type === "start" ? "default" : "destructive"}
                  >
                    {actionPending ? "Guardando…" : confirmationLabel}
                  </Button>
                </div>
              </section>
            </div>
          )}
        </div>
      )}
      {error && <p className="text-sm text-red-300">{error}</p>}
      {actionError && !pendingAction && <p className="text-sm text-red-300">{actionError}</p>}
    </PageFrame>
  );
}
