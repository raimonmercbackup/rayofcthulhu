"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Eye, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, inputClassName, PageFrame } from "@/components/app-header";
import {
  CharacterAttributeDice,
  hasAllCharacterAttributeRolls,
} from "@/components/character-attribute-dice";
import {
  CharacterSkillsBuilder,
  emptyCharacterSkillsSelection,
  serializeCharacterSkills,
  type CharacterSkillsSelection,
} from "@/components/character-skills-builder";
import { errorMessage, requestJson } from "@/lib/client-api";
import { emptyCharacterProfile } from "@/lib/character-profile";
import { encodeCharacterPhoto } from "@/lib/image-upload";
import type {
  CharacterAttributeKey,
  CharacterAttributeRolls,
  DiceRoll,
} from "@/lib/character-sheet";
import type { Character, CharacterProfile, GameDetails, GamePlayer } from "@/lib/types";
import { CharacterProfileFields } from "@/components/character-profile-fields";

interface CharacterFields extends CharacterProfile {
  name: string;
  playerName: string;
  age: number;
  photoUrl: string;
}

export function GameJoin() {
  const { gameId } = useParams<{ gameId: string }>();
  const router = useRouter();
  const [details, setDetails] = useState<GameDetails | null>(null);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [role, setRole] = useState<"master" | "player">("player");
  const [characterId, setCharacterId] = useState("");
  const [createCharacter, setCreateCharacter] = useState(false);
  const [newCharacter, setNewCharacter] = useState<CharacterFields>({
    name: "",
    playerName: "",
    age: 23,
    photoUrl: "",
    ...emptyCharacterProfile,
  });
  const [attributeRolls, setAttributeRolls] = useState<
    Partial<Record<CharacterAttributeKey, DiceRoll[]>>
  >({});
  const [skillSelection, setSkillSelection] = useState<CharacterSkillsSelection>(
    emptyCharacterSkillsSelection,
  );
  const [masterName, setMasterName] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);
  const allDiceRolled = hasAllCharacterAttributeRolls(attributeRolls);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (role === "player" && createCharacter && !allDiceRolled) {
      setError("Tira los dados de todas las características antes de crear el personaje.");
      return;
    }
    if (role === "player" && createCharacter && !skillSelection.occupation) {
      setError("Selecciona una ocupación antes de crear el personaje.");
      return;
    }

    setSaving(true);
    try {
      let joinedCharacterId = characterId;
      let playerName = role === "master" ? masterName.trim() : "";

      if (role === "player" && createCharacter) {
        const { character } = await requestJson<{ character: Character }>("/api/characters", {
          method: "POST",
          body: JSON.stringify({
            ...newCharacter,
            occupationId: skillSelection.occupation,
            skills: serializeCharacterSkills(skillSelection.skills),
            rolls: attributeRolls,
          }),
        });
        joinedCharacterId = character.id;
        playerName = character.playerName;
      } else if (role === "player") {
        const selected = characters.find((character) => character.id === characterId);
        if (!selected) {
          setError("Elige un personaje o crea uno nuevo para unirte.");
          setSaving(false);
          return;
        }
        playerName = selected.playerName;
      }

      await requestJson<{ participant: GamePlayer }>(`/api/games/${gameId}`, {
        method: "POST",
        body: JSON.stringify({
          role,
          playerName,
          ...(role === "player" ? { characterId: joinedCharacterId } : {}),
        }),
      });

      router.push(role === "master" ? `/games/${gameId}/master` : `/games/${gameId}/${joinedCharacterId}`);
    } catch (cause) {
      setError(errorMessage(cause));
      setSaving(false);
    }
  }

  const masterAlreadyJoined = details?.players.some((player) => player.role === "master") ?? false;

  async function selectPhoto(file: File | undefined) {
    if (!file) return;

    setError("");
    setPhotoLoading(true);
    try {
      const photoUrl = await encodeCharacterPhoto(file);
      setNewCharacter((current) => ({ ...current, photoUrl }));
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setPhotoLoading(false);
    }
  }

  function updateNewCharacterProfile(field: keyof CharacterProfile, text: string) {
    setNewCharacter((current) => ({ ...current, [field]: text }));
  }

  function updateNewCharacterAge(age: number) {
    if ((newCharacter.age < 20) !== (age < 20)) {
      setAttributeRolls((current) => {
        const next = { ...current };
        delete next.luck;
        return next;
      });
    }
    setNewCharacter((current) => ({ ...current, age }));
  }

  function recordAttributeRoll(key: CharacterAttributeKey, rolls: DiceRoll[]) {
    setAttributeRolls((current) => ({ ...current, [key]: rolls }));
  }

  useEffect(() => {
    Promise.all([
      requestJson<GameDetails>(`/api/games/${gameId}`),
      requestJson<{ characters: Character[] }>("/api/characters"),
    ])
      .then(([game, characterList]) => {
        setDetails(game);
        setCharacters(characterList.characters);
        if (characterList.characters[0]) {
          setCharacterId(characterList.characters[0].id);
          setNewCharacter((current) => ({
            ...current,
            playerName: characterList.characters[0].playerName,
          }));
        }
      })
      .catch((cause: unknown) => setError(errorMessage(cause)));
  }, [gameId]);

  return (
    <PageFrame
      description={details ? `${details.campaign.name}${details.chapter ? ` · ${details.chapter.name}` : ""}` : ""}
      descriptionIsUserContent
      eyebrow="Entrar en la mesa"
      title={details ? "¿Cómo vas a jugar?" : error ? "No se encontró la partida" : "Buscando partida…"}
    >
      {details && (
        <form className="grid max-w-2xl gap-5" onSubmit={submit}>
          <div className={`grid gap-3 ${masterAlreadyJoined ? "" : "sm:grid-cols-2"}`}>
            {!masterAlreadyJoined && (
              <button
                className={`rounded-xl border p-4 text-left transition ${
                  role === "master"
                    ? "border-emerald-200/50 bg-emerald-200/[0.08]"
                    : "border-white/10 bg-white/[0.02] hover:border-white/20"
                }`}
                onClick={() => {
                  setRole("master");
                  setCreateCharacter(false);
                  setAttributeRolls({});
                  setSkillSelection(emptyCharacterSkillsSelection);
                }}
                type="button"
              >
                <Eye aria-hidden="true" className="size-5 text-emerald-200" />
                <span className="mt-3 block font-semibold">Soy master</span>
                <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                  Dirijo la historia y acompaño a los jugadores.
                </span>
              </button>
            )}
            <button
              className={`rounded-xl border p-4 text-left transition ${
                role === "player"
                  ? "border-emerald-200/50 bg-emerald-200/[0.08]"
                  : "border-white/10 bg-white/[0.02] hover:border-white/20"
              }`}
              onClick={() => {
                setRole("player");
                setCreateCharacter(false);
                setAttributeRolls({});
                setSkillSelection(emptyCharacterSkillsSelection);
              }}
              type="button"
            >
              <UserRound aria-hidden="true" className="size-5 text-emerald-200" />
              <span className="mt-3 block font-semibold">Soy jugador</span>
              <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                Elijo uno de mis investigadores o creo uno nuevo.
              </span>
            </button>
          </div>

          {role === "master" ? (
            <FormField label="Tu nombre en la mesa">
              <input
                autoComplete="nickname"
                className={inputClassName}
                maxLength={100}
                onChange={(event) => setMasterName(event.target.value)}
                placeholder="Nombre del master"
                required
                value={masterName}
              />
            </FormField>
          ) : (
            <section className="grid gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-4 sm:p-5">
              {characters.length > 0 && (
                <FormField label="Elige un personaje">
                  <select
                    className={inputClassName}
                    disabled={createCharacter}
                    onChange={(event) => setCharacterId(event.target.value)}
                    value={characterId}
                  >
                    {characters.map((character) => (
                      <option key={character.id} value={character.id}>
                        <span translate="no">{character.name} · {character.playerName}</span>
                      </option>
                    ))}
                  </select>
                </FormField>
              )}
              <button
                className="justify-self-start text-sm text-emerald-200 hover:text-emerald-100"
                onClick={() => {
                  if (createCharacter) {
                    setAttributeRolls({});
                    setSkillSelection(emptyCharacterSkillsSelection);
                  }
                  setCreateCharacter(!createCharacter);
                }}
                type="button"
              >
                {createCharacter ? "← Elegir personaje existente" : "+ Crear personaje nuevo"}
              </button>
              {createCharacter && (
                <div className="grid gap-4 border-t border-white/10 pt-4">
                  <FormField label="Nombre del personaje">
                    <input
                      className={inputClassName}
                      maxLength={100}
                      onChange={(event) =>
                        setNewCharacter((current) => ({ ...current, name: event.target.value }))
                      }
                      placeholder="Nombre del investigador"
                      required
                      value={newCharacter.name}
                    />
                  </FormField>
                  <FormField label="Tu nombre de jugador">
                    <input
                      className={inputClassName}
                      maxLength={100}
                      onChange={(event) =>
                        setNewCharacter((current) => ({
                          ...current,
                          playerName: event.target.value,
                        }))
                      }
                      placeholder="Cómo te llamas en la mesa"
                      required
                      value={newCharacter.playerName}
                    />
                  </FormField>
                  <FormField label="Edad (15–90 años)">
                    <input
                      className={inputClassName}
                      max={90}
                      min={15}
                      onChange={(event) =>
                        updateNewCharacterAge(Number(event.target.value))
                      }
                      required
                      type="number"
                      value={newCharacter.age}
                    />
                  </FormField>
                  <FormField label="Fotografía (opcional, máximo 5 MB)">
                    <input
                      className={inputClassName}
                      accept="image/*"
                      onChange={(event) => {
                        const input = event.currentTarget;
                        const file = input.files?.[0];
                        input.value = "";
                        void selectPhoto(file);
                      }}
                      type="file"
                    />
                    {photoLoading && (
                      <span className="text-xs text-muted-foreground">Preparando fotografía…</span>
                    )}
                    {newCharacter.photoUrl && (
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          alt="Vista previa del personaje"
                          className="size-16 object-cover"
                          src={newCharacter.photoUrl}
                        />
                        <button
                          onClick={() =>
                            setNewCharacter((current) => ({ ...current, photoUrl: "" }))
                          }
                          type="button"
                        >
                          Quitar fotografía
                        </button>
                      </div>
                    )}
                  </FormField>
                  <CharacterProfileFields
                    onChange={updateNewCharacterProfile}
                    value={newCharacter}
                  />
                  <CharacterAttributeDice
                    age={newCharacter.age}
                    onRoll={recordAttributeRoll}
                  />
                  <CharacterSkillsBuilder
                    age={newCharacter.age}
                    onChange={setSkillSelection}
                    rolls={attributeRolls}
                    value={skillSelection}
                  />
                </div>
              )}
              {!createCharacter && characters.length === 0 && (
                <Card className="border-white/10 bg-black/10">
                  <CardHeader>
                    <CardTitle className="text-sm">Todavía no tienes personajes</CardTitle>
                    <CardDescription>Crea uno aquí y se añadirá a esta partida.</CardDescription>
                  </CardHeader>
                </Card>
              )}
            </section>
          )}

          {error && <p className="text-sm text-red-300">{error}</p>}
          <div className="flex flex-wrap gap-3">
            <Button
              className="rounded-full bg-emerald-200 px-5 text-zinc-950 hover:bg-emerald-100"
              disabled={
                saving ||
                photoLoading ||
                (role === "master" && masterAlreadyJoined) ||
                (role === "player" &&
                  createCharacter &&
                  (!allDiceRolled || !skillSelection.occupation))
              }
              type="submit"
            >
              {saving
                ? "Entrando…"
                : role === "master"
                  ? "Entrar como master"
                  : createCharacter && !allDiceRolled
                    ? "Tira todos los dados"
                    : createCharacter && !skillSelection.occupation
                      ? "Elige una ocupación"
                    : "Unirme como jugador"}
            </Button>
            <Button className="rounded-full" render={<Link href="/" />} variant="outline">
              Volver al inicio
            </Button>
          </div>
        </form>
      )}
      {!details && error && (
        <Button className="rounded-full" render={<Link href="/" />} variant="outline">
          Volver al inicio
        </Button>
      )}
    </PageFrame>
  );
}
