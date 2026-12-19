"use client";

import { useId, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { errorMessage, requestJson } from "@/lib/client-api";
import { useLanguage } from "@/components/language-provider";

export function DeleteRecordButton({
  name,
  description,
  endpoint,
  onDeleted,
  disabled = false,
}: {
  name: string;
  description: string;
  endpoint: string;
  onDeleted: () => void;
  disabled?: boolean;
}) {
  const { language, t } = useLanguage();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function deleteRecord() {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      await requestJson<{ deleted: boolean }>(endpoint, { method: "DELETE" });
      dialogRef.current?.close();
      onDeleted();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Button
        aria-label={`${t("delete")} ${name}`}
        disabled={disabled}
        onClick={() => {
          setError("");
          dialogRef.current?.showModal();
        }}
        size="icon"
        title={`${t("delete")} ${name}`}
        type="button"
        variant="outline"
      >
        <Trash2 aria-hidden="true" />
      </Button>
      <dialog
        aria-describedby={descriptionId}
        aria-labelledby={titleId}
        className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-md overflow-y-auto border border-white/15 bg-background p-6 text-foreground shadow-2xl backdrop:bg-black/75"
        onCancel={(event) => {
          if (pending) event.preventDefault();
        }}
        ref={dialogRef}
      >
        <h2 className="font-heading text-xl" id={titleId}>{language === "es" ? "¿" : ""}{t("delete")} {name}?</h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground" id={descriptionId}>
          {description} {t("irreversible")}
        </p>
        {error && <p className="mt-4 text-sm text-red-300" role="alert">{error}</p>}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button autoFocus disabled={pending} onClick={() => dialogRef.current?.close()} type="button" variant="outline">
            {t("cancel")}
          </Button>
          <Button disabled={pending} onClick={() => void deleteRecord()} type="button" variant="destructive">
            {pending ? t("deleting") : t("delete")}
          </Button>
        </div>
      </dialog>
    </>
  );
}
