import assert from "node:assert/strict";
import { test } from "node:test";
import {
  campaignPhotoVisibilitySchema,
  campaignSchema,
  campaignUpdateSchema,
} from "./validation.ts";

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

test("campaign creation accepts a set of valid image data", () => {
  const photo = { imageData: "data:image/webp;base64,Zm9v" };

  assert.deepEqual(
    campaignSchema.parse({
      name: "Arkham",
      oneShot: false,
      photos: [photo],
    }).photos,
    [photo],
  );
  assert.equal(
    campaignSchema.safeParse({
      name: "Arkham",
      oneShot: false,
      photos: Array.from({ length: 11 }, () => photo),
    }).success,
    false,
  );
  assert.equal(
    campaignSchema.safeParse({
      name: "Arkham",
      oneShot: false,
      photos: [{ imageData: "javascript:alert(1)" }],
    }).success,
    false,
  );
});

test("campaign photo visibility requires an explicit boolean", () => {
  assert.deepEqual(campaignPhotoVisibilitySchema.parse({ revealed: true }), {
    revealed: true,
  });
  assert.equal(
    campaignPhotoVisibilitySchema.safeParse({ revealed: "true" }).success,
    false,
  );
  assert.equal(
    campaignPhotoVisibilitySchema.safeParse({ revealed: false, extra: true }).success,
    false,
  );
});
