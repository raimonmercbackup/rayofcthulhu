"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { CalendarDays, Trash2, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, inputClassName, PageFrame } from "@/components/app-header";
import { useLanguage } from "@/components/language-provider";
import { CharacterProfileDetails } from "@/components/character-profile-details";
import { CharacterProfileFields } from "@/components/character-profile-fields";
import { CharacterSheetView } from "@/components/character-sheet-view";
import { errorMessage, requestJson } from "@/lib/client-api";
import {
  updateCharacterSheet,
  type CharacterAttributeKey,
  type CharacterCurrentKey,
} from "@/lib/character-sheet";
import type { Character, CharacterProfile, Game } from "@/lib/types";

export default function CharacterDetailPage() {
  const { characterId } = useParams<{ characterId: string }>();
  const router = useRouter();
  const { language, t } = useLanguage();
  const [character, setCharacter] = useState<Character | null>(null);
  const [games, setGames] = useState<Game[]>([]);
  const [draft, setDraft] = useState<Character | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    let timeoutId: number | undefined;

    async function loadCharacter() {
      try {
        const result = await requestJson<{ character: Character; games: Game[] }>(
          `/api/characters/${characterId}`,
        );
        if (active) {
          setCharacter(result.character);
          setGames(result.games);
          setError("");
        }
      } catch (cause) {
        if (active) setError(errorMessage(cause));
      } finally {
        if (active) {
          timeoutId = window.setTimeout(() => void loadCharacter(), 2500);
        }
      }
    }

    void loadCharacter();
    return () => {
      active = false;
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [characterId]);

  function startEditing() {
    if (!character) return;
    setDraft(character);
    setEditing(true);
    setSaveError("");
    setSaved(false);
  }

  function cancelEditing() {
    setDraft(null);
    setEditing(false);
    setSaveError("");
  }

  function changeProfile(field: keyof CharacterProfile, value: string) {
    setDraft((current) => (current ? { ...current, [field]: value } : current));
    setSaved(false);
  }

  function changeAttribute(key: CharacterAttributeKey, value: number) {
    setDraft((current) =>
      current?.sheet
        ? {
            ...current,
            sheet: updateCharacterSheet(current.sheet, { attributes: { [key]: value } }),
          }
        : current,
    );
    setSaved(false);
  }

  function changeCurrent(key: CharacterCurrentKey, value: number) {
    setDraft((current) =>
      current?.sheet
        ? {
            ...current,
            sheet: updateCharacterSheet(current.sheet, { current: { [key]: value } }),
          }
        : current,
    );
    setSaved(false);
  }

  async function saveChanges(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;

    setSaving(true);
    setSaveError("");
    setSaved(false);

    try {
      const { character: updatedCharacter } = await requestJson<{ character: Character }>(
        `/api/characters/${draft.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            name: draft.name,
            birthPlace: draft.birthPlace,
            residence: draft.residence,
            gender: draft.gender,
            personalDescription: draft.personalDescription,
            traits: draft.traits,
            ideologyBeliefs: draft.ideologyBeliefs,
            injuriesScars: draft.injuriesScars,
            significantPeople: draft.significantPeople,
            phobiasManias: draft.phobiasManias,
            significantPlaces: draft.significantPlaces,
            treasuredPossessions: draft.treasuredPossessions,
            arcaneItems: draft.arcaneItems,
            strangeEncounters: draft.strangeEncounters,
            ...(draft.sheet
              ? {
                  attributes: {
                    strength: draft.sheet.attributes.strength.value,
                    constitution: draft.sheet.attributes.constitution.value,
                    size: draft.sheet.attributes.size.value,
                    dexterity: draft.sheet.attributes.dexterity.value,
                    appearance: draft.sheet.attributes.appearance.value,
                    intelligence: draft.sheet.attributes.intelligence.value,
                    power: draft.sheet.attributes.power.value,
                    education: draft.sheet.attributes.education.value,
                    luck: draft.sheet.attributes.luck.value,
                  },
                  current: {
                    hitPoints: draft.sheet.derived.hitPoints.current,
                    sanity: draft.sheet.derived.sanity.current,
                    magicPoints: draft.sheet.derived.magicPoints.current,
                    luck: draft.sheet.derived.luck.current,
                  },
                }
              : {}),
          }),
        },
      );
      setCharacter(updatedCharacter);
      setDraft(null);
      setEditing(false);
      setSaved(true);
    } catch (cause) {
      setSaveError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  async function deleteCharacter() {
    if (!character || deleting || saving) return;
    const confirmed = window.confirm(
      t("confirmDeleteCharacter").replace("{name}", character.name),
    );
    if (!confirmed) return;

    setDeleting(true);
    setDeleteError("");
    try {
      await requestJson<{ deleted: boolean }>(`/api/characters/${character.id}`, {
        method: "DELETE",
      });
      router.push("/characters");
    } catch (cause) {
      setDeleteError(errorMessage(cause));
      setDeleting(false);
    }
  }

  return (
    <PageFrame
      description={character ? `Jugador: ${character.playerName}` : ""}
      eyebrow="Investigador"
      title={character?.name ?? (error ? "No se encontró el personaje" : "Cargando personaje…")}
      titleIsUserContent={Boolean(character)}
    >
      {character && (
        <div className="grid gap-8">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              className="rounded-full"
              disabled={saving}
              onClick={editing ? cancelEditing : startEditing}
              type="button"
              variant={editing ? "outline" : "default"}
            >
              {editing ? "Cancelar edición" : "Editar personaje"}
            </Button>
            <Button
              className="rounded-full"
              disabled={saving || deleting}
              onClick={() => void deleteCharacter()}
              type="button"
              variant="destructive"
            >
              <Trash2 aria-hidden="true" />
              {deleting ? "Borrando…" : "Borrar personaje"}
            </Button>
            {saved && (
              <p aria-live="polite" className="text-sm text-emerald-200" role="status">
                Ficha actualizada.
              </p>
            )}
            {deleteError && (
              <p aria-live="polite" className="text-sm text-red-300" role="alert">
                {deleteError}
              </p>
            )}
          </div>
          {editing && draft ? (
            <form className="grid gap-8" onSubmit={(event) => void saveChanges(event)}>
              <div className="document-surface relative flex items-center gap-4 rounded-md p-5 sm:p-7">
                {draft.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    alt=""
                    className="size-16 rounded-full object-cover"
                    src={draft.photoUrl}
                  />
                ) : (
                  <span className="document-mark grid size-16 place-items-center rounded-full">
                    <UserRound aria-hidden="true" className="size-7" />
                  </span>
                )}
                <div className="grid min-w-0 flex-1 gap-3">
                  <p className="font-mono text-[0.65rem] tracking-[0.16em] text-emerald-200 uppercase">
                    Ficha de investigador · Archivo 01
                  </p>
                  <FormField label="Nombre del personaje">
                    <input
                      className={inputClassName}
                      maxLength={100}
                      onChange={(event) =>
                        {
                          setDraft((current) =>
                            current ? { ...current, name: event.target.value } : current,
                          );
                          setSaved(false);
                        }
                      }
                      required
                      value={draft.name}
                    />
                  </FormField>
                  <p className="text-sm text-muted-foreground">
                    Jugador: <span translate="no">{draft.playerName}</span>
                  </p>
                  {draft.sheet && (
                    <p className="text-xs text-muted-foreground">Edad: <span translate="no">{draft.sheet.age}</span></p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Creado {new Date(draft.createdAt).toLocaleDateString(language)}
                  </p>
                </div>
              </div>
              <CharacterProfileFields onChange={changeProfile} value={draft} />
              <CharacterSheetView
                onAttributeChange={changeAttribute}
                onCurrentChange={changeCurrent}
                sheet={draft.sheet}
              />
              {saveError && <p className="text-sm text-red-300">{saveError}</p>}
              <div className="flex flex-wrap justify-end gap-3 border-t border-white/10 pt-4">
                <Button disabled={saving} onClick={cancelEditing} type="button" variant="outline">
                  Cancelar
                </Button>
                <Button disabled={saving} type="submit">
                  {saving ? "Guardando…" : "Guardar cambios"}
                </Button>
              </div>
            </form>
          ) : (
            <>
              <div className="document-surface relative flex items-center gap-4 rounded-md p-5 sm:p-7">
                {character.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    alt=""
                    className="size-16 rounded-full object-cover"
                    src={character.photoUrl}
                  />
                ) : (
                  <span className="document-mark grid size-16 place-items-center rounded-full">
                    <UserRound aria-hidden="true" className="size-7" />
                  </span>
                )}
                <div>
                  <p className="mb-1 font-mono text-[0.65rem] tracking-[0.16em] text-emerald-200 uppercase">
                    Ficha de investigador · Archivo 01
                  </p>
                  <p className="font-medium" translate="no">{character.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Jugador: <span translate="no">{character.playerName}</span>
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Creado {new Date(character.createdAt).toLocaleDateString(language)}
                  </p>
                </div>
              </div>
              <CharacterProfileDetails character={character} />
              <CharacterSheetView sheet={character.sheet} />
            </>
          )}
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
                          <CardTitle translate="no">
                            {new Date(game.playedAt).toLocaleString(language, {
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
