import type { CharacterSheet } from "./character-sheet";

export interface Chapter {
  id: string;
  campaignId: string;
  name: string;
  description: string;
  createdAt: string;
}

export interface Campaign {
  id: string;
  name: string;
  description: string;
  oneShot: boolean;
  createdAt: string;
  chapters: Chapter[];
  games?: Game[];
}

export interface CampaignPhoto {
  id: string;
  campaignId: string;
  imageData: string;
  revealed: boolean;
  createdAt: string;
}

export interface CharacterProfile {
  birthPlace: string;
  residence: string;
  gender: string;
  personalDescription: string;
  traits: string;
  ideologyBeliefs: string;
  injuriesScars: string;
  significantPeople: string;
  phobiasManias: string;
  significantPlaces: string;
  treasuredPossessions: string;
  arcaneItems: string;
  strangeEncounters: string;
}

export interface Character extends CharacterProfile {
  id: string;
  name: string;
  playerName: string;
  occupation: string;
  occupationId: string;
  photoUrl: string | null;
  sheet: CharacterSheet | null;
  createdAt: string;
}

export interface Game {
  id: string;
  campaignId: string;
  chapterId: string | null;
  playedAt: string;
  startedAt: string | null;
  finishedAt: string | null;
  createdAt: string;
}

export interface GamePlayer {
  id: string;
  gameId: string;
  characterId: string | null;
  playerName: string;
  role: "master" | "player";
  joinedAt: string;
  character: Character | null;
}

export interface GameDetails {
  game: Game;
  campaign: Campaign;
  chapter: Chapter | null;
  players: GamePlayer[];
}

export interface GameNote {
  id: string;
  gameId: string;
  playerId: string | null;
  playerName: string;
  content: string;
  createdAt: string;
}
