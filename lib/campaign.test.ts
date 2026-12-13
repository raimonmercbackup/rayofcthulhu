import assert from "node:assert/strict";
import { test } from "node:test";
import { campaignUpdateSchema } from "./validation.ts";

test("campaign edits accept validated partial updates", () => {
  assert.deepEqual(campaignUpdateSchema.parse({ name: "  Arkham  " }), {
    name: "Arkham",
  });
  assert.deepEqual(campaignUpdateSchema.parse({ oneShot: true }), { oneShot: true });
});

test("campaign edits reject empty or invalid updates", () => {
  assert.equal(campaignUpdateSchema.safeParse({}).success, false);
  assert.equal(campaignUpdateSchema.safeParse({ name: "" }).success, false);
  assert.equal(campaignUpdateSchema.safeParse({ extra: "field" }).success, false);
});
