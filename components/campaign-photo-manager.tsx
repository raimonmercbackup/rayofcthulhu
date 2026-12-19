"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { encodeCampaignPhoto } from "@/lib/image-upload";
import type { CampaignPhoto } from "@/lib/types";

const maxCampaignPhotos = 10;

interface CampaignPhotoManagerProps {
  photos: CampaignPhoto[];
  onAdd: (imageData: string) => Promise<void> | void;
  onDelete: (photo: CampaignPhoto) => Promise<void> | void;
  disabled?: boolean;
}

export function CampaignPhotoManager({
  photos,
  onAdd,
  onDelete,
  disabled = false,
}: CampaignPhotoManagerProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function addPhotos(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    setError("");

    if (files.length > maxCampaignPhotos - photos.length) {
      setError(`Puedes añadir hasta ${maxCampaignPhotos} imágenes por campaña.`);
      return;
    }

    setBusy(true);
    try {
      for (const file of files) {
        await onAdd(await encodeCampaignPhoto(file));
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudieron guardar las imágenes.");
    } finally {
      setBusy(false);
    }
  }

  async function deletePhoto(photo: CampaignPhoto) {
    setError("");
    setBusy(true);
    try {
      await onDelete(photo);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo eliminar la imagen.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="grid gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">Imágenes de la campaña</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Se mostrarán en Media durante la partida. Hasta {maxCampaignPhotos} imágenes.
          </p>
        </div>
        <input
          accept="image/*"
          className="sr-only"
          ref={fileInput}
          disabled={disabled || busy || photos.length >= maxCampaignPhotos}
          multiple
          onChange={(event) => void addPhotos(event)}
          type="file"
        />
        <Button
          className="rounded-full"
          disabled={disabled || busy || photos.length >= maxCampaignPhotos}
          onClick={() => fileInput.current?.click()}
          type="button"
          variant="outline"
        >
          <ImagePlus aria-hidden="true" />
          {busy ? "Procesando…" : "Añadir imágenes"}
        </Button>
      </div>
      {photos.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((photo, index) => (
            <figure className="relative overflow-hidden rounded-lg border border-white/10" key={photo.id}>
              <img
                alt={`Imagen ${index + 1} de la campaña`}
                className="aspect-video w-full object-cover"
                src={photo.imageData}
              />
              <Button
                aria-label={`Eliminar imagen ${index + 1}`}
                className="absolute right-2 top-2 bg-black/70"
                disabled={disabled || busy}
                onClick={() => void deletePhoto(photo)}
                size="icon"
                type="button"
                variant="destructive"
              >
                <Trash2 aria-hidden="true" className="size-4" />
              </Button>
            </figure>
          ))}
        </div>
      )}
      {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
    </section>
  );
}
