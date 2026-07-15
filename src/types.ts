export type EditArchetype = string;

export interface ClipItem {
  index: number;
  title: string;
  aestheticVibe: string;
  suggestedSearchTerms: string;
  durationSeconds: number;
  timelineStartSeconds: number;
  timelineEndSeconds: number;
  resolveEffect: string;
  stockVideoFallbackUrl?: string;
  stockVideoName?: string;
  velocityCurve?: string;
  vfxStacked?: string;
  durationFrames?: number;
}

export interface Soundtrack {
  id: string;
  name: string;
  artist: string;
  url: string;
  bpm: number;
  durationSeconds: number;
  vibe: EditArchetype;
}

export interface RecommendationResponse {
  archetype: EditArchetype;
  musicTrack: string;
  bpm: number;
  styleNotes: string;
  colorGradingResolve: string;
  recreateRhythmDescription: string;
  clips: ClipItem[];
  warning?: string;
}

export interface StockVideo {
  id: string;
  name: string;
  url: string;
  theme: string;
}
