"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowUpRight, CalendarDays, Plus } from "lucide-react";
import { CampaignPhotoManager } from "@/components/campaign-photo-manager";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, inputClassName, PageFrame } from "@/components/app-header";
import { useLanguage } from "@/components/language-provider";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { Campaign, CampaignPhoto, Game } from "@/lib/types";

type CampaignDraft = Pick<Campaign, "name" | "description" | "oneShot">;

export default function CampaignDetailPage() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const { language } = useLanguage();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [draft, setDraft] = useState<CampaignDraft | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [photosError, setPhotosError] = useState("");
  const [photos, setPhotos] = useState<CampaignPhoto[]>([]);

  useEffect(() => {
    let active = true;
    let timeoutId: number | undefined;

    async function loadCampaign() {
      try {
        const { campaign: record } = await requestJson<{ campaign: Campaign }>(
          `/api/campaigns/${campaignId}`,
        );
        if (active) {
          setCampaign(record);
          setError("");
        }
      } catch (cause) {
        if (active) setError(errorMessage(cause));
      } finally {
        if (active) {
          timeoutId = window.setTimeout(() => void loadCampaign(), 2500);
        }
      }
    }

    void loadCampaign();
    return () => {
      active = false;
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [campaignId]);

  useEffect(() => {
    let active = true;

    requestJson<{ photos: CampaignPhoto[] }>(
      `/api/campaigns/${campaignId}/photos?audience=master`,
    )
      .then(({ photos: records }) => {
        if (active) {
          setPhotos(records);
          setPhotosError("");
        }
      })
      .catch((cause: unknown) => {
        if (active) setPhotosError(errorMessage(cause));
      });

    return () => {
      active = false;
    };
  }, [campaignId]);

  function toggleEditing() {
    if (draft) {
      setDraft(null);
      setSaveError("");
    } else if (campaign) {
      setDraft({
        name: campaign.name,
        description: campaign.description,
        oneShot: campaign.oneShot,
      });
    }
  }

  async function saveChanges(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;

    setSaving(true);
    setSaveError("");
    try {
      const { campaign: updatedCampaign } = await requestJson<{ campaign: Campaign }>(
        `/api/campaigns/${campaignId}`,
        {
          method: "PATCH",
          body: JSON.stringify(draft),
        },
      );
      setCampaign(updatedCampaign);
      setDraft(null);
    } catch (cause) {
      setSaveError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  async function addPhoto(imageData: string) {
    const { photo } = await requestJson<{ photo: CampaignPhoto }>(
      `/api/campaigns/${campaignId}/photos`,
      { method: "POST", body: JSON.stringify({ imageData }) },
    );
    setPhotos((current) => [...current, photo]);
  }

  async function deletePhoto(photo: CampaignPhoto) {
    await requestJson<{ deleted: boolean }>(
      `/api/campaigns/${campaignId}/photos/${photo.id}`,
      { method: "DELETE" },
    );
    setPhotos((current) => current.filter((item) => item.id !== photo.id));
  }

  return (
    <PageFrame
      description={campaign?.description || "La historia espera a sus investigadores."}
      descriptionIsUserContent={Boolean(campaign?.description)}
      eyebrow="Campaña"
      title={campaign?.name ?? (error ? "No se encontró la campaña" : "Cargando campaña…")}
      titleIsUserContent={Boolean(campaign)}
    >
      {campaign && (
        <div className="grid gap-10">
          <CampaignPhotoManager
            onAdd={addPhoto}
            onDelete={deletePhoto}
            photos={photos}
          />
          {photosError && <p className="text-sm text-red-300">{photosError}</p>}

          <div className="flex flex-wrap gap-3">
            <Button
              className="rounded-full bg-emerald-200 text-zinc-950 hover:bg-emerald-100"
              render={<Link href={`/new-game?campaignId=${campaign.id}`} />}
            >
              <Plus aria-hidden="true" />
              Crear partida
            </Button>
            {!campaign.oneShot && (
              <Button
                className="rounded-full"
                render={<Link href={`/campaigns/${campaign.id}/new-chapter`} />}
                variant="outline"
              >
                Añadir capítulo
              </Button>
            )}
            <Button onClick={toggleEditing} type="button" variant="outline">
              {draft ? "Cancelar edición" : "Editar campaña"}
            </Button>
          </div>

          {draft && (
            <form
              className="grid gap-5 border border-white/10 bg-white/[0.03] p-5"
              onSubmit={(event) => void saveChanges(event)}
            >
              <FormField label="Nombre de la campaña">
                <input
                  className={inputClassName}
                  maxLength={100}
                  onChange={(event) =>
                    setDraft((current) =>
                      current ? { ...current, name: event.target.value } : current,
                    )
                  }
                  required
                  value={draft.name}
                />
              </FormField>
              <FormField label="Descripción">
                <textarea
                  className={`${inputClassName} min-h-32 resize-y`}
                  maxLength={2000}
                  onChange={(event) =>
                    setDraft((current) =>
                      current ? { ...current, description: event.target.value } : current,
                    )
                  }
                  value={draft.description}
                />
              </FormField>
              <label className="flex items-center gap-3 text-sm font-medium">
                <input
                  checked={draft.oneShot}
                  className="size-4 accent-emerald-200"
                  disabled={campaign.chapters.length > 0 && !draft.oneShot}
                  onChange={(event) =>
                    setDraft((current) =>
                      current ? { ...current, oneShot: event.target.checked } : current,
                    )
                  }
                  type="checkbox"
                />
                Partida única
              </label>
              {campaign.chapters.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  No se puede cambiar a partida única mientras haya capítulos.
                </p>
              )}
              {saveError && <p className="text-sm text-red-300">{saveError}</p>}
              <div className="flex justify-end gap-3">
                <Button disabled={saving} onClick={toggleEditing} type="button" variant="outline">
                  Cancelar
                </Button>
                <Button disabled={saving} type="submit">
                  {saving ? "Guardando…" : "Guardar cambios"}
                </Button>
              </div>
            </form>
          )}

          {!campaign.oneShot && (
            <section>
              <h2 className="mb-4 text-lg font-semibold">Capítulos</h2>
              {campaign.chapters.length === 0 ? (
                <p className="text-sm text-muted-foreground">Aún no has añadido capítulos.</p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {campaign.chapters.map((chapter) => (
                    <Link
                      href={`/campaigns/${campaign.id}/chapters/${chapter.id}`}
                      key={chapter.id}
                    >
                      <Card className="h-full border-white/10 bg-white/[0.03] transition hover:border-emerald-200/30">
                        <CardHeader>
                          <div className="flex items-start justify-between gap-3">
                            <CardTitle translate="no">{chapter.name}</CardTitle>
                            <ArrowUpRight className="size-4 text-emerald-200" />
                          </div>
                          <CardDescription translate={chapter.description ? "no" : undefined}>
                            {chapter.description || "Sin descripción."}
                          </CardDescription>
                        </CardHeader>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}

          <section>
            <h2 className="mb-4 text-lg font-semibold">Partidas</h2>
            {(campaign.games ?? []).length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/15 p-6 text-sm text-muted-foreground">
                Todavía no hay partidas en esta campaña.
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {(campaign.games ?? []).map((game: Game) => (
                  <Link href={`/games/${game.id}`} key={game.id}>
                    <Card className="border-white/10 bg-white/[0.03] transition hover:border-emerald-200/30">
                      <CardHeader className="flex-row items-center gap-3">
                        <CalendarDays className="size-5 text-emerald-200" />
                        <div>
                          <CardTitle>
                            {new Date(game.playedAt).toLocaleString(language, {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </CardTitle>
                          <CardDescription className="mt-1">Ver sala de juego</CardDescription>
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
