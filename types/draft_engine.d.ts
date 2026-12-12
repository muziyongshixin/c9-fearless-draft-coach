export type Role = 'TOP' | 'JGL' | 'MID' | 'BOT' | 'SUP';
export type Side = 'blue' | 'red';
export type DraftActionType = 'ban' | 'pick';
export type FearlessMode = 'hard' | 'soft' | 'off';
export type Tier = 'S+' | 'S' | 'A' | 'B';
export type PinchSeverity = 'CRITICAL' | 'HIGH' | 'WATCH' | 'HEALTHY';

export interface DamageProfile {
  ad: number;
  ap: number;
  trueDmg: number;
}

export interface ChampionRatings {
  earlyTempo: number;
  teamfight: number;
  scaling: number;
  objectiveControl: number;
  lanePriority: number;
}

export interface RelationEdge {
  score: number;
  reason: string;
}

export interface Champion {
  id: string;
  name: string;
  title: string;
  primaryRole: Role;
  roles: Role[];
  monogram: string;
  accent: string;
  tier: Tier;
  baseWinRate: number;
  proPresence: number;
  archetypes: string[];
  damageProfile: DamageProfile;
  ratings: ChampionRatings;
  synergies: Record<string, RelationEdge>;
  counters: Record<string, RelationEdge>;
}

export interface DraftPick {
  championId: string;
  role: Role;
}

export interface GameState {
  gameNumber: number;
  winner: Side | null;
  blueBans: string[];
  redBans: string[];
  bluePicks: DraftPick[];
  redPicks: DraftPick[];
  history: Array<{
    stepIndex: number;
    side: Side;
    action: DraftActionType;
    championId: string;
    role?: Role;
  }>;
}

export interface SeriesState {
  seriesName: string;
  blueTeamName: string;
  redTeamName: string;
  fearlessMode: FearlessMode;
  currentGameIndex: number;
  games: GameState[];
}

export interface RadarScores {
  earlyTempo: number;
  teamfight: number;
  scaling: number;
  damageBalance: number;
  objectiveControl: number;
}

export interface RecommendationItem {
  rank: number;
  championId: string;
  championName: string;
  role: Role;
  action: DraftActionType;
  side: Side;
  tier: Tier;
  compositeScore: number;
  winProbDelta: number;
  synergyDelta: number;
  counterDelta: number;
  damageMixDelta: number;
  fearlessPinchValue: number;
  tags: string[];
  rationale: string;
}

export declare const ROLES: Role[];
export declare const CHAMPIONS: Champion[];
export declare const CHAMPION_MAP: Record<string, Champion>;
export declare function createSeriesState(options?: Partial<SeriesState>): SeriesState;
export declare function createPresetSeries(presetId?: 'game3_fearless_pinch' | 'game4_match_point' | 'game1_fresh'): SeriesState;
export declare function applyDraftAction(seriesState: SeriesState, championId: string, options?: { gameIndex?: number; side?: Side; action?: DraftActionType; role?: Role }): SeriesState;
export declare function undoLastAction(seriesState: SeriesState, gameIndex?: number): SeriesState;
export declare function advanceToNextGame(seriesState: SeriesState, winner?: Side): SeriesState;
export declare function evaluateDraft(seriesState: SeriesState, gameIndex?: number): Record<string, unknown>;
export declare function recommendNextActions(seriesState: SeriesState, options?: { gameIndex?: number; side?: Side; action?: DraftActionType; topK?: number }): {
  side: Side | null;
  action: DraftActionType | null;
  isComplete: boolean;
  turnLabel?: string;
  recommendations: RecommendationItem[];
};
export declare function exportScoutingBriefJson(seriesState: SeriesState, gameIndex?: number): Record<string, unknown>;
export declare function exportScoutingBriefMarkdown(seriesState: SeriesState, gameIndex?: number): string;
