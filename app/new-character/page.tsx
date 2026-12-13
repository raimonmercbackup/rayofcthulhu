"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FormField, inputClassName, PageFrame } from "@/components/app-header";
import { errorMessage, requestJson } from "@/lib/client-api";
import { emptyCharacterProfile } from "@/lib/character-profile";
import { encodeCharacterPhoto } from "@/lib/image-upload";
import type { Character, CharacterProfile } from "@/lib/types";
import { CharacterProfileFields } from "@/components/character-profile-fields";

export default function NewCharacterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [playerName, setPlayerName] = useState("");
  const [age, setAge] = useState(23);
  const [profile, setProfile] = useState<CharacterProfile>(emptyCharacterProfile);
  const [photoUrl, setPhotoUrl] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);

  function updateProfile(field: keyof CharacterProfile, text: string) {
    setProfile((current) => ({ ...current, [field]: text }));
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
    setSaving(true);
    try {
      const { character } = await requestJson<{ character: Character }>("/api/characters", {
        method: "POST",
        body: JSON.stringify({ name, playerName, age, photoUrl, ...profile }),
      });
      router.push(`/characters/${character.id}`);
    } catch (cause) {
      setError(errorMessage(cause));
      setSaving(false);
    }
  }

  return (
    <PageFrame
      description="Añade un investigador. Sus características y cálculos se generarán automáticamente al guardar."
      eyebrow="Sociedad de investigadores"
      title="Crear personaje"
    >
      <form className="grid max-w-xl gap-5" onSubmit={submit}>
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
            onChange={(event) => setAge(Number(event.target.value))}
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
        {error && <p className="text-sm text-red-300">{error}</p>}
        <div className="flex gap-3">
          <Button
            className="rounded-full bg-emerald-200 px-5 text-zinc-950 hover:bg-emerald-100"
            disabled={saving || photoLoading}
            type="submit"
          >
            {photoLoading ? "Preparando foto…" : saving ? "Guardando…" : "Guardar personaje"}
          </Button>
          <Button className="rounded-full" render={<Link href="/characters" />} variant="outline">
            Cancelar
          </Button>
        </div>
      </form>
    </PageFrame>
  );
}
