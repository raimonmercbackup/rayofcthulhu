"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Plus, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageFrame } from "@/components/app-header";
import { DeleteRecordButton } from "@/components/delete-record-button";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { Character } from "@/lib/types";

export default function CharactersPage() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    requestJson<{ characters: Character[] }>("/api/characters")
      .then(({ characters: records }) => setCharacters(records))
      .catch((cause: unknown) => setError(errorMessage(cause)));
  }, []);

  return (
    <PageFrame
      description="Los investigadores que acompañan tus partidas."
      eyebrow="Sociedad de investigadores"
      title="Personajes"
    >
      <Button
        className="mb-6 rounded-full bg-emerald-200 text-zinc-950 hover:bg-emerald-100"
        render={<Link href="/new-character" />}
      >
        <Plus aria-hidden="true" />
        Crear personaje
      </Button>
      {error && <p className="text-sm text-red-300">{error}</p>}
      {characters.length === 0 && !error ? (
        <div className="rounded-xl border border-dashed border-white/15 p-8 text-center">
          <UserRound aria-hidden="true" className="mx-auto size-7 text-emerald-200" />
          <p className="mt-3 font-medium">Aún no hay personajes</p>
          <p className="mt-1 text-sm text-muted-foreground">Crea uno o únete a una partida.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {characters.map((character) => (
            <article className="relative" key={character.id}>
              <Link href={`/characters/${character.id}`}>
                <Card className="h-full border-white/10 bg-white/[0.03] transition hover:border-emerald-200/30">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3 pr-12">
                      <div className="flex items-center gap-3">
                        {character.photoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            alt=""
                            className="size-11 rounded-full object-cover"
                            src={character.photoUrl}
                          />
                        ) : (
                          <span className="grid size-11 place-items-center rounded-full bg-emerald-200/10 text-emerald-200">
                            <UserRound aria-hidden="true" className="size-5" />
                          </span>
                        )}
                        <div>
                          <CardTitle>{character.name}</CardTitle>
                          <CardDescription className="mt-1">Jugador: {character.playerName}</CardDescription>
                        </div>
                      </div>
                      <ArrowUpRight aria-hidden="true" className="size-4 text-emerald-200" />
                    </div>
                  </CardHeader>
                </Card>
              </Link>
              <div className="absolute right-4 top-4">
                <DeleteRecordButton
                  description="Se eliminarán su ficha y su retrato. Las partidas y notas se conservarán, sin la ficha del personaje."
                  endpoint={`/api/characters/${character.id}`}
                  name={`el personaje ${character.name}`}
                  onDeleted={() => setCharacters((current) => current.filter((item) => item.id !== character.id))}
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </PageFrame>
  );
}
