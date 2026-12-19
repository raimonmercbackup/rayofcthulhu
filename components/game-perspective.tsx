"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Play,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageFrame } from "@/components/app-header";
import { CharacterDetailDialog } from "@/components/character-detail-dialog";
import { InvestigatorGrid } from "@/components/investigator-grid";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { CampaignPhoto, Character, GameDetails, GamePlayer } from "@/lib/types";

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
  const [mediaOpen, setMediaOpen] = useState(false);
  const [mediaPhotos, setMediaPhotos] = useState<CampaignPhoto[]>([]);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaError, setMediaError] = useState("");
  const [visibilityPending, setVisibilityPending] = useState<string | null>(null);

  const playerCharacter =
    mode === "player"
      ? details?.players.find((player) => player.characterId === characterId)?.character
      : null;
  const players = details?.players.filter((player) => player.role === "player") ?? [];
  const campaignId = details?.game.campaignId;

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

  async function openMedia() {
    setMediaOpen(true);
    setMediaLoading(true);
    setMediaError("");
  }

  async function togglePhotoVisibility(photo: CampaignPhoto) {
    if (!details || visibilityPending) return;
    setVisibilityPending(photo.id);
    setMediaError("");
    try {
      const { photo: updatedPhoto } = await requestJson<{ photo: CampaignPhoto }>(
        `/api/campaigns/${details.game.campaignId}/photos/${photo.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ revealed: !photo.revealed }),
        },
      );
      setMediaPhotos((current) =>
        current.map((item) => (item.id === updatedPhoto.id ? updatedPhoto : item)),
      );
    } catch (cause) {
      setMediaError(errorMessage(cause));
    } finally {
      setVisibilityPending(null);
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

  function handleCharacterSaved(character: Character) {
    const updatedDetails = latestDetails.current
      ? {
          ...latestDetails.current,
          players: latestDetails.current.players.map((player) =>
            player.characterId === character.id ? { ...player, character } : player,
          ),
        }
      : null;

    if (updatedDetails) {
      latestDetails.current = updatedDetails;
      setDetails(updatedDetails);
    }
    setSelectedPlayer((current) =>
      current?.characterId === character.id ? { ...current, character } : current,
    );
    notify("La ficha del investigador se ha actualizado.");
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
          setSelectedPlayer((current) =>
            current
              ? result.players.find((player) => player.id === current.id) ?? null
              : current,
          );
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
    if (!mediaOpen || !campaignId) return;

    let active = true;
    let timeoutId: number | undefined;

    async function loadMedia() {
      try {
        const audience = mode === "master" ? "?audience=master" : "";
        const { photos } = await requestJson<{ photos: CampaignPhoto[] }>(
          `/api/campaigns/${campaignId}/photos${audience}`,
        );
        if (active) {
          setMediaPhotos(photos);
          setMediaError("");
        }
      } catch (cause) {
        if (active) setMediaError(errorMessage(cause));
      } finally {
        if (active) {
          setMediaLoading(false);
          if (mode === "player") {
            timeoutId = window.setTimeout(() => void loadMedia(), 2500);
          }
        }
      }
    }

    setMediaLoading(true);
    void loadMedia();

    return () => {
      active = false;
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [campaignId, mediaOpen, mode]);

  useEffect(() => {
    if (!pendingAction && !selectedPlayer && !mediaOpen) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setPendingAction(null);
        setSelectedPlayer(null);
        setMediaOpen(false);
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mediaOpen, pendingAction, selectedPlayer]);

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
          <div className="flex justify-end">
            <Button
              className="rounded-full"
              onClick={() => void openMedia()}
              type="button"
              variant="outline"
            >
              <ImageIcon aria-hidden="true" />
              Media
            </Button>
          </div>

          {announcement && (
            <p
              aria-live="polite"
              className="border border-emerald-200/30 bg-emerald-200/[0.06] px-4 py-3 text-sm text-emerald-100"
              role="status"
            >
              {announcement}
            </p>
          )}

          {mode === "player" && (
            <p
              aria-live="polite"
              className="border border-emerald-200/30 bg-emerald-200/[0.06] px-4 py-3 text-sm text-emerald-100"
              role="status"
            >
              {details.game.finishedAt
                ? "La partida ha finalizado."
                : details.game.startedAt
                  ? "La aventura ha comenzado."
                  : "Asegúrate de que tus características y datos estén correctos antes de que empiece la partida."}
            </p>
          )}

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
              <CardDescription>Enlace para compartir con el grupo</CardDescription>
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

          {mode === "master" ? (
            details.game.startedAt ? (
              <>
                <section>
                  <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
                    <Users aria-hidden="true" className="size-5 text-emerald-200" />
                    Investigadores ({players.length})
                  </h2>
                  <InvestigatorGrid onSelect={setSelectedPlayer} players={players} />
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
                <p
                  aria-live="polite"
                  className="border border-emerald-200/30 bg-emerald-200/[0.06] px-4 py-3 text-sm text-emerald-100"
                  role="status"
                >
                  {details.game.finishedAt
                    ? "La partida ha finalizado."
                    : details.game.startedAt
                      ? "La aventura ha comenzado."
                      : "Asegúrate de que tus características y datos estén correctos antes de que empiece la partida."}
                </p>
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
                    <InvestigatorGrid
                      onRemove={(player) => setPendingAction({ type: "removePlayer", player })}
                      onSelect={setSelectedPlayer}
                      players={players}
                      removalDisabled={actionPending}
                    />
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
              <section>
                <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
                  <Users aria-hidden="true" className="size-5 text-emerald-200" />
                  Grupo de investigación ({players.length})
                </h2>
                {players.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Esperando a que se unan los investigadores.
                  </p>
                ) : (
                  <InvestigatorGrid
                    currentCharacterId={characterId}
                    onSelect={setSelectedPlayer}
                    players={players}
                  />
                )}
              </section>

            </>
          )}

          {selectedPlayer &&
            (mode === "master" || selectedPlayer.characterId === characterId) && (
              <CharacterDetailDialog
                gameId={gameId}
                isOwnCharacter={selectedPlayer.characterId === characterId}
                key={selectedPlayer.id}
                mode={mode}
                onClose={() => setSelectedPlayer(null)}
                onSaved={handleCharacterSaved}
                player={selectedPlayer}
              />
            )}

          {mediaOpen && (
            <div
              className="fixed inset-0 z-40 grid place-items-center bg-black/80 p-4"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setMediaOpen(false);
              }}
            >
              <section
                aria-labelledby="campaign-media-title"
                aria-modal="true"
                aria-busy={mediaLoading}
                className="max-h-[90vh] w-full max-w-5xl overflow-y-auto border border-white/15 bg-background p-5 shadow-2xl sm:p-7"
                role="dialog"
              >
                <div className="mb-5 flex items-center justify-between gap-4">
                  <h2 className="font-heading text-2xl" id="campaign-media-title">Media</h2>
                  <Button
                    aria-label="Cerrar Media"
                    onClick={() => setMediaOpen(false)}
                    size="icon"
                    type="button"
                    variant="ghost"
                  >
                    <X aria-hidden="true" />
                  </Button>
                </div>
                {mediaLoading ? (
                  <p className="text-sm text-muted-foreground">Cargando imágenes…</p>
                ) : mediaError && mediaPhotos.length === 0 ? (
                  <p className="text-sm text-red-300" role="alert">{mediaError}</p>
                ) : mediaPhotos.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    {mode === "player"
                      ? "El master aún no ha revelado imágenes."
                      : "Esta campaña aún no tiene imágenes."}
                  </p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {mediaPhotos.map((photo, index) => (
                      <figure className="relative" key={photo.id}>
                        <img
                          alt={`Imagen ${index + 1} de la campaña`}
                          className="max-h-[65vh] w-full rounded-lg border border-white/10 object-contain"
                          src={photo.imageData}
                        />
                        {mode === "master" && (
                          <Button
                            aria-label={
                              photo.revealed
                                ? `Ocultar imagen ${index + 1} a los jugadores`
                                : `Revelar imagen ${index + 1} a los jugadores`
                            }
                            className="absolute right-2 top-2 bg-black/75"
                            disabled={visibilityPending !== null}
                            onClick={() => void togglePhotoVisibility(photo)}
                            size="icon"
                            type="button"
                            variant="outline"
                          >
                            {photo.revealed ? (
                              <Eye aria-hidden="true" />
                            ) : (
                              <EyeOff aria-hidden="true" />
                            )}
                          </Button>
                        )}
                      </figure>
                    ))}
                  </div>
                )}
                {mediaError && !mediaLoading && mediaPhotos.length > 0 && (
                  <p className="mt-4 text-sm text-red-300" role="alert">{mediaError}</p>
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
