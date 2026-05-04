export const PANEL_VARIANTS = [
  "geometric-patterns",
  "jataka-silhouette-panels",
  "lotus-motif",
  "dharma-wheel",
  "elephant-silhouette",
  "flame-cutout"
] as const;

export const MATERIAL_PRESETS = [
  "transparent-colored-glass",
  "paper-lantern",
  "metallic-gold-frame",
  "metallic-silver-frame",
  "fabric-cloth-panels",
  "wooden-frame-look",
  "glowing-translucent-panels"
] as const;

export const LIGHT_COLOR_PRESETS = [
  "warm-white",
  "candle",
  "gold-amber",
  "red",
  "blue",
  "green",
  "purple",
  "pink",
  "rainbow-cycle",
  "jataka-themed"
] as const;

export const PARTICLE_TYPES = [
  "none",
  "sparkle-trail",
  "glitter-dust",
  "firefly-particles",
  "lotus-petal-fall",
  "star-burst-flash",
  "incense-smoke-wisp",
  "light-ribbon-trail",
  "ocean-mist",
  "wisdom-orbs"
] as const;

export type PanelVariant = (typeof PANEL_VARIANTS)[number];
export type MaterialPreset = (typeof MATERIAL_PRESETS)[number];
export type LightColorPreset = (typeof LIGHT_COLOR_PRESETS)[number];
export type ParticleType = (typeof PARTICLE_TYPES)[number];

export interface JatakaStory {
  id: number;
  number: number;
  title: string;
  subtitle: string;
  summary: string;
  palette: string[];
  recommendedPanels: PanelVariant[];
  suggestedMaterial: MaterialPreset;
  lightPreset: LightColorPreset;
  particlePreset: ParticleType;
  tags: string[];
}

export const SLOT_PATTERNS = ["none", "stripes", "lotus", "dharma-wheel", "lattice"] as const;

export const TIER_SLOT_IDS = [
  "crown",
  "cap",
  "body-upper",
  "band-upper",
  "body-main",
  "band-lower",
  "body-lower",
  "base",
  "left-arm",
  "right-arm",
  "bottom-child",
  "left-child",
  "right-child"
] as const;

export const CROWN_STYLES = [
  "pointed-spire",
  "pagoda-spire",
  "flame-spire",
  "lotus-bud",
  "star-burst"
] as const;

export const CAP_STYLES = ["pagoda-roof", "dome", "flat-disc", "petal-crown", "umbrella-canopy"] as const;

export const BODY_STYLES = [
  "sphere-panel",
  "barrel-panel",
  "bell-panel",
  "diamond-panel",
  "lantern-cage"
] as const;

export const BAND_STYLES = [
  "stripe-band",
  "lotus-petal-band",
  "fringe-band",
  "zigzag-band",
  "cutout-band"
] as const;

export const BASE_STYLES = ["lotus-base", "platform-tier", "fringe-skirt", "petal-skirt"] as const;

export const ARM_STYLES = ["curved-scroll", "lotus-arch", "temple-beam", "double-yoke"] as const;

export const CHILD_LANTERN_STYLES = [
  "mini-pagoda",
  "mini-bell",
  "mini-lotus",
  "mini-diamond",
  "mini-cage"
] as const;

export type SlotPattern = (typeof SLOT_PATTERNS)[number];
export type TierSlotId = (typeof TIER_SLOT_IDS)[number];
export type CrownStyle = (typeof CROWN_STYLES)[number];
export type CapStyle = (typeof CAP_STYLES)[number];
export type BodyStyle = (typeof BODY_STYLES)[number];
export type BandStyle = (typeof BAND_STYLES)[number];
export type BaseStyle = (typeof BASE_STYLES)[number];
export type ArmStyle = (typeof ARM_STYLES)[number];
export type ChildLanternStyle = (typeof CHILD_LANTERN_STYLES)[number];

export type TierSlotFamily = "crown" | "cap" | "body" | "band" | "base" | "arm" | "child";

export type TierPieceVariant =
  | CrownStyle
  | CapStyle
  | BodyStyle
  | BandStyle
  | BaseStyle
  | ArmStyle
  | ChildLanternStyle;

export interface TierPieceAppearanceState {
  variant: TierPieceVariant;
  color: string;
  pattern: SlotPattern;
  material: MaterialPreset;
  glowEnabled: boolean;
  glowColor: string;
  spinEnabled: boolean;
  spinSpeed: number;
}

export interface TierPieceState extends TierPieceAppearanceState {
  slotId: TierSlotId;
}

export interface LoosePieceState extends TierPieceAppearanceState {
  id: string;
  family: TierSlotFamily;
}

export interface TierBuilderState {
  lanternName: string;
  storyId: number;
  pieces: TierPieceState[];
  loosePieces: LoosePieceState[];
}
