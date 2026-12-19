import assert from "node:assert/strict";
import { test } from "node:test";
import { gameNoteSchema } from "./validation.ts";

test("notes require a participant and nonempty text, and trim their content", () => {
  assert.deepEqual(gameNoteSchema.parse({ playerId: "player", content: "  Una pista.\nOtra pista.  " }), {
    playerId: "player",
    content: "Una pista.\nOtra pista.",
  });
  assert.equal(gameNoteSchema.safeParse({ playerId: "", content: "Nota" }).success, false);
  assert.equal(gameNoteSchema.safeParse({ playerId: "player", content: "  " }).success, false);
  assert.equal(gameNoteSchema.safeParse({ playerId: "player", content: "x".repeat(4001) }).success, false);
  assert.equal(gameNoteSchema.safeParse({ playerId: "player", content: "Nota", playerName: "Otro" }).success, false);
});
