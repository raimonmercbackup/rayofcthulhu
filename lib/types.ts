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

export interface Character {
  id: string;
  name: string;
  playerName: string;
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
