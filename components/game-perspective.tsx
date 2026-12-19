"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useParams } from "next/navigation";
import { ArrowUpRight, Check, ChevronDown, Copy, Eye, EyeOff, Play, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageFrame } from "@/components/app-header";
import { CharacterDetailDialog } from "@/components/character-detail-dialog";
import { GameNotes } from "@/components/game-notes";
import { InvestigatorGrid } from "@/components/investigator-grid";
import { useLanguage } from "@/components/language-provider";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { CampaignPhoto, Character, GameDetails, GamePlayer } from "@/lib/types";

type PendingGameAction =
  | { type: "start" }
  | { type: "finish" }
  | { type: "returnToLobby" }
  | { type: "removePlayer"; player: GamePlayer };

function GameSection({
  title,
  children,
  onToggle,
}: {
  title: string;
  children: ReactNode;
  onToggle?: (open: boolean) => void;
}) {
  return (
    <details
      className="group border border-white/10 bg-white/[0.03]"
      onToggle={(event) => onToggle?.(event.currentTarget.open)}
    >
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 font-semibold marker:content-none sm:px-5">
        {title}
        <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-emerald-200 transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-white/10 p-4 sm:p-5">{children}</div>
    </details>
  );
}

export function GamePerspective({ mode }: { mode: "master" | "player" }) {
  const { gameId, characterId } = useParams<{ gameId: string; characterId?: string }>();
  const { language } = useLanguage();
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

  const players = details?.players.filter((player) => player.role === "player") ?? [];
  const participant = details?.players.find((player) =>
    mode === "master" ? player.role === "master" : player.role === "player" && player.characterId === characterId,
  );
  const groupPlayers = mode === "player"
    ? players.filter((player) => player.characterId !== characterId)
    : players;
  const campaignId = details?.game.campaignId;

  const notify = useCallback((message: string) => {
    setAnnouncement(message);
    if (announcementTimeout.current !== null) window.clearTimeout(announcementTimeout.current);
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

  async function togglePhotoVisibility(photo: CampaignPhoto) {
    if (!details || visibilityPending) return;
    setVisibilityPending(photo.id);
    setMediaError("");
    try {
      const { photo: updatedPhoto } = await requestJson<{ photo: CampaignPhoto }>(
        `/api/campaigns/${details.game.campaignId}/photos/${photo.id}`,
        { method: "PATCH", body: JSON.stringify({ revealed: !photo.revealed }) },
      );
      setMediaPhotos((current) => current.map((item) => item.id === updatedPhoto.id ? updatedPhoto : item));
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
        await requestJson(`/api/games/${gameId}/players/${pendingAction.player.id}`, { method: "DELETE" });
        if (latestDetails.current) {
          latestDetails.current = {
            ...latestDetails.current,
            players: latestDetails.current.players.filter((player) => player.id !== pendingAction.player.id),
          };
          setDetails(latestDetails.current);
        }
      } else {
        const { game } = await requestJson<{ game: GameDetails["game"] }>(`/api/games/${gameId}`, {
          method: "PATCH",
          body: JSON.stringify({ action: pendingAction.type }),
        });
        if (latestDetails.current) {
          latestDetails.current = { ...latestDetails.current, game };
          setDetails(latestDetails.current);
        }
      }
      setPendingAction(null);
    } catch (cause) {
      setActionError(errorMessage(cause));
    } finally {
      setActionPending(false);
    }
  }

  function handleCharacterSaved(character: Character) {
    if (latestDetails.current) {
      latestDetails.current = {
        ...latestDetails.current,
        players: latestDetails.current.players.map((player) =>
          player.characterId === character.id ? { ...player, character } : player,
        ),
      };
      setDetails(latestDetails.current);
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
        if (!active) return;
        const previous = latestDetails.current;
        if (previous) {
          const messages = mode === "master"
            ? result.players
                .filter((player) => player.role === "player" && !previous.players.some((old) => old.id === player.id))
                .map((player) => `${player.character?.name ?? player.playerName} se ha unido a la partida.`)
            : [];
          if (!previous.game.startedAt && result.game.startedAt) {
            messages.push(mode === "player" ? "El master ha iniciado la partida." : "La partida ha comenzado.");
          }
          if (previous.game.startedAt && !result.game.startedAt) {
            messages.push(mode === "player" ? "El master ha vuelto a la sala de espera." : "La partida ha vuelto a la sala de espera.");
          }
          if (messages.length) notify(messages.join(" "));
        }
        latestDetails.current = result;
        setSelectedPlayer((current) =>
          current ? result.players.find((player) => player.id === current.id) ?? null : current,
        );
        setDetails(result);
        setError("");
      } catch (cause) {
        if (active) setError(errorMessage(cause));
      } finally {
        if (active) timeoutId = window.setTimeout(() => void loadDetails(), 2500);
      }
    }
    void loadDetails();
    return () => {
      active = false;
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      if (announcementTimeout.current !== null) window.clearTimeout(announcementTimeout.current);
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
          if (mode === "player") timeoutId = window.setTimeout(() => void loadMedia(), 2500);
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
    if (!pendingAction && !selectedPlayer) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !actionPending) {
        setPendingAction(null);
        setSelectedPlayer(null);
      }
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [actionPending, pendingAction, selectedPlayer]);

  const confirmationTitle = pendingAction?.type === "start"
    ? "¿Iniciar la partida?"
    : pendingAction?.type === "finish" ? "¿Finalizar la partida?"
      : pendingAction?.type === "returnToLobby" ? "¿Volver a la sala de espera?" : "¿Quitar al jugador?";
  const confirmationDescription = pendingAction?.type === "start"
    ? "Los jugadores pasarán a la vista de juego."
    : pendingAction?.type === "finish"
      ? "La partida quedará marcada como finalizada."
      : pendingAction?.type === "returnToLobby"
        ? "La partida volverá a estar en espera para todos. Se conservarán los jugadores y las notas."
      : pendingAction?.type === "removePlayer"
        ? `Se quitará a ${pendingAction.player.character?.name ?? pendingAction.player.playerName} de esta partida. Su personaje no se eliminará.`
        : "";
  const confirmationLabel = pendingAction?.type === "start"
    ? "Iniciar partida"
    : pendingAction?.type === "finish" ? "Finalizar partida"
      : pendingAction?.type === "returnToLobby" ? "Volver a la sala" : "Quitar jugador";

  return (
    <PageFrame
      description={details?.chapter?.name}
      descriptionIsUserContent
      eyebrow={mode === "master" ? "Vista del master" : "Vista del investigador"}
      title={details?.campaign.name ?? (error ? "No se encontró la partida" : "Cargando partida…")}
      titleIsUserContent={Boolean(details)}
    >
      {details && (
        <div className="grid gap-4">
          {mode === "master" && !details.game.startedAt && !details.game.finishedAt && (
            <section className="grid gap-4 border border-emerald-200/30 bg-emerald-200/[0.04] p-4 sm:p-5">
              <div>
                <h2 className="font-semibold">Invita al grupo</h2>
                <p className="mt-1 text-sm text-muted-foreground">Comparte el ID o el enlace antes de comenzar.</p>
              </div>
              {([
                ["id", "ID de partida", details.game.id],
                ["link", "Enlace para compartir con el grupo", shareLink],
              ] as const).map(([key, label, value]) => (
                <div className="grid gap-2" key={key}>
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <code className="break-all border border-white/10 bg-black/30 px-3 py-2 text-xs text-emerald-100">{value}</code>
                  <Button className="justify-self-start" onClick={() => void copyToClipboard(value, key)} type="button" variant="outline">
                    {copied === key ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                    {copied === key ? "Copiado" : key === "id" ? "Copiar ID" : "Copiar enlace"}
                  </Button>
                </div>
              ))}
            </section>
          )}
          <p className="text-sm text-muted-foreground" role="status">
            {details.game.finishedAt ? "Partida finalizada" : details.game.startedAt ? "Partida en curso" : "Esperando a que comience la partida"}
            {mode === "player" && participant?.character ? ` · ${participant.character.name}` : ""}
          </p>
          {announcement && (
            <p aria-live="polite" className="border border-emerald-200/30 bg-emerald-200/[0.06] px-4 py-3 text-sm text-emerald-100" role="status">
              {announcement}
            </p>
          )}

          {mode === "player" && participant && (
            <button
              aria-label={`Ver ficha de ${participant.character?.name ?? participant.playerName}`}
              className="flex w-full items-center gap-4 border border-primary/70 bg-primary/10 p-4 text-left transition hover:border-primary hover:bg-primary/15"
              onClick={() => setSelectedPlayer(participant)}
              type="button"
            >
              {participant.character?.photoUrl ? (
                <img alt="" className="size-20 shrink-0 border border-white/10 object-cover sm:size-24" src={participant.character.photoUrl} />
              ) : (
                <span className="grid size-20 shrink-0 place-items-center border border-white/10 bg-black/20 text-emerald-200 sm:size-24">
                  <UserRound aria-hidden="true" className="size-9" />
                </span>
              )}
              <span className="grid min-w-0 flex-1 gap-1">
                <span className="text-xs tracking-wider text-emerald-200 uppercase">Tu investigador</span>
                  <span className="break-words font-semibold" translate="no">{participant.character?.name ?? participant.playerName}</span>
                  <span className="break-words text-sm text-muted-foreground">
                    Jugador: <span translate="no">{participant.playerName}</span>
                  </span>
                <span className="mt-1 text-sm text-emerald-200">Ver ficha</span>
              </span>
              <ArrowUpRight aria-hidden="true" className="size-5 shrink-0 text-emerald-200" />
            </button>
          )}

          <GameSection title="Información de la aventura">
            <p className="whitespace-pre-wrap break-words text-sm leading-7 text-muted-foreground">
              {details.campaign.description ? (
                <span translate="no">{details.campaign.description}</span>
              ) : (
                "Esta campaña todavía no tiene descripción."
              )}
            </p>
          </GameSection>

          <GameSection onToggle={setMediaOpen} title="Media de la aventura">
            {mediaLoading ? (
              <p className="text-sm text-muted-foreground">Cargando imágenes…</p>
            ) : mediaPhotos.length === 0 && !mediaError ? (
              <p className="text-sm text-muted-foreground">
                {mode === "player" ? "El master aún no ha revelado imágenes." : "Esta campaña aún no tiene imágenes."}
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {mediaPhotos.map((photo, index) => (
                  <figure className="relative" key={photo.id}>
                    <img alt={`Imagen ${index + 1} de la campaña`} className="max-h-[65vh] w-full border border-white/10 object-contain" src={photo.imageData} />
                    {mode === "master" && (
                      <Button
                        aria-label={photo.revealed ? `Ocultar imagen ${index + 1} a los jugadores` : `Revelar imagen ${index + 1} a los jugadores`}
                        className="absolute right-2 top-2 bg-black/75"
                        disabled={visibilityPending !== null}
                        onClick={() => void togglePhotoVisibility(photo)}
                        size="icon"
                        type="button"
                        variant="outline"
                      >
                        {photo.revealed ? <Eye aria-hidden="true" /> : <EyeOff aria-hidden="true" />}
                      </Button>
                    )}
                  </figure>
                ))}
              </div>
            )}
            {mediaError && <p className="mt-3 text-sm text-red-300" role="alert">{mediaError}</p>}
          </GameSection>

          <GameSection title={`Grupo de investigación (${groupPlayers.length})`}>
            {groupPlayers.length ? (
              <InvestigatorGrid
                currentCharacterId={mode === "player" ? characterId : undefined}
                onRemove={mode === "master" && !details.game.startedAt ? (player) => setPendingAction({ type: "removePlayer", player }) : undefined}
                onSelect={setSelectedPlayer}
                players={groupPlayers}
                removalDisabled={actionPending}
              />
            ) : (
              <p className="text-sm text-muted-foreground">No hay otros investigadores en la mesa.</p>
            )}
          </GameSection>

          {(mode === "master" || details.game.startedAt) && (
            <GameSection title="Notas">
              {participant ? (
                <GameNotes gameId={gameId} onNotification={notify} participant={participant} />
              ) : (
                <p className="text-sm text-muted-foreground">Debes unirte a la partida para escribir notas.</p>
              )}
            </GameSection>
          )}

          {mode === "master" && (
            <div className="border-t border-white/10 pt-5">
              {details.game.startedAt && !details.game.finishedAt && (
                <Button
                  className="mr-3 mb-3"
                  disabled={actionPending}
                  onClick={() => setPendingAction({ type: "returnToLobby" })}
                  type="button"
                  variant="outline"
                >
                  Volver a la sala de espera
                </Button>
              )}
              <Button
                disabled={actionPending || Boolean(details.game.finishedAt)}
                onClick={() => setPendingAction({ type: details.game.startedAt ? "finish" : "start" })}
                type="button"
                variant={details.game.startedAt ? "destructive" : "default"}
              >
                {!details.game.startedAt && <Play aria-hidden="true" />}
                {details.game.finishedAt ? "Partida finalizada" : details.game.startedAt ? "Finalizar partida" : "Iniciar partida"}
              </Button>
              {details.game.finishedAt && (
                <p className="mt-3 text-sm text-muted-foreground">
                  Finalizada el {new Date(details.game.finishedAt).toLocaleString(language)}.
                </p>
              )}
            </div>
          )}

          {selectedPlayer && (mode === "master" || selectedPlayer.characterId === characterId) && (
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
              <section aria-labelledby="game-action-title" aria-modal="true" className="w-full max-w-md border border-white/15 bg-background p-6 shadow-2xl" role="dialog">
                <h2 className="font-heading text-2xl" id="game-action-title">{confirmationTitle}</h2>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{confirmationDescription}</p>
                {actionError && <p className="mt-4 text-sm text-red-300" role="alert">{actionError}</p>}
                <div className="mt-6 flex flex-wrap justify-end gap-3">
                  <Button disabled={actionPending} onClick={() => { setPendingAction(null); setActionError(""); }} type="button" variant="outline">Cancelar</Button>
                  <Button disabled={actionPending} onClick={() => void confirmGameAction()} type="button" variant={pendingAction.type === "finish" || pendingAction.type === "removePlayer" ? "destructive" : "default"}>
                    {actionPending ? "Guardando…" : confirmationLabel}
                  </Button>
                </div>
              </section>
            </div>
          )}
        </div>
      )}
      {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
      {actionError && !pendingAction && <p className="mt-3 text-sm text-red-300" role="alert">{actionError}</p>}
    </PageFrame>
  );
}
