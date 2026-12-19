import assert from "node:assert/strict";
import { test } from "node:test";
import { gameActionSchema } from "./validation.ts";

test("returning a game to the lobby is a valid game action", () => {
  assert.deepEqual(gameActionSchema.parse({ action: "returnToLobby" }), { action: "returnToLobby" });
  assert.equal(gameActionSchema.safeParse({ action: "lobby" }).success, false);
});
