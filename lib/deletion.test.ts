import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";

function createDatabase() {
  const db = new DatabaseSync(":memory:");
  const migrations = new URL("../drizzle/migrations/", import.meta.url);
  for (const name of readdirSync(migrations).filter((file) => file.endsWith(".sql")).sort()) {
    db.exec(readFileSync(new URL(name, migrations), "utf8"));
  }
  db.exec(`
    PRAGMA foreign_keys = ON;
    INSERT INTO campaigns (id, name) VALUES ('campaign', 'Campaign');
    INSERT INTO chapters (id, campaign_id, name) VALUES ('chapter', 'campaign', 'Chapter');
    INSERT INTO campaign_photos (id, campaign_id, image_data) VALUES ('photo', 'campaign', 'image');
    INSERT INTO characters (id, name, player_name, photo_url) VALUES ('character', 'Character', 'Player', 'portrait');
    INSERT INTO games (id, campaign_id, chapter_id, played_at) VALUES ('game', 'campaign', 'chapter', 1);
    INSERT INTO game_players (id, game_id, character_id, player_name, role)
      VALUES ('player', 'game', 'character', 'Player', 'player');
    INSERT INTO game_notes (id, game_id, player_id, player_name, content)
      VALUES ('note', 'game', 'player', 'Player', 'Note');
  `);
  return db;
}

function count(db: DatabaseSync, table: string) {
  return db.prepare(`SELECT count(*) AS total FROM ${table}`).get()?.total;
}

test("deleting a campaign removes its images and game data but retains characters", () => {
  const db = createDatabase();
  try {
    db.exec("DELETE FROM campaigns WHERE id = 'campaign'");
    for (const table of ["campaigns", "chapters", "campaign_photos", "games", "game_players", "game_notes"]) {
      assert.equal(count(db, table), 0, table);
    }
    assert.equal(count(db, "characters"), 1);
  } finally {
    db.close();
  }
});

test("deleting a game removes its notes and participants but retains characters and campaign images", () => {
  const db = createDatabase();
  try {
    db.exec("DELETE FROM games WHERE id = 'game'");
    for (const table of ["games", "game_players", "game_notes"]) {
      assert.equal(count(db, table), 0, table);
    }
    assert.equal(count(db, "characters"), 1);
    assert.equal(count(db, "campaign_photos"), 1);
  } finally {
    db.close();
  }
});

test("deleting a character removes its portrait while retaining the participant and notes", () => {
  const db = createDatabase();
  try {
    db.exec("DELETE FROM characters WHERE id = 'character'");
    assert.equal(count(db, "characters"), 0);
    assert.equal(db.prepare("SELECT character_id FROM game_players WHERE id = 'player'").get()?.character_id, null);
    assert.equal(count(db, "game_notes"), 1);
  } finally {
    db.close();
  }
});
