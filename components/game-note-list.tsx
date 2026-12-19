"use client";

import { useLanguage } from "@/components/language-provider";
import type { GameNote } from "@/lib/types";

export function GameNoteList({ notes }: { notes: GameNote[] }) {
  const { language } = useLanguage();

  if (!notes.length) {
    return <p className="text-sm text-muted-foreground">Todavía no hay notas.</p>;
  }

  return (
    <ol className="grid gap-3">
      {notes.map((note) => (
        <li className="border border-white/10 bg-black/20 p-4" key={note.id}>
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
            <strong className="text-emerald-200" translate="no">{note.playerName}</strong>
            <time className="text-muted-foreground" dateTime={note.createdAt}>
              {new Date(note.createdAt).toLocaleString(language, {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </time>
          </div>
          <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6" translate="no">
            {note.content}
          </p>
        </li>
      ))}
    </ol>
  );
}
