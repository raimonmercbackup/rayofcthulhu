"use client";

import { useEffect, useState } from "react";
import { Hexagon, X } from "lucide-react";
import { DieRollButton, standardDice } from "@/components/dice-roller";
import { useLanguage } from "@/components/language-provider";

export function HeaderDiceRoller() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const selectedDie = standardDice.find((die) => die.id === selectedId);

  function close() {
    setOpen(false);
    setSelectedId("");
  }

  useEffect(() => {
    if (!open) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <>
      <button
        aria-label={t("openDice")}
        className="grid size-11 shrink-0 place-items-center text-emerald-200 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-200"
        onClick={() => setOpen(true)}
        type="button"
      >
        <Hexagon aria-hidden="true" className="size-8 stroke-[1.5]" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <section
            aria-labelledby="dice-dialog-title"
            aria-modal="true"
            className="w-full max-w-2xl rounded-xl border border-white/15 bg-background p-5 shadow-2xl sm:p-7"
            role="dialog"
          >
            <header className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs tracking-[0.2em] text-emerald-200 uppercase">
                  {t("simulator")}
                </p>
                <h2 className="font-heading mt-2 text-2xl" id="dice-dialog-title">
                  {t("diceRoll")}
                </h2>
              </div>
              <button
                aria-label={t("closeDice")}
                className="grid size-10 shrink-0 place-items-center bg-transparent text-muted-foreground hover:text-foreground"
                onClick={close}
                type="button"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </header>

            <div className="mt-7 grid gap-8 sm:grid-cols-[minmax(0,0.7fr)_1fr] sm:items-center">
              <label className="grid gap-2 text-sm">
                {t("diceType")}
                <select
                  className="h-11 rounded-md border border-white/15 bg-black/20 px-3 text-foreground"
                  onChange={(event) => setSelectedId(event.target.value)}
                  value={selectedId}
                >
                  <option value="">{t("chooseDie")}</option>
                  {standardDice.map((die) => (
                    <option key={die.id} value={die.id}>
                      {die.label}
                    </option>
                  ))}
                </select>
                <span className="text-xs text-muted-foreground">
                  {t("rollAgain")}
                </span>
              </label>

              <div className="grid min-h-56 place-items-center">
                {selectedDie ? (
                  <div className="grid justify-items-center gap-2">
                    <p className="font-mono text-sm font-semibold text-emerald-200">
                      {selectedDie.label}
                    </p>
                    <DieRollButton
                      {...selectedDie}
                      hideLabel
                      key={selectedDie.id}
                      size="xl"
                    />
                  </div>
                ) : (
                  <p className="text-center text-sm text-muted-foreground">
                    {t("chooseDieToStart")}
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
