"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { inputClassName } from "@/components/app-header";
import { GameNoteList } from "@/components/game-note-list";
import { useLanguage } from "@/components/language-provider";
import { errorMessage, requestJson } from "@/lib/client-api";
import type { GameNote, GamePlayer } from "@/lib/types";

export function GameNotes({
  gameId,
  participant,
  onNotification,
}: {
  gameId: string;
  participant: GamePlayer;
  onNotification: (message: string) => void;
}) {
  const { t } = useLanguage();
  const [notes, setNotes] = useState<GameNote[]>([]);
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const seenNotes = useRef<Set<string> | null>(null);

  useEffect(() => {
    let active = true;
    let timer: number | undefined;
    seenNotes.current = null;
    setNotes([]);
    setLoading(true);

    async function loadNotes() {
      try {
        const result = await requestJson<{ notes: GameNote[] }>(
          `/api/games/${gameId}/notes?playerId=${encodeURIComponent(participant.id)}`,
        );
        if (!active) return;
        if (seenNotes.current && participant.role === "master") {
          const newNotes = result.notes.filter(
            (note) => !seenNotes.current?.has(note.id) && note.playerId !== participant.id,
          );
          if (newNotes.length) {
            onNotification(
              newNotes
                .map((note) => t("playerAddedNote").replace("{name}", note.playerName))
                .join(" "),
            );
          }
        }
        const seen = seenNotes.current ?? new Set<string>();
        result.notes.forEach((note) => seen.add(note.id));
        seenNotes.current = seen;
        setNotes(result.notes);
        setError("");
      } catch (cause) {
        if (active) setError(errorMessage(cause));
      } finally {
        if (active) {
          setLoading(false);
          timer = window.setTimeout(() => void loadNotes(), 2500);
        }
      }
    }

    void loadNotes();
    return () => {
      active = false;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [gameId, participant.id, participant.role, onNotification, t]);

  async function saveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!content.trim() || saving) return;
    setSaving(true);
    setError("");
    try {
      const { note } = await requestJson<{ note: GameNote }>(`/api/games/${gameId}/notes`, {
        method: "POST",
        body: JSON.stringify({ playerId: participant.id, content }),
      });
      seenNotes.current?.add(note.id);
      setNotes((current) => [note, ...current.filter((item) => item.id !== note.id)]);
      setContent("");
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-5">
      <form className="grid gap-3" onSubmit={(event) => void saveNote(event)}>
        <label className="grid gap-2 text-sm" htmlFor="game-note">
          {t("addNote")}
          <textarea
            className={`${inputClassName} min-h-28 resize-y`}
            id="game-note"
            maxLength={4000}
            onChange={(event) => setContent(event.target.value)}
            placeholder={t("notePrompt")}
            required
            value={content}
          />
        </label>
        <Button className="justify-self-start" disabled={saving || !content.trim()} type="submit">
          {saving ? t("saving") : t("saveNote")}
        </Button>
      </form>
      {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
      <div className="grid gap-3">
        <h3 className="text-sm font-semibold">
          {participant.role === "master" ? t("gameNotes") : t("yourNotes")}
        </h3>
        {loading ? (
          <p className="text-sm text-muted-foreground">{t("loadingNotes")}</p>
        ) : (
          <GameNoteList notes={notes} />
        )}
      </div>
    </div>
  );
}
