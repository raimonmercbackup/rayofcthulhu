import { sql } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import type { CharacterSheet } from "../lib/character-sheet";

export const campaigns = sqliteTable("campaigns", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  oneShot: integer("one_shot", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const campaignPhotos = sqliteTable(
  "campaign_photos",
  {
    id: text("id").primaryKey(),
    campaignId: text("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    imageData: text("image_data").notNull(),
    revealed: integer("revealed", { mode: "boolean" }).notNull().default(false),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (table) => [index("campaign_photos_campaign_id_idx").on(table.campaignId)],
);

export const investigators = sqliteTable("investigators", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  occupation: text("occupation").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const skillDefinitions = sqliteTable("skill_definitions", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
  baseValue: integer("base_value").notNull(),
  notes: text("notes").notNull().default(""),
  groups: text("groups", { mode: "json" }).$type<string[]>().notNull(),
  requiresSpecialization: integer("requires_specialization", { mode: "boolean" })
    .notNull()
    .default(false),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const occupationDefinitions = sqliteTable("occupation_definitions", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  skillPointsFormula: text("skill_points_formula").notNull(),
  creditRating: text("credit_rating").notNull(),
  skillOptions: text("skill_options", { mode: "json" }).$type<string[]>().notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const chapters = sqliteTable(
  "chapters",
  {
    id: text("id").primaryKey(),
    campaignId: text("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (table) => [index("chapters_campaign_id_idx").on(table.campaignId)],
);

export const characters = sqliteTable("characters", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  playerName: text("player_name").notNull(),
  occupation: text("occupation").notNull().default(""),
  occupationId: text("occupation_id").notNull().default(""),
  photoUrl: text("photo_url"),
  sheet: text("sheet", { mode: "json" }).$type<CharacterSheet>(),
  birthPlace: text("birth_place").notNull().default(""),
  residence: text("residence").notNull().default(""),
  gender: text("gender").notNull().default(""),
  personalDescription: text("personal_description").notNull().default(""),
  traits: text("traits").notNull().default(""),
  ideologyBeliefs: text("ideology_beliefs").notNull().default(""),
  injuriesScars: text("injuries_scars").notNull().default(""),
  significantPeople: text("significant_people").notNull().default(""),
  phobiasManias: text("phobias_manias").notNull().default(""),
  significantPlaces: text("significant_places").notNull().default(""),
  treasuredPossessions: text("treasured_possessions").notNull().default(""),
  arcaneItems: text("arcane_items").notNull().default(""),
  strangeEncounters: text("strange_encounters").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const games = sqliteTable(
  "games",
  {
    id: text("id").primaryKey(),
    campaignId: text("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    chapterId: text("chapter_id").references(() => chapters.id, {
      onDelete: "set null",
    }),
    playedAt: integer("played_at", { mode: "timestamp" }).notNull(),
    startedAt: integer("started_at", { mode: "timestamp" }),
    finishedAt: integer("finished_at", { mode: "timestamp" }),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (table) => [
    index("games_campaign_id_idx").on(table.campaignId),
    index("games_chapter_id_idx").on(table.chapterId),
  ],
);

export const gamePlayers = sqliteTable(
  "game_players",
  {
    id: text("id").primaryKey(),
    gameId: text("game_id")
      .notNull()
      .references(() => games.id, { onDelete: "cascade" }),
    characterId: text("character_id").references(() => characters.id, {
      onDelete: "set null",
    }),
    playerName: text("player_name").notNull(),
    role: text("role", { enum: ["master", "player"] }).notNull(),
    joinedAt: integer("joined_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (table) => [
    index("game_players_game_id_idx").on(table.gameId),
    uniqueIndex("game_players_game_character_idx").on(
      table.gameId,
      table.characterId,
    ),
  ],
);

export const gameNotes = sqliteTable(
  "game_notes",
  {
    id: text("id").primaryKey(),
    gameId: text("game_id")
      .notNull()
      .references(() => games.id, { onDelete: "cascade" }),
    playerId: text("player_id").references(() => gamePlayers.id, { onDelete: "set null" }),
    playerName: text("player_name").notNull(),
    content: text("content").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (table) => [index("game_notes_game_id_idx").on(table.gameId)],
);
