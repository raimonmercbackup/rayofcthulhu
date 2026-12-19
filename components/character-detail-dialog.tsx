"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Pencil, PencilOff, UserRound, X } from "lucide-react";
import { FormField, inputClassName } from "@/components/app-header";
import { CharacterProfileDetails } from "@/components/character-profile-details";
import { CharacterProfileFields } from "@/components/character-profile-fields";
import { CharacterSheetView } from "@/components/character-sheet-view";
import { Button } from "@/components/ui/button";
import { emptyCharacterProfile } from "@/lib/character-profile";
import {
  updateCharacterSheet,
  type CharacterAttributeKey,
  type CharacterCurrentKey,
  type CharacterSheet,
} from "@/lib/character-sheet";
import type { CharacterSkillDefinition } from "@/lib/character-skills";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { Character, CharacterProfile, GamePlayer } from "@/lib/types";

function getProfile(character: Character | null): CharacterProfile {
  return {
    ...emptyCharacterProfile,
    birthPlace: character?.birthPlace ?? "",
    residence: character?.residence ?? "",
    gender: character?.gender ?? "",
    personalDescription: character?.personalDescription ?? "",
    traits: character?.traits ?? "",
    ideologyBeliefs: character?.ideologyBeliefs ?? "",
    injuriesScars: character?.injuriesScars ?? "",
    significantPeople: character?.significantPeople ?? "",
    phobiasManias: character?.phobiasManias ?? "",
    significantPlaces: character?.significantPlaces ?? "",
    treasuredPossessions: character?.treasuredPossessions ?? "",
    arcaneItems: character?.arcaneItems ?? "",
    strangeEncounters: character?.strangeEncounters ?? "",
  };
}

export function CharacterDetailDialog({
  gameId,
  isOwnCharacter,
  mode,
  onClose,
  onSaved,
  player,
}: {
  gameId: string;
  isOwnCharacter: boolean;
  mode: "master" | "player";
  onClose: () => void;
  onSaved: (character: Character) => void;
  player: GamePlayer;
}) {
  const character = player.character;
  const characterSnapshot = JSON.stringify(character);
  const [name, setName] = useState(character?.name ?? player.playerName);
  const [profile, setProfile] = useState<CharacterProfile>(() => getProfile(character));
  const [sheet, setSheet] = useState<CharacterSheet | null>(() => character?.sheet ?? null);
  const [defaultSkills, setDefaultSkills] = useState<CharacterSkillDefinition[]>([]);
  const [defaultSkillsLoading, setDefaultSkillsLoading] = useState(false);
  const [defaultSkillsError, setDefaultSkillsError] = useState("");
  const [attributesEditing, setAttributesEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const canEditText = mode === "player" && isOwnCharacter && Boolean(character);
  const canEditNumbers =
    Boolean(character && sheet) && (mode === "master" || isOwnCharacter);
  const canEditAttributes = canEditNumbers && attributesEditing;
  const canSave = canEditText || canEditNumbers;
  const showCharacterDetails = mode === "master" || isOwnCharacter;

  function changeAttribute(key: CharacterAttributeKey, value: number) {
    setSheet((current) =>
      current ? updateCharacterSheet(current, { attributes: { [key]: value } }) : current,
    );
    setSaved(false);
    setError("");
  }

  function changeCurrent(key: CharacterCurrentKey, value: number) {
    setSheet((current) =>
      current ? updateCharacterSheet(current, { current: { [key]: value } }) : current,
    );
    setSaved(false);
    setError("");
  }

  function changeProfile(field: keyof CharacterProfile, text: string) {
    setProfile((current) => ({ ...current, [field]: text }));
    setSaved(false);
    setError("");
  }

  function toggleAttributeEditing() {
    setAttributesEditing((current) => !current);
  }

  async function saveChanges(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!character || !canSave) return;

    setError("");
    setSaved(false);
    setSaving(true);

    const attributes = sheet
      ? {
          strength: sheet.attributes.strength.value,
          constitution: sheet.attributes.constitution.value,
          size: sheet.attributes.size.value,
          dexterity: sheet.attributes.dexterity.value,
          appearance: sheet.attributes.appearance.value,
          intelligence: sheet.attributes.intelligence.value,
          power: sheet.attributes.power.value,
          education: sheet.attributes.education.value,
          luck: sheet.attributes.luck.value,
        }
      : undefined;
    const current = sheet
      ? {
          hitPoints: sheet.derived.hitPoints.current,
          sanity: sheet.derived.sanity.current,
          magicPoints: sheet.derived.magicPoints.current,
          luck: sheet.derived.luck.current,
        }
      : undefined;

    try {
      const response =
        mode === "master"
          ? await requestJson<{ character: Character }>(
              `/api/games/${gameId}/players/${player.id}`,
              {
                method: "PATCH",
                body: JSON.stringify({ attributes, current }),
              },
            )
          : await requestJson<{ character: Character }>(`/api/characters/${character.id}`, {
              method: "PATCH",
              body: JSON.stringify({
                name,
                ...profile,
                ...(attributes && current ? { attributes, current } : {}),
              }),
            });

      setName(response.character.name);
      setProfile(getProfile(response.character));
      setSheet(response.character.sheet);
      setSaved(true);
      onSaved(response.character);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    setName(character?.name ?? player.playerName);
    setProfile(getProfile(character));
    setSheet(character?.sheet ?? null);
    setSaved(false);
    setAttributesEditing(false);
  }, [characterSnapshot, player.playerName]);

  useEffect(() => {
    if (!character?.sheet || !showCharacterDetails) return;
    let active = true;
    setDefaultSkills([]);
    setDefaultSkillsError("");
    setDefaultSkillsLoading(true);
    requestJson<{ skills: CharacterSkillDefinition[] }>("/api/skills")
      .then(({ skills }) => {
        if (active) setDefaultSkills(skills);
      })
      .catch((cause: unknown) => {
        if (active) setDefaultSkillsError(errorMessage(cause));
      })
      .finally(() => {
        if (active) setDefaultSkillsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [characterSnapshot, showCharacterDetails]);

  return (
    <div
      className="fixed inset-0 z-20 grid place-items-center bg-black/75 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="character-detail-title"
        aria-modal="true"
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-white/15 bg-background p-6 font-mono shadow-2xl"
        role="dialog"
      >
        <div className="sticky top-0 z-10 ml-auto -mb-12 flex justify-end gap-1">
          {canEditNumbers && (
            <button
              aria-label={
                attributesEditing
                  ? "Desactivar edición de características"
                  : "Activar edición de características"
              }
              className="grid size-10 place-items-center bg-transparent text-muted-foreground hover:text-foreground"
              onClick={toggleAttributeEditing}
              title={
                attributesEditing
                  ? "Dejar las características en solo lectura"
                  : "Editar características"
              }
              type="button"
            >
              {attributesEditing ? (
                <Pencil aria-hidden="true" className="size-5" />
              ) : (
                <PencilOff aria-hidden="true" className="size-5" />
              )}
            </button>
          )}
          <button
            aria-label="Cerrar ficha"
            className="grid size-10 place-items-center bg-transparent text-muted-foreground hover:text-foreground"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
        <form className="grid gap-5" onSubmit={(event) => void saveChanges(event)}>
          <div className="flex items-start justify-between gap-4 pt-12">
            <div className="min-w-0 flex-1">
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-200">
                Expediente del investigador
              </p>
              {canEditText ? (
                <FormField label="Nombre del personaje">
                  <input
                    autoFocus
                    className={`${inputClassName} mt-2`}
                    id="character-detail-title"
                    maxLength={100}
                    onChange={(event) => {
                      setName(event.target.value);
                      setSaved(false);
                    }}
                    required
                    value={name}
                  />
                </FormField>
              ) : (
                <h2 className="mt-2 text-3xl" id="character-detail-title">
                  <span translate="no">{character?.name ?? player.playerName}</span>
                </h2>
              )}
              <p className="mt-2 text-sm text-muted-foreground">
                Jugador: <span translate="no">{player.playerName}</span>
              </p>
              {canEditText && character?.sheet && (
                <p className="mt-1 text-sm text-muted-foreground">
                  Edad: {character.sheet.age}
                </p>
              )}
            </div>
            {character?.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                alt={`Retrato de ${character.name}`}
                translate="no"
                className="size-20 shrink-0 border border-white/15 object-cover sm:size-24"
                src={character.photoUrl}
              />
            ) : (
              <span className="grid size-20 shrink-0 place-items-center border border-white/15 bg-card text-emerald-200 sm:size-24">
                <UserRound aria-hidden="true" className="size-8" />
              </span>
            )}
          </div>

          {character && showCharacterDetails && (
            <>
              {canEditText ? (
                <CharacterProfileFields onChange={changeProfile} typewriter value={profile} />
              ) : (
                <CharacterProfileDetails character={character} compact />
              )}
              <CharacterSheetView
                compact
                defaultSkills={defaultSkills}
                defaultSkillsError={defaultSkillsError}
                defaultSkillsLoading={defaultSkillsLoading}
                showSkillCheckDice={mode === "player" && isOwnCharacter}
                onAttributeChange={canEditAttributes ? changeAttribute : undefined}
                onCurrentChange={canEditNumbers ? changeCurrent : undefined}
                sheet={sheet}
              />
            </>
          )}

          {!character && (
            <p className="text-sm text-muted-foreground">
              No hay una ficha de personaje asociada.
            </p>
          )}
          {error && <p className="text-sm text-red-300">{error}</p>}
          {saved && (
            <p aria-live="polite" className="text-sm text-emerald-200" role="status">
              Ficha actualizada.
            </p>
          )}
          {canSave && (
            <div className="flex justify-end border-t border-white/10 pt-4">
              <Button className="rounded-full" disabled={saving} type="submit">
                {saving ? "Guardando…" : "Guardar cambios"}
              </Button>
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
