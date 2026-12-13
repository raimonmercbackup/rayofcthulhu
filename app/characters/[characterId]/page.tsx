"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CalendarDays, UserRound } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageFrame } from "@/components/app-header";
import { CharacterProfileDetails } from "@/components/character-profile-details";
import { CharacterSheetView } from "@/components/character-sheet-view";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { Character, Game } from "@/lib/types";

export default function CharacterDetailPage() {
  const { characterId } = useParams<{ characterId: string }>();
  const [character, setCharacter] = useState<Character | null>(null);
  const [games, setGames] = useState<Game[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    requestJson<{ character: Character; games: Game[] }>(`/api/characters/${characterId}`)
      .then((result) => {
        setCharacter(result.character);
        setGames(result.games);
      })
      .catch((cause: unknown) => setError(errorMessage(cause)));
  }, [characterId]);

  return (
    <PageFrame
      description={character ? `Jugador: ${character.playerName}` : ""}
      eyebrow="Investigador"
      title={character?.name ?? (error ? "No se encontró el personaje" : "Cargando personaje…")}
    >
      {character && (
        <div className="grid gap-8">
          <div className="document-surface relative flex items-center gap-4 rounded-md p-5 sm:p-7">
            {character.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img alt="" className="size-16 rounded-full object-cover" src={character.photoUrl} />
            ) : (
              <span className="document-mark grid size-16 place-items-center rounded-full">
                <UserRound aria-hidden="true" className="size-7" />
              </span>
            )}
            <div>
              <p className="mb-1 font-mono text-[0.65rem] tracking-[0.16em] text-emerald-200 uppercase">
                Ficha de investigador · Archivo 01
              </p>
              <p className="font-medium">{character.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">Jugador: {character.playerName}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Creado {new Date(character.createdAt).toLocaleDateString("es-ES")}
              </p>
            </div>
          </div>
          <CharacterProfileDetails character={character} />
          <CharacterSheetView sheet={character.sheet} />
          <section>
            <h2 className="mb-4 text-lg font-semibold">Partidas jugadas</h2>
            {games.length === 0 ? (
              <p className="text-sm text-muted-foreground">Este investigador todavía no ha jugado.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {games.map((game) => (
                  <Link href={`/games/${game.id}`} key={game.id}>
                    <Card className="border-white/10 bg-white/[0.03]">
                      <CardHeader className="flex-row items-center gap-3">
                        <CalendarDays className="size-5 text-emerald-200" />
                        <div>
                          <CardTitle>
                            {new Date(game.playedAt).toLocaleString("es-ES", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </CardTitle>
                          <CardDescription>Ver partida</CardDescription>
                        </div>
                      </CardHeader>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
      {error && <p className="text-sm text-red-300">{error}</p>}
    </PageFrame>
  );
}
