import { Trash2, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { GamePlayer } from "@/lib/types";

export function InvestigatorGrid({
  currentCharacterId,
  onRemove,
  onSelect,
  players,
  removalDisabled = false,
}: {
  currentCharacterId?: string;
  onRemove?: (player: GamePlayer) => void;
  onSelect?: (player: GamePlayer) => void;
  players: GamePlayer[];
  removalDisabled?: boolean;
}) {
  const orderedPlayers = [...players].sort(
    (a, b) => Number(b.characterId === currentCharacterId) - Number(a.characterId === currentCharacterId),
  );
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      {orderedPlayers.map((player) => {
        const isCurrentCharacter =
          currentCharacterId !== undefined && player.characterId === currentCharacterId;
        const canOpen = Boolean(onSelect && (currentCharacterId === undefined || isCurrentCharacter));
        const cardClassName = `grid min-w-0 gap-2 border p-3 text-left transition sm:gap-3 sm:p-4 ${
          isCurrentCharacter
            ? "border-primary/70 bg-primary/10"
            : "border-white/10 bg-white/[0.03]"
        } ${canOpen ? "hover:border-primary/60 hover:bg-primary/[0.06]" : ""}`;

        const identity = (
          <>
            {player.character?.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                alt=""
                className="aspect-square w-full border border-white/10 object-cover"
                src={player.character.photoUrl}
              />
            ) : (
              <span className="grid aspect-square w-full place-items-center border border-white/10 bg-emerald-200/10 text-emerald-200">
                <UserRound aria-hidden="true" className="size-12" />
              </span>
            )}
            {isCurrentCharacter && (
              <span className="font-mono text-[0.65rem] tracking-[0.14em] text-primary uppercase">
                Tu investigador
              </span>
            )}
            <span className="truncate font-semibold" translate="no">
              {player.character?.name ?? player.playerName}
            </span>
            <span className="truncate text-sm text-muted-foreground">
              Jugador: <span translate="no">{player.playerName}</span>
            </span>
          </>
        );

        return (
          <article className="relative grid gap-2" key={player.id}>
            {canOpen ? (
              <button
                aria-label={`Ver ficha de ${player.character?.name ?? player.playerName}`}
                className={cardClassName}
                onClick={() => onSelect?.(player)}
                type="button"
              >
                {identity}
              </button>
            ) : (
              <div className={cardClassName}>{identity}</div>
            )}
            {onRemove && (
              <Button
                aria-label={`Quitar a ${player.character?.name ?? player.playerName}`}
                className="absolute right-2 top-2 size-11 shadow-lg"
                disabled={removalDisabled}
                onClick={() => onRemove(player)}
                size="icon"
                type="button"
                variant="destructive"
              >
                <Trash2 aria-hidden="true" />
              </Button>
            )}
          </article>
        );
      })}
    </div>
  );
}
