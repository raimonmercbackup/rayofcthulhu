"use client";

import { useState } from "react";
import { Hexagon } from "lucide-react";
import { secureRollDie, type DiceRoll } from "@/lib/character-sheet";
import styles from "./dice-roller.module.css";

export interface DiceRollOption {
  id: string;
  label: string;
  count: number;
  sides: number;
  once?: boolean;
  description?: string;
  modifier?: number;
  multiplier?: number;
  rolls?: number;
  chooseHighest?: boolean;
  contrast?: "default" | "document";
  onRoll?: (rolls: DiceRoll[]) => void;
  hideLabel?: boolean;
}

type DiceSize = "sm" | "md" | "lg" | "xl";

export const standardDice: DiceRollOption[] = [
  { id: "d4", label: "D4", count: 1, sides: 4 },
  { id: "d6", label: "D6", count: 1, sides: 6 },
  { id: "3d6", label: "3D6", count: 3, sides: 6 },
  { id: "d8", label: "D8", count: 1, sides: 8 },
  { id: "d10", label: "D10", count: 1, sides: 10 },
  { id: "d12", label: "D12", count: 1, sides: 12 },
  { id: "d20", label: "D20", count: 1, sides: 20 },
  { id: "d100", label: "D100", count: 1, sides: 100 },
  { id: "2d3", label: "2D3", count: 2, sides: 3 },
  { id: "2d6", label: "2D6", count: 2, sides: 6 },
];

const sizeClasses: Record<
  DiceSize,
  { button: string; icon: string; label: string; value: string }
> = {
  sm: { button: "size-8", icon: "size-8", label: "text-xs", value: "text-xs" },
  md: { button: "size-10", icon: "size-10", label: "text-sm", value: "text-sm" },
  lg: { button: "size-14", icon: "size-14", label: "text-base", value: "text-lg" },
  xl: { button: "size-40", icon: "size-40", label: "text-base", value: "text-5xl" },
};

export function DiceRoller({
  className = "",
  dice = standardDice,
  size = "sm",
}: {
  className?: string;
  dice?: readonly DiceRollOption[];
  size?: DiceSize;
}) {
  return (
    <div
      aria-label="Dados"
      className={`flex flex-wrap items-center gap-x-4 gap-y-2 ${className}`}
      role="group"
    >
      {dice.map((die) => (
        <DieRollButton key={die.id} {...die} size={size} />
      ))}
    </div>
  );
}

export function DieRollButton({
  count,
  chooseHighest = false,
  contrast = "default",
  description,
  hideLabel = false,
  label,
  modifier = 0,
  multiplier = 1,
  onRoll,
  once = false,
  rolls = 1,
  sides,
  size = "sm",
}: DiceRollOption & { size?: DiceSize }) {
  const [value, setValue] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const [rollCount, setRollCount] = useState(0);
  const classes = sizeClasses[size];
  const buttonColor = contrast === "document" ? "text-emerald-800" : "text-emerald-200";
  const valueColor = contrast === "document" ? "text-zinc-950" : "text-foreground";

  function roll() {
    if (locked) return;

    const results = Array.from({ length: rolls }, () => {
      const dice = Array.from({ length: count }, () => secureRollDie(sides));
      return {
        dice,
        modifier,
        total: dice.reduce((sum, rollValue) => sum + rollValue, modifier),
      };
    });
    const selectedRoll = chooseHighest
      ? results.reduce((highest, current) => (current.total > highest.total ? current : highest))
      : results[0];
    const result = selectedRoll.total * multiplier;

    setValue(result);
    setRollCount((current) => current + 1);
    onRoll?.(results);
    if (once) setLocked(true);
  }

  return (
    <div className={`flex items-center gap-1.5 ${classes.label}`}>
      {!hideLabel && (
        <div className={description ? "grid gap-0.5" : ""}>
          <span className="font-mono font-semibold">{label}</span>
          {description && <span className="text-[0.65rem] text-muted-foreground">{description}</span>}
        </div>
      )}
      <button
        aria-label={locked ? `${label}: ${value}, dado bloqueado` : `Tirar ${label}`}
        className={`relative grid ${classes.button} ${styles.rollButton} shrink-0 place-items-center rounded-full ${buttonColor} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-200 disabled:cursor-not-allowed disabled:opacity-70`}
        disabled={locked}
        onClick={roll}
        type="button"
      >
        <Hexagon
          aria-hidden="true"
          className={`absolute ${classes.icon} ${styles.hexagon} stroke-[1.5] ${rollCount ? styles.rolling : ""}`}
          key={rollCount}
        />
        <span
          aria-atomic="true"
          aria-live="polite"
          className={`relative font-mono font-bold ${valueColor} ${classes.value}`}
        >
          {value ?? "?"}
        </span>
      </button>
    </div>
  );
}
