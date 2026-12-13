"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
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
import {
  type CharacterAttributeKey,
  type CharacterAttributeRolls,
  type DiceRoll,
} from "@/lib/character-sheet";
import { encodeCharacterPhoto } from "@/lib/image-upload";
import type { Character, CharacterProfile } from "@/lib/types";
import { CharacterProfileFields } from "@/components/character-profile-fields";

export default function NewCharacterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [playerName, setPlayerName] = useState("");
  const [age, setAge] = useState(23);
  const [profile, setProfile] = useState<CharacterProfile>(emptyCharacterProfile);
  const [attributeRolls, setAttributeRolls] = useState<
    Partial<Record<CharacterAttributeKey, DiceRoll[]>>
  >({});
  const [skillSelection, setSkillSelection] = useState<CharacterSkillsSelection>(
    emptyCharacterSkillsSelection,
  );
  const [photoUrl, setPhotoUrl] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);
  const allDiceRolled = hasAllCharacterAttributeRolls(attributeRolls);

  function updateProfile(field: keyof CharacterProfile, text: string) {
    setProfile((current) => ({ ...current, [field]: text }));
  }

  function updateAge(value: number) {
    if ((age < 20) !== (value < 20)) {
      setAttributeRolls((current) => {
        const next = { ...current };
        delete next.luck;
        return next;
      });
    }
    setAge(value);
  }

  function recordAttributeRoll(key: CharacterAttributeKey, rolls: DiceRoll[]) {
    setAttributeRolls((current) => ({ ...current, [key]: rolls }));
  }

  async function selectPhoto(file: File | undefined) {
    if (!file) return;

    setError("");
    setPhotoLoading(true);
    try {
      setPhotoUrl(await encodeCharacterPhoto(file));
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setPhotoLoading(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!allDiceRolled) {
      setError("Tira los dados de todas las características antes de crear el personaje.");
      return;
    }
    if (!skillSelection.occupation) {
      setError("Selecciona una ocupación antes de crear el personaje.");
      return;
    }

    setSaving(true);
    try {
      const { character } = await requestJson<{ character: Character }>("/api/characters", {
        method: "POST",
        body: JSON.stringify({
          name,
          playerName,
          age,
          photoUrl,
          occupationId: skillSelection.occupation,
          skills: serializeCharacterSkills(skillSelection.skills),
          ...profile,
          rolls: attributeRolls,
        }),
      });
      router.push(`/characters/${character.id}`);
    } catch (cause) {
      setError(errorMessage(cause));
      setSaving(false);
    }
  }

  return (
    <PageFrame
      description="Añade un investigador y tira sus dados de características antes de guardarlo."
      eyebrow="Sociedad de investigadores"
      title="Crear personaje"
    >
      <form className="grid max-w-3xl gap-5" onSubmit={submit}>
        <FormField label="Nombre del personaje">
          <input
            className={inputClassName}
            maxLength={100}
            onChange={(event) => setName(event.target.value)}
            placeholder="Mabel Collins"
            required
            value={name}
          />
        </FormField>
        <FormField label="Edad (15–90 años)">
          <input
            className={inputClassName}
            max={90}
            min={15}
            onChange={(event) => updateAge(Number(event.target.value))}
            required
            type="number"
            value={age}
          />
        </FormField>
        <FormField label="Nombre del jugador">
          <input
            className={inputClassName}
            maxLength={100}
            onChange={(event) => setPlayerName(event.target.value)}
            placeholder="Tu nombre en la mesa"
            required
            value={playerName}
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
          {photoLoading && <span className="text-xs text-muted-foreground">Preparando fotografía…</span>}
          {photoUrl && (
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="Vista previa del personaje" className="size-16 object-cover" src={photoUrl} />
              <button onClick={() => setPhotoUrl("")} type="button">
                Quitar fotografía
              </button>
            </div>
          )}
        </FormField>
        <CharacterProfileFields onChange={updateProfile} value={profile} />
        <CharacterAttributeDice age={age} onRoll={recordAttributeRoll} />
        <CharacterSkillsBuilder
          age={age}
          onChange={setSkillSelection}
          rolls={attributeRolls}
          value={skillSelection}
        />
        {error && <p className="text-sm text-red-300">{error}</p>}
        <div className="flex gap-3">
          <Button
            className="rounded-full bg-emerald-200 px-5 text-zinc-950 hover:bg-emerald-100"
            disabled={saving || photoLoading || !allDiceRolled || !skillSelection.occupation}
            type="submit"
          >
            {photoLoading
              ? "Preparando foto…"
              : saving
                ? "Guardando…"
                : allDiceRolled
                  ? "Guardar personaje"
                  : "Tira todos los dados"}
          </Button>
          <Button className="rounded-full" render={<Link href="/characters" />} variant="outline">
            Cancelar
          </Button>
        </div>
      </form>
    </PageFrame>
  );
}
