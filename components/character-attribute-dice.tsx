"use client";

import { DieRollButton } from "@/components/dice-roller";
import {
  characterAttributeKeys,
  characterAttributeLabels,
  type CharacterAttributeKey,
  type CharacterAttributeRolls,
  type DiceRoll,
} from "@/lib/character-sheet";

const attributeDice = [
  { key: "strength", count: 3, modifier: 0 },
  { key: "constitution", count: 3, modifier: 0 },
  { key: "size", count: 2, modifier: 6 },
  { key: "dexterity", count: 3, modifier: 0 },
  { key: "appearance", count: 3, modifier: 0 },
  { key: "intelligence", count: 2, modifier: 6 },
  { key: "power", count: 3, modifier: 0 },
  { key: "education", count: 2, modifier: 6 },
  { key: "luck", count: 3, modifier: 0 },
] as const satisfies readonly {
  key: CharacterAttributeKey;
  count: number;
  modifier: number;
}[];

export function hasAllCharacterAttributeRolls(
  rolls: Partial<Record<CharacterAttributeKey, DiceRoll[]>>,
): rolls is CharacterAttributeRolls {
  return characterAttributeKeys.every((key) => rolls[key] !== undefined);
}

export function CharacterAttributeDice({
  age,
  onRoll,
}: {
  age: number;
  onRoll: (key: CharacterAttributeKey, rolls: DiceRoll[]) => void;
}) {
  return (
    <section className="grid gap-3">
      <div>
        <h2 className="font-heading text-2xl">Tira las características</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Tira una vez cada dado. La edad aplicará sus ajustes al crear la ficha.
        </p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {attributeDice.map(({ key, count, modifier }) => {
          const isTeenLuck = key === "luck" && age < 20;
          const rollCount = isTeenLuck ? 2 : 1;
          const formula = `${count}D6${modifier > 0 ? ` + ${modifier}` : ""}`;

          return (
            <article
              className="flex min-h-16 items-center border border-white/10 bg-white/[0.03] px-3 py-2"
              key={key}
            >
              <DieRollButton
                chooseHighest={isTeenLuck}
                count={count}
                description={`${isTeenLuck ? "2 tiradas: " : ""}(${formula}) × 5${isTeenLuck ? " · mayor" : ""}`}
                id={`${key}-${rollCount}`}
                key={`${key}-${rollCount}`}
                label={characterAttributeLabels[key]}
                modifier={modifier}
                multiplier={5}
                once
                onRoll={(rolls) => onRoll(key, rolls)}
                rolls={rollCount}
                sides={6}
                size="md"
              />
            </article>
          );
        })}
      </div>
    </section>
  );
}
