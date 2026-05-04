import * as BABYLON from "@babylonjs/core/Legacy/legacy";
import { JATAKA_BY_ID, JATAKA_CATALOG } from "./jatakaCatalog";
import {
  ARM_STYLES,
  BAND_STYLES,
  BASE_STYLES,
  BODY_STYLES,
  CAP_STYLES,
  CHILD_LANTERN_STYLES,
  CROWN_STYLES,
  MATERIAL_PRESETS,
  SLOT_PATTERNS,
  TIER_SLOT_IDS,
  type ArmStyle,
  type BandStyle,
  type BaseStyle,
  type BodyStyle,
  type CapStyle,
  type ChildLanternStyle,
  type CrownStyle,
  type JatakaStory,
  type LoosePieceState,
  type MaterialPreset,
  type SlotPattern,
  type TierBuilderState,
  type TierPieceState,
  type TierPieceVariant,
  type TierSlotFamily,
  type TierSlotId
} from "./types";

export interface SlotOption {
  id: TierPieceVariant;
  label: string;
  description: string;
}

export interface SelectedSlotView {
  slotId: TierSlotId;
  label: string;
  family: TierSlotFamily;
  description: string;
  availableOptions: SlotOption[];
  isLocked: boolean;
  piece: TierPieceState | null;
}

export interface BuilderViewState {
  state: TierBuilderState;
  activeStory: JatakaStory;
  selectedSlot: SelectedSlotView | null;
  canUndo: boolean;
  canRedo: boolean;
  themePalette: string[];
}

interface BuilderAppOptions {
  initialState?: TierBuilderState;
  onViewStateChanged?: (view: BuilderViewState) => void;
}

interface HistoryEntry {
  state: TierBuilderState;
  selectedSlotId: TierSlotId | null;
}

interface SlotDefinition {
  id: TierSlotId;
  family: TierSlotFamily;
  label: string;
  description: string;
  position: BABYLON.Vector3;
  markerKind: "ring" | "orb";
  markerDiameter: number;
  pickDiameter: number;
  options: SlotOption[];
}

interface SlotMarkerRuntime {
  def: SlotDefinition;
  marker: BABYLON.Mesh;
  pickMesh: BABYLON.Mesh;
  material: BABYLON.StandardMaterial;
}

interface SlotPickMetadata {
  slotId: TierSlotId;
  kind: "marker" | "piece";
}

interface SlotPieceRuntime {
  state: TierPieceState;
  root: BABYLON.TransformNode;
  spinTarget: BABYLON.TransformNode;
  meshes: BABYLON.Mesh[];
  highlightMeshes: BABYLON.Mesh[];
  animationGroup: BABYLON.AnimationGroup | null;
  light: BABYLON.PointLight | null;
}

const STORAGE_KEY = "vesak-tier-builder-state-v3";
const DEFAULT_STORY_ID = 547;
const SPIN_ANIMATION_FRAMES = 120;
const SLOT_ORDER = [...TIER_SLOT_IDS];

const CROWN_OPTIONS: SlotOption[] = [
  { id: "pointed-spire", label: "Pointed", description: "A slim ceremonial crown with a clear vertical pull." },
  { id: "pagoda-spire", label: "Pagoda", description: "Stepped temple-like tiers for a formal top silhouette." },
  { id: "flame-spire", label: "Flame", description: "An upward taper that reads like a devotional flame." },
  { id: "lotus-bud", label: "Lotus Bud", description: "A rounded bud that softens the top of the lantern." },
  { id: "star-burst", label: "Star Burst", description: "A festive burst for illuminated competition pieces." }
];

const CAP_OPTIONS: SlotOption[] = [
  { id: "pagoda-roof", label: "Pagoda Roof", description: "Wide eaves that echo classic Vesak roofs." },
  { id: "dome", label: "Dome", description: "A smooth cap for rounder layered lanterns." },
  { id: "flat-disc", label: "Flat Disc", description: "A restrained disc that lets the body carry the detail." },
  { id: "petal-crown", label: "Petal Crown", description: "Short cap ring with petal detailing." },
  { id: "umbrella-canopy", label: "Umbrella", description: "A ceremonial canopy with a gentle umbrella flare." }
];

const BODY_OPTIONS: SlotOption[] = [
  { id: "sphere-panel", label: "Sphere Panel", description: "Rounded paneled volume for the classic lantern body." },
  { id: "barrel-panel", label: "Barrel Panel", description: "A broad cylindrical ring suited to layered builds." },
  { id: "bell-panel", label: "Bell Panel", description: "Narrow at the top and generous at the base." },
  { id: "diamond-panel", label: "Diamond Panel", description: "A sharper body that leans into folded geometry." },
  { id: "lantern-cage", label: "Lattice Cage", description: "Open framing with a lighter, airy structure." }
];

const BAND_OPTIONS: SlotOption[] = [
  { id: "stripe-band", label: "Stripe Band", description: "A clean ring that breaks the body into tiers." },
  { id: "lotus-petal-band", label: "Lotus Band", description: "Petal layering between the main body segments." },
  { id: "fringe-band", label: "Fringe Band", description: "Soft hanging trim around the body seam." },
  { id: "zigzag-band", label: "Zigzag Band", description: "Graphic edge detail inspired by cut paper borders." },
  { id: "cutout-band", label: "Cutout Band", description: "A patterned ring with stronger silhouette detail." }
];

const BASE_OPTIONS: SlotOption[] = [
  { id: "lotus-base", label: "Lotus Base", description: "A lotus pedestal that finishes the lantern cleanly." },
  { id: "platform-tier", label: "Platform Tier", description: "A stepped pedestal for large structural lanterns." },
  { id: "fringe-skirt", label: "Fringe Skirt", description: "Soft hanging strips that add motion at the base." },
  { id: "petal-skirt", label: "Petal Skirt", description: "Layered petals that taper into the hanging section." }
];

const ARM_OPTIONS: SlotOption[] = [
  { id: "curved-scroll", label: "Curved Scroll", description: "A simple sweeping arm for side-hung lanterns." },
  { id: "lotus-arch", label: "Lotus Arch", description: "Raised arch arms suited to decorative competition pieces." },
  { id: "temple-beam", label: "Temple Beam", description: "A stronger horizontal support arm." },
  { id: "double-yoke", label: "Double Yoke", description: "Twin beams for denser hanging arrangements." }
];

const CHILD_OPTIONS: SlotOption[] = [
  { id: "mini-pagoda", label: "Mini Pagoda", description: "A hanging sub-lantern with pagoda tiers." },
  { id: "mini-bell", label: "Mini Bell", description: "A compact bell-shaped child lantern." },
  { id: "mini-lotus", label: "Mini Lotus", description: "A soft lotus-bodied hanging lantern." },
  { id: "mini-diamond", label: "Mini Diamond", description: "A smaller faceted lantern for side chains." },
  { id: "mini-cage", label: "Mini Cage", description: "An open-frame child lantern with a brighter glow." }
];

const SLOT_DEFINITIONS: SlotDefinition[] = [
  {
    id: "crown",
    family: "crown",
    label: "Crown Slot",
    description: "Pick the topmost spire or crown for the lantern silhouette.",
    position: new BABYLON.Vector3(0, 5.3, 0),
    markerKind: "ring",
    markerDiameter: 1.1,
    pickDiameter: 0.95,
    options: CROWN_OPTIONS
  },
  {
    id: "cap",
    family: "cap",
    label: "Top Cap Slot",
    description: "Choose the roof, disc, or dome that sits above the main body.",
    position: new BABYLON.Vector3(0, 4.05, 0),
    markerKind: "ring",
    markerDiameter: 2.1,
    pickDiameter: 1.4,
    options: CAP_OPTIONS
  },
  {
    id: "body-upper",
    family: "body",
    label: "Upper Body Ring",
    description: "Add the upper lantern body layer to shape the vertical stack.",
    position: new BABYLON.Vector3(0, 2.55, 0),
    markerKind: "ring",
    markerDiameter: 3.05,
    pickDiameter: 1.9,
    options: BODY_OPTIONS
  },
  {
    id: "band-upper",
    family: "band",
    label: "Upper Band",
    description: "Insert a decorative band between the upper and main body sections.",
    position: new BABYLON.Vector3(0, 1.25, 0),
    markerKind: "ring",
    markerDiameter: 3.2,
    pickDiameter: 1.75,
    options: BAND_OPTIONS
  },
  {
    id: "body-main",
    family: "body",
    label: "Main Body Ring",
    description: "This is the central lantern body and usually carries the strongest silhouette.",
    position: new BABYLON.Vector3(0, -0.1, 0),
    markerKind: "ring",
    markerDiameter: 3.55,
    pickDiameter: 2.2,
    options: BODY_OPTIONS
  },
  {
    id: "band-lower",
    family: "band",
    label: "Lower Band",
    description: "Use a band to transition from the main body toward the lower ring.",
    position: new BABYLON.Vector3(0, -1.45, 0),
    markerKind: "ring",
    markerDiameter: 3.35,
    pickDiameter: 1.8,
    options: BAND_OPTIONS
  },
  {
    id: "body-lower",
    family: "body",
    label: "Lower Body Ring",
    description: "Add the lower body to widen or taper the lantern before the base.",
    position: new BABYLON.Vector3(0, -2.85, 0),
    markerKind: "ring",
    markerDiameter: 3.1,
    pickDiameter: 1.9,
    options: BODY_OPTIONS
  },
  {
    id: "base",
    family: "base",
    label: "Base Slot",
    description: "Choose the base, skirt, or platform that finishes the lantern body.",
    position: new BABYLON.Vector3(0, -4.55, 0),
    markerKind: "ring",
    markerDiameter: 3.25,
    pickDiameter: 1.8,
    options: BASE_OPTIONS
  },
  {
    id: "left-arm",
    family: "arm",
    label: "Left Arm Slot",
    description: "Attach a side arm if you want to hang child lanterns from the left side.",
    position: new BABYLON.Vector3(-3.2, 0.65, 0),
    markerKind: "orb",
    markerDiameter: 0.52,
    pickDiameter: 0.85,
    options: ARM_OPTIONS
  },
  {
    id: "right-arm",
    family: "arm",
    label: "Right Arm Slot",
    description: "Attach a side arm if you want to hang child lanterns from the right side.",
    position: new BABYLON.Vector3(3.2, 0.65, 0),
    markerKind: "orb",
    markerDiameter: 0.52,
    pickDiameter: 0.85,
    options: ARM_OPTIONS
  },
  {
    id: "bottom-child",
    family: "child",
    label: "Bottom Child Lantern",
    description: "Hang a smaller lantern from the base to create the classic vertical chain.",
    position: new BABYLON.Vector3(0, -6.95, 0),
    markerKind: "ring",
    markerDiameter: 0.9,
    pickDiameter: 0.9,
    options: CHILD_OPTIONS
  },
  {
    id: "left-child",
    family: "child",
    label: "Left Child Lantern",
    description: "This hanging lantern becomes available once a left arm is attached.",
    position: new BABYLON.Vector3(-5.85, -0.85, 0),
    markerKind: "ring",
    markerDiameter: 0.82,
    pickDiameter: 0.82,
    options: CHILD_OPTIONS
  },
  {
    id: "right-child",
    family: "child",
    label: "Right Child Lantern",
    description: "This hanging lantern becomes available once a right arm is attached.",
    position: new BABYLON.Vector3(5.85, -0.85, 0),
    markerKind: "ring",
    markerDiameter: 0.82,
    pickDiameter: 0.82,
    options: CHILD_OPTIONS
  }
];

const SLOT_LOOKUP = new Map(SLOT_DEFINITIONS.map((definition) => [definition.id, definition]));

function cloneState<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function titleize(value: string): string {
  return value.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function hexToColor3(hex: string): BABYLON.Color3 {
  return BABYLON.Color3.FromHexString(hex);
}

function mixHex(source: string, target: string, amount: number): string {
  return BABYLON.Color3.Lerp(hexToColor3(source), hexToColor3(target), amount).toHexString();
}

function storyForId(storyId: number): JatakaStory {
  return JATAKA_BY_ID.get(storyId) ?? JATAKA_CATALOG[0];
}

function lightPresetToHex(story: JatakaStory): string {
  switch (story.lightPreset) {
    case "warm-white":
      return "#fff1d3";
    case "candle":
      return "#ffcd83";
    case "gold-amber":
      return "#ffb85a";
    case "red":
      return "#ff746c";
    case "blue":
      return "#7ba7ff";
    case "green":
      return "#7fe3a5";
    case "purple":
      return "#c397ff";
    case "pink":
      return "#ff9cc6";
    case "rainbow-cycle":
      return "#ffe384";
    case "jataka-themed":
    default:
      return story.palette[0] ?? "#fff1d3";
  }
}

function patternFromPanelVariant(panel: JatakaStory["recommendedPanels"][number] | undefined): SlotPattern {
  switch (panel) {
    case "lotus-motif":
      return "lotus";
    case "dharma-wheel":
      return "dharma-wheel";
    case "geometric-patterns":
    case "jataka-silhouette-panels":
    case "elephant-silhouette":
      return "lattice";
    case "flame-cutout":
      return "stripes";
    default:
      return "none";
  }
}

function getThemePattern(story: JatakaStory): SlotPattern {
  return patternFromPanelVariant(story.recommendedPanels[0]);
}

function getSlotFamily(slotId: TierSlotId): TierSlotFamily {
  const family = SLOT_LOOKUP.get(slotId)?.family;
  if (!family) {
    throw new Error(`Unknown slot: ${slotId}`);
  }
  return family;
}

function defaultSlotForFamily(family: TierSlotFamily): TierSlotId {
  switch (family) {
    case "crown":
      return "crown";
    case "cap":
      return "cap";
    case "body":
      return "body-main";
    case "band":
      return "band-upper";
    case "base":
      return "base";
    case "arm":
      return "left-arm";
    case "child":
      return "bottom-child";
  }
}

function canAssignFamilyToSlot(family: TierSlotFamily, slotId: TierSlotId): boolean {
  return getSlotFamily(slotId) === family;
}

function slotColorIndex(slotId: TierSlotId): number {
  switch (slotId) {
    case "crown":
      return 3;
    case "cap":
      return 0;
    case "body-upper":
      return 1;
    case "band-upper":
      return 2;
    case "body-main":
      return 0;
    case "band-lower":
      return 2;
    case "body-lower":
      return 1;
    case "base":
      return 3;
    case "left-arm":
    case "right-arm":
      return 2;
    case "bottom-child":
    case "left-child":
    case "right-child":
      return 0;
  }
}

function defaultColorForSlot(slotId: TierSlotId, story: JatakaStory): string {
  const palette = story.palette.length > 0 ? story.palette : ["#fff1d3", "#f7be66", "#cb6c46", "#53314f"];
  return palette[slotColorIndex(slotId) % palette.length];
}

function defaultMaterialForSlot(slotId: TierSlotId, story: JatakaStory): MaterialPreset {
  switch (slotId) {
    case "band-upper":
    case "band-lower":
    case "left-arm":
    case "right-arm":
      return story.suggestedMaterial === "metallic-silver-frame" ? "metallic-silver-frame" : "metallic-gold-frame";
    case "bottom-child":
    case "left-child":
    case "right-child":
      return story.suggestedMaterial === "paper-lantern" ? "paper-lantern" : "glowing-translucent-panels";
    default:
      return story.suggestedMaterial;
  }
}

function defaultPatternForSlot(slotId: TierSlotId, story: JatakaStory): SlotPattern {
  const family = SLOT_LOOKUP.get(slotId)?.family;
  const themePattern = getThemePattern(story);

  switch (family) {
    case "body":
      return themePattern;
    case "band":
      return themePattern === "none" ? "stripes" : themePattern;
    case "base":
      return themePattern === "dharma-wheel" ? "lotus" : themePattern;
    case "child":
      return themePattern === "none" ? "lotus" : themePattern;
    default:
      return "none";
  }
}

function createPieceState(slotId: TierSlotId, variant: TierPieceVariant, story: JatakaStory): TierPieceState {
  return {
    slotId,
    variant,
    color: defaultColorForSlot(slotId, story),
    pattern: defaultPatternForSlot(slotId, story),
    material: defaultMaterialForSlot(slotId, story),
    glowEnabled: slotId === "body-main" || slotId === "bottom-child" || slotId === "left-child" || slotId === "right-child",
    glowColor: lightPresetToHex(story),
    spinEnabled: slotId === "bottom-child" || slotId === "left-child" || slotId === "right-child",
    spinSpeed: slotId === "body-main" ? 0.35 : slotId.includes("child") ? 1.15 : 0.65
  };
}

function toLoosePiece(piece: TierPieceState): LoosePieceState {
  return {
    id: uid("loose"),
    family: getSlotFamily(piece.slotId),
    variant: piece.variant,
    color: piece.color,
    pattern: piece.pattern,
    material: piece.material,
    glowEnabled: piece.glowEnabled,
    glowColor: piece.glowColor,
    spinEnabled: piece.spinEnabled,
    spinSpeed: piece.spinSpeed
  };
}

function createDefaultState(): TierBuilderState {
  const story = storyForId(DEFAULT_STORY_ID);
  const defaults: Array<[TierSlotId, TierPieceVariant]> = [
    ["crown", "lotus-bud"],
    ["cap", "pagoda-roof"],
    ["body-upper", "diamond-panel"],
    ["band-upper", "lotus-petal-band"],
    ["body-main", "barrel-panel"],
    ["band-lower", "fringe-band"],
    ["body-lower", "bell-panel"],
    ["base", "lotus-base"],
    ["left-arm", "lotus-arch"],
    ["right-arm", "lotus-arch"],
    ["bottom-child", "mini-pagoda"],
    ["left-child", "mini-bell"],
    ["right-child", "mini-bell"]
  ];

  return normalizeState({
    lanternName: "Vesak Lantern",
    storyId: story.id,
    pieces: defaults.map(([slotId, variant]) => createPieceState(slotId, variant, story)),
    loosePieces: []
  });
}

export function loadBuilderStateFromStorage(): TierBuilderState | null {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as TierBuilderState;
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.pieces)) {
      return null;
    }

    return normalizeState({
      lanternName: typeof parsed.lanternName === "string" ? parsed.lanternName : "Vesak Lantern",
      storyId: typeof parsed.storyId === "number" ? parsed.storyId : DEFAULT_STORY_ID,
      pieces: parsed.pieces,
      loosePieces: Array.isArray((parsed as Partial<TierBuilderState>).loosePieces)
        ? ((parsed as Partial<TierBuilderState>).loosePieces as LoosePieceState[])
        : []
    });
  } catch {
    return null;
  }
}

function normalizeState(state: TierBuilderState): TierBuilderState {
  const uniquePieces = new Map<TierSlotId, TierPieceState>();
  const loosePieces: LoosePieceState[] = Array.isArray(state.loosePieces)
    ? state.loosePieces
        .filter((piece) => Boolean(piece?.id) && Boolean(piece?.family))
        .map((piece) => ({
          ...piece,
          spinSpeed: clamp(piece.spinSpeed ?? 0.65, 0.1, 3)
        }))
    : [];

  for (const piece of state.pieces) {
    if (!SLOT_LOOKUP.has(piece.slotId)) {
      continue;
    }

    uniquePieces.set(piece.slotId, {
      ...piece,
      spinSpeed: clamp(piece.spinSpeed ?? 0.65, 0.1, 3)
    });
  }

  if (!uniquePieces.has("left-arm") && uniquePieces.has("left-child")) {
    loosePieces.push(toLoosePiece(uniquePieces.get("left-child") as TierPieceState));
    uniquePieces.delete("left-child");
  }
  if (!uniquePieces.has("right-arm") && uniquePieces.has("right-child")) {
    loosePieces.push(toLoosePiece(uniquePieces.get("right-child") as TierPieceState));
    uniquePieces.delete("right-child");
  }

  return {
    lanternName: state.lanternName,
    storyId: state.storyId,
    pieces: SLOT_ORDER.map((slotId) => uniquePieces.get(slotId)).filter(
      (piece): piece is TierPieceState => Boolean(piece)
    ),
    loosePieces
  };
}

function getPieceFromState(state: TierBuilderState, slotId: TierSlotId): TierPieceState | null {
  return state.pieces.find((piece) => piece.slotId === slotId) ?? null;
}

function getLoosePieceFromState(state: TierBuilderState, pieceId: string): LoosePieceState | null {
  return state.loosePieces.find((piece) => piece.id === pieceId) ?? null;
}

export class LanternBuilderApp {
  public readonly canvas: HTMLCanvasElement;
  public readonly engine: BABYLON.Engine;
  public readonly scene: BABYLON.Scene;
  public readonly camera: BABYLON.ArcRotateCamera;

  private readonly onViewStateChanged?: (view: BuilderViewState) => void;
  private readonly lanternRoot: BABYLON.TransformNode;
  private readonly glowLayer: BABYLON.GlowLayer;
  private readonly highlightLayer: BABYLON.HighlightLayer;
  private readonly slotMarkers = new Map<TierSlotId, SlotMarkerRuntime>();
  private readonly pieceRuntimes = new Map<TierSlotId, SlotPieceRuntime>();
  private readonly patternTextureCache = new Map<string, BABYLON.DynamicTexture>();
  private readonly resizeHandler = () => this.engine.resize();
  private readonly highlightedMeshes = new Set<BABYLON.Mesh>();

  private state: TierBuilderState;
  private selectedSlotId: TierSlotId | null = "body-main";
  private hoveredSlotId: TierSlotId | null = null;
  private historyPast: HistoryEntry[] = [];
  private historyFuture: HistoryEntry[] = [];

  constructor(canvas: HTMLCanvasElement, options: BuilderAppOptions = {}) {
    this.canvas = canvas;
    this.onViewStateChanged = options.onViewStateChanged;
    this.state = normalizeState(cloneState(options.initialState ?? loadBuilderStateFromStorage() ?? createDefaultState()));

    this.engine = new BABYLON.Engine(canvas, true, {
      preserveDrawingBuffer: true,
      stencil: true
    });

    this.scene = new BABYLON.Scene(this.engine);
    this.scene.clearColor = new BABYLON.Color4(0, 0, 0, 0);

    this.camera = new BABYLON.ArcRotateCamera(
      "builder-camera",
      -Math.PI / 2,
      Math.PI / 2.55,
      18,
      new BABYLON.Vector3(0, -0.5, 0),
      this.scene
    );
    this.camera.lowerRadiusLimit = 8;
    this.camera.upperRadiusLimit = 28;
    this.camera.lowerBetaLimit = 0.45;
    this.camera.upperBetaLimit = Math.PI / 2.1;
    this.camera.wheelDeltaPercentage = 0.01;
    this.camera.panningSensibility = 0;
    this.camera.useNaturalPinchZoom = true;
    this.camera.attachControl(canvas, true);

    const hemi = new BABYLON.HemisphericLight("hemi", new BABYLON.Vector3(0, 1, 0), this.scene);
    hemi.intensity = 0.92;
    hemi.groundColor = new BABYLON.Color3(0.14, 0.12, 0.16);

    const fill = new BABYLON.PointLight("fill", new BABYLON.Vector3(0, 3.8, 5.6), this.scene);
    fill.intensity = 1.15;
    fill.diffuse = new BABYLON.Color3(1, 0.96, 0.88);

    const rim = new BABYLON.PointLight("rim", new BABYLON.Vector3(-4.8, 1.8, -5.8), this.scene);
    rim.intensity = 0.6;
    rim.diffuse = new BABYLON.Color3(0.76, 0.85, 1);

    this.glowLayer = new BABYLON.GlowLayer("builder-glow", this.scene, {
      blurKernelSize: 42
    });
    this.glowLayer.intensity = 0.42;

    this.highlightLayer = new BABYLON.HighlightLayer("builder-highlight", this.scene, {
      blurHorizontalSize: 0.8,
      blurVerticalSize: 0.8
    });

    this.lanternRoot = new BABYLON.TransformNode("lantern-root", this.scene);

    this.createSlotMarkers();
    this.rebuildLantern();

    this.scene.onPointerObservable.add((pointerInfo) => {
      if (pointerInfo.type === BABYLON.PointerEventTypes.POINTERMOVE) {
        this.handlePointerMove();
      }
      if (pointerInfo.type === BABYLON.PointerEventTypes.POINTERPICK) {
        this.handlePointerPick(pointerInfo.pickInfo ?? null);
      }
    });

    this.engine.runRenderLoop(() => {
      this.updateMarkerPulse(performance.now());
      this.scene.render();
    });

    window.addEventListener("resize", this.resizeHandler);
    this.emitViewState();
  }

  public dispose(): void {
    window.removeEventListener("resize", this.resizeHandler);
    this.resetHighlights();
    this.disposePieceRuntimes();
    for (const runtime of this.slotMarkers.values()) {
      runtime.marker.dispose();
      runtime.pickMesh.dispose();
      runtime.material.dispose();
    }
    for (const texture of this.patternTextureCache.values()) {
      texture.dispose();
    }
    this.highlightLayer.dispose();
    this.glowLayer.dispose();
    this.scene.dispose();
    this.engine.dispose();
  }

  public getViewState(): BuilderViewState {
    const activeStory = storyForId(this.state.storyId);
    const selectedSlot =
      this.selectedSlotId && SLOT_LOOKUP.has(this.selectedSlotId)
        ? this.getSelectedSlotView(this.selectedSlotId, activeStory)
        : null;

    return {
      state: cloneState(this.state),
      activeStory,
      selectedSlot,
      canUndo: this.historyPast.length > 0,
      canRedo: this.historyFuture.length > 0,
      themePalette: [...activeStory.palette]
    };
  }

  public setLanternName(name: string): void {
    this.state = {
      ...this.state,
      lanternName: name.trimStart().slice(0, 60) || "Vesak Lantern"
    };
    this.persistState();
    this.emitViewState();
  }

  public setStory(storyId: number): void {
    if (!JATAKA_BY_ID.has(storyId) || storyId === this.state.storyId) {
      return;
    }

    this.pushHistory();
    const story = storyForId(storyId);

    this.state = normalizeState({
      ...this.state,
      storyId,
      pieces: this.state.pieces.map((piece) => ({
        ...piece,
        color: defaultColorForSlot(piece.slotId, story),
        glowColor: lightPresetToHex(story),
        material: defaultMaterialForSlot(piece.slotId, story),
        pattern: defaultPatternForSlot(piece.slotId, story)
      })),
      loosePieces: this.state.loosePieces.map((piece) => {
        const slotId = defaultSlotForFamily(piece.family);
        return {
          ...piece,
          color: defaultColorForSlot(slotId, story),
          glowColor: lightPresetToHex(story),
          material: defaultMaterialForSlot(slotId, story),
          pattern: defaultPatternForSlot(slotId, story)
        };
      })
    });

    this.rebuildLantern();
  }

  public selectSlot(slotId: TierSlotId | null): void {
    if (slotId && this.isSlotLocked(slotId)) {
      return;
    }

    this.selectedSlotId = slotId;
    this.refreshHighlights();
    this.emitViewState();
  }

  public applyVariantToSelectedSlot(variant: TierPieceVariant): void {
    if (!this.selectedSlotId || this.isSlotLocked(this.selectedSlotId)) {
      return;
    }

    this.pushHistory();
    const story = storyForId(this.state.storyId);
    const nextPiece = createPieceState(this.selectedSlotId, variant, story);
    const nextPieces = this.state.pieces.filter((piece) => piece.slotId !== this.selectedSlotId);
    nextPieces.push(nextPiece);

    this.state = normalizeState({
      ...this.state,
      pieces: nextPieces
    });

    this.rebuildLantern();
  }

  public updateSelectedPiece(patch: Partial<Pick<TierPieceState, "color" | "pattern" | "material" | "glowEnabled" | "glowColor" | "spinEnabled" | "spinSpeed">>): void {
    if (!this.selectedSlotId) {
      return;
    }

    const existing = getPieceFromState(this.state, this.selectedSlotId);
    if (!existing) {
      return;
    }

    this.pushHistory();
    this.state = normalizeState({
      ...this.state,
      pieces: this.state.pieces.map((piece) =>
        piece.slotId === this.selectedSlotId
          ? {
              ...piece,
              ...patch,
              spinSpeed: clamp(patch.spinSpeed ?? piece.spinSpeed, 0.1, 3)
            }
          : piece
      )
    });

    this.rebuildLantern();
  }

  public clearSelectedSlotPiece(): void {
    if (!this.selectedSlotId) {
      return;
    }

    if (!getPieceFromState(this.state, this.selectedSlotId)) {
      return;
    }

    this.pushHistory();
    this.state = normalizeState({
      ...this.state,
      pieces: this.state.pieces.filter((piece) => piece.slotId !== this.selectedSlotId)
    });

    if (this.isSlotLocked(this.selectedSlotId)) {
      this.selectedSlotId = null;
    }

    this.rebuildLantern();
  }

  public movePiece(sourceSlotId: TierSlotId, targetSlotId: TierSlotId): void {
    if (sourceSlotId === targetSlotId || this.isSlotLocked(sourceSlotId) || this.isSlotLocked(targetSlotId)) {
      return;
    }

    const sourcePiece = getPieceFromState(this.state, sourceSlotId);
    if (!sourcePiece) {
      return;
    }

    if (!canAssignFamilyToSlot(getSlotFamily(sourceSlotId), targetSlotId)) {
      return;
    }

    this.pushHistory();
    const targetPiece = getPieceFromState(this.state, targetSlotId);
    const nextPieces = this.state.pieces.filter(
      (piece) => piece.slotId !== sourceSlotId && piece.slotId !== targetSlotId
    );

    nextPieces.push({
      ...sourcePiece,
      slotId: targetSlotId
    });

    if (targetPiece) {
      nextPieces.push({
        ...targetPiece,
        slotId: sourceSlotId
      });
    }

    this.state = normalizeState({
      ...this.state,
      pieces: nextPieces
    });
    this.selectedSlotId = targetSlotId;
    this.rebuildLantern();
  }

  public stashPiece(slotId: TierSlotId): void {
    const sourcePiece = getPieceFromState(this.state, slotId);
    if (!sourcePiece) {
      return;
    }

    this.pushHistory();
    this.state = normalizeState({
      ...this.state,
      pieces: this.state.pieces.filter((piece) => piece.slotId !== slotId),
      loosePieces: [...this.state.loosePieces, toLoosePiece(sourcePiece)]
    });
    this.selectedSlotId = this.isSlotLocked(slotId) ? null : slotId;
    this.rebuildLantern();
  }

  public placeLoosePiece(loosePieceId: string, targetSlotId: TierSlotId): void {
    if (this.isSlotLocked(targetSlotId)) {
      return;
    }

    const loosePiece = getLoosePieceFromState(this.state, loosePieceId);
    if (!loosePiece || !canAssignFamilyToSlot(loosePiece.family, targetSlotId)) {
      return;
    }

    this.pushHistory();
    const targetPiece = getPieceFromState(this.state, targetSlotId);
    const nextLoosePieces = this.state.loosePieces.filter((piece) => piece.id !== loosePieceId);

    if (targetPiece) {
      nextLoosePieces.push(toLoosePiece(targetPiece));
    }

    this.state = normalizeState({
      ...this.state,
      pieces: [
        ...this.state.pieces.filter((piece) => piece.slotId !== targetSlotId),
        {
          slotId: targetSlotId,
          variant: loosePiece.variant,
          color: loosePiece.color,
          pattern: loosePiece.pattern,
          material: loosePiece.material,
          glowEnabled: loosePiece.glowEnabled,
          glowColor: loosePiece.glowColor,
          spinEnabled: loosePiece.spinEnabled,
          spinSpeed: clamp(loosePiece.spinSpeed, 0.1, 3)
        }
      ],
      loosePieces: nextLoosePieces
    });
    this.selectedSlotId = targetSlotId;
    this.rebuildLantern();
  }

  public undo(): void {
    const previous = this.historyPast.pop();
    if (!previous) {
      return;
    }

    this.historyFuture.push({
      state: cloneState(this.state),
      selectedSlotId: this.selectedSlotId
    });

    this.state = normalizeState(cloneState(previous.state));
    this.selectedSlotId = previous.selectedSlotId;
    if (this.selectedSlotId && this.isSlotLocked(this.selectedSlotId)) {
      this.selectedSlotId = null;
    }
    this.rebuildLantern(false);
  }

  public redo(): void {
    const next = this.historyFuture.pop();
    if (!next) {
      return;
    }

    this.historyPast.push({
      state: cloneState(this.state),
      selectedSlotId: this.selectedSlotId
    });

    this.state = normalizeState(cloneState(next.state));
    this.selectedSlotId = next.selectedSlotId;
    if (this.selectedSlotId && this.isSlotLocked(this.selectedSlotId)) {
      this.selectedSlotId = null;
    }
    this.rebuildLantern(false);
  }

  private pushHistory(): void {
    this.historyPast.push({
      state: cloneState(this.state),
      selectedSlotId: this.selectedSlotId
    });
    this.historyFuture = [];
  }

  private emitViewState(): void {
    this.onViewStateChanged?.(this.getViewState());
  }

  private persistState(): void {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
  }

  private getSelectedSlotView(slotId: TierSlotId, story: JatakaStory): SelectedSlotView {
    const def = SLOT_LOOKUP.get(slotId);
    if (!def) {
      throw new Error(`Unknown slot: ${slotId}`);
    }

    return {
      slotId,
      label: def.label,
      family: def.family,
      description: def.description,
      availableOptions: def.options,
      isLocked: this.isSlotLocked(slotId),
      piece: getPieceFromState(this.state, slotId)
        ? cloneState(getPieceFromState(this.state, slotId) as TierPieceState)
        : null
    };
  }

  private handlePointerMove(): void {
    const slotId = this.pickSlotId();
    if (slotId === this.hoveredSlotId) {
      return;
    }

    this.hoveredSlotId = slotId;
    this.refreshHighlights();
  }

  private handlePointerPick(pickInfo: BABYLON.Nullable<BABYLON.PickingInfo>): void {
    const slotId = this.extractSlotId(pickInfo?.pickedMesh ?? null);
    this.selectSlot(slotId);
  }

  private pickSlotId(): TierSlotId | null {
    const pick = this.scene.pick(this.scene.pointerX, this.scene.pointerY, (mesh) => Boolean(this.extractSlotId(mesh)));
    return this.extractSlotId(pick?.pickedMesh ?? null);
  }

  private extractSlotId(mesh: BABYLON.Nullable<BABYLON.AbstractMesh>): TierSlotId | null {
    const metadata = mesh?.metadata as SlotPickMetadata | undefined;
    return metadata?.slotId ?? null;
  }

  private rebuildLantern(shouldPersist = true): void {
    this.disposePieceRuntimes();

    for (const piece of this.state.pieces) {
      this.pieceRuntimes.set(piece.slotId, this.createPieceRuntime(piece));
    }

    this.updateMarkerAvailability();
    this.refreshHighlights();

    if (shouldPersist) {
      this.persistState();
    }

    this.emitViewState();
  }

  private createSlotMarkers(): void {
    for (const def of SLOT_DEFINITIONS) {
      const marker =
        def.markerKind === "ring"
          ? BABYLON.MeshBuilder.CreateTorus(
              `${def.id}-marker`,
              { diameter: def.markerDiameter, thickness: 0.06, tessellation: 24 },
              this.scene
            )
          : BABYLON.MeshBuilder.CreateSphere(
              `${def.id}-marker`,
              { diameter: def.markerDiameter, segments: 12 },
              this.scene
            );

      marker.parent = this.lanternRoot;
      marker.position.copyFrom(def.position);
      marker.isPickable = true;
      marker.metadata = { slotId: def.id, kind: "marker" } satisfies SlotPickMetadata;

      const markerMaterial = new BABYLON.StandardMaterial(`${def.id}-marker-mat`, this.scene);
      markerMaterial.diffuseColor = new BABYLON.Color3(0.98, 0.76, 0.28);
      markerMaterial.emissiveColor = new BABYLON.Color3(0.36, 0.22, 0.08);
      markerMaterial.alpha = 0.48;
      markerMaterial.backFaceCulling = false;
      marker.material = markerMaterial;

      const pickMesh = BABYLON.MeshBuilder.CreateSphere(
        `${def.id}-picker`,
        { diameter: def.pickDiameter, segments: 8 },
        this.scene
      );
      pickMesh.parent = this.lanternRoot;
      pickMesh.position.copyFrom(def.position);
      pickMesh.isPickable = true;
      pickMesh.visibility = 0;
      pickMesh.metadata = { slotId: def.id, kind: "marker" } satisfies SlotPickMetadata;

      this.slotMarkers.set(def.id, {
        def,
        marker,
        pickMesh,
        material: markerMaterial
      });
    }
  }

  private updateMarkerAvailability(): void {
    for (const [slotId, runtime] of this.slotMarkers) {
      const hasPiece = this.pieceRuntimes.has(slotId);
      const locked = this.isSlotLocked(slotId);

      runtime.marker.setEnabled(!locked);
      runtime.pickMesh.setEnabled(!locked);

      if (locked) {
        continue;
      }

      runtime.material.alpha = hasPiece ? 0.16 : 0.5;
      runtime.marker.position.copyFrom(runtime.def.position);
      runtime.pickMesh.position.copyFrom(runtime.def.position);
    }
  }

  private updateMarkerPulse(now: number): void {
    const phase = now / 520;

    for (const [slotId, runtime] of this.slotMarkers) {
      if (!runtime.marker.isEnabled()) {
        continue;
      }

      const hasPiece = this.pieceRuntimes.has(slotId);
      const isSelected = this.selectedSlotId === slotId;
      const isHovered = this.hoveredSlotId === slotId;
      const pulse = hasPiece ? 0 : Math.sin(phase + SLOT_ORDER.indexOf(slotId) * 0.45) * 0.05;
      const scale = isSelected ? 1.16 : isHovered ? 1.1 : 1 + pulse;

      runtime.marker.scaling.setAll(scale);
      runtime.material.alpha = hasPiece ? (isSelected ? 0.3 : 0.16) : isSelected ? 0.72 : isHovered ? 0.62 : 0.5;
      runtime.material.emissiveColor = isSelected
        ? new BABYLON.Color3(0.72, 0.44, 0.12)
        : isHovered
          ? new BABYLON.Color3(0.25, 0.5, 0.72)
          : new BABYLON.Color3(0.32, 0.2, 0.08);
    }
  }

  private isSlotLocked(slotId: TierSlotId): boolean {
    if (slotId === "left-child") {
      return !this.state.pieces.some((piece) => piece.slotId === "left-arm");
    }
    if (slotId === "right-child") {
      return !this.state.pieces.some((piece) => piece.slotId === "right-arm");
    }
    return false;
  }

  private refreshHighlights(): void {
    this.resetHighlights();

    if (this.selectedSlotId) {
      this.highlightSlot(this.selectedSlotId, BABYLON.Color3.FromHexString("#ffbf5b"));
    }

    if (this.hoveredSlotId && this.hoveredSlotId !== this.selectedSlotId) {
      this.highlightSlot(this.hoveredSlotId, BABYLON.Color3.FromHexString("#7dcfff"));
    }
  }

  private resetHighlights(): void {
    for (const mesh of this.highlightedMeshes) {
      this.highlightLayer.removeMesh(mesh);
    }
    this.highlightedMeshes.clear();
  }

  private highlightSlot(slotId: TierSlotId, color: BABYLON.Color3): void {
    const runtime = this.pieceRuntimes.get(slotId);
    const marker = this.slotMarkers.get(slotId);
    const meshes = runtime?.highlightMeshes ?? (marker ? [marker.marker] : []);

    for (const mesh of meshes) {
      this.highlightLayer.addMesh(mesh, color);
      this.highlightedMeshes.add(mesh);
    }
  }

  private disposePieceRuntimes(): void {
    this.resetHighlights();

    for (const runtime of this.pieceRuntimes.values()) {
      runtime.animationGroup?.dispose();
      runtime.light?.dispose();
      runtime.root.dispose(false, true);
    }

    this.pieceRuntimes.clear();
  }

  private createPieceRuntime(piece: TierPieceState): SlotPieceRuntime {
    const root = new BABYLON.TransformNode(`${piece.slotId}-root`, this.scene);
    root.parent = this.lanternRoot;
    root.position.copyFrom(SLOT_LOOKUP.get(piece.slotId)?.position ?? BABYLON.Vector3.Zero());

    const spinTarget = new BABYLON.TransformNode(`${piece.slotId}-spin`, this.scene);
    spinTarget.parent = root;

    const panelMaterial = this.createPanelMaterial(piece);
    const frameMaterial = this.createFrameMaterial(piece);
    const meshes: BABYLON.Mesh[] = [];
    const highlightMeshes: BABYLON.Mesh[] = [];
    const register = (mesh: BABYLON.Mesh, options: { panel?: boolean; parent?: BABYLON.Node } = {}): BABYLON.Mesh => {
      mesh.parent = (options.parent as BABYLON.TransformNode | undefined) ?? spinTarget;
      mesh.metadata = { slotId: piece.slotId, kind: "piece" } satisfies SlotPickMetadata;
      mesh.isPickable = true;
      meshes.push(mesh);
      if (options.panel !== false) {
        highlightMeshes.push(mesh);
      }
      return mesh;
    };

    switch (SLOT_LOOKUP.get(piece.slotId)?.family) {
      case "crown":
        this.buildCrown(piece.variant as CrownStyle, panelMaterial, frameMaterial, register);
        break;
      case "cap":
        this.buildCap(piece.variant as CapStyle, panelMaterial, frameMaterial, register);
        break;
      case "body":
        this.buildBody(piece.slotId, piece.variant as BodyStyle, panelMaterial, frameMaterial, register);
        break;
      case "band":
        this.buildBand(piece.variant as BandStyle, panelMaterial, frameMaterial, register);
        break;
      case "base":
        this.buildBase(piece.variant as BaseStyle, panelMaterial, frameMaterial, register);
        break;
      case "arm":
        this.buildArm(piece.slotId, piece.variant as ArmStyle, panelMaterial, frameMaterial, register);
        break;
      case "child":
        this.buildChildLantern(root, spinTarget, piece.variant as ChildLanternStyle, panelMaterial, frameMaterial, register);
        break;
    }

    const light = piece.glowEnabled || piece.material === "glowing-translucent-panels" ? this.attachLight(piece, spinTarget) : null;
    const animationGroup = piece.spinEnabled ? this.createSpinAnimation(piece, spinTarget) : null;

    return {
      state: piece,
      root,
      spinTarget,
      meshes,
      highlightMeshes: highlightMeshes.length > 0 ? highlightMeshes : meshes,
      animationGroup,
      light
    };
  }

  private createPanelMaterial(piece: TierPieceState): BABYLON.StandardMaterial {
    const material = new BABYLON.StandardMaterial(`${piece.slotId}-panel-mat`, this.scene);
    material.backFaceCulling = false;
    material.diffuseTexture = this.getPatternTexture(piece);
    material.diffuseColor = BABYLON.Color3.White();
    material.specularPower = 64;

    switch (piece.material) {
      case "transparent-colored-glass":
        material.alpha = 0.58;
        material.specularColor = new BABYLON.Color3(0.95, 0.95, 0.95);
        material.emissiveColor = hexToColor3(piece.glowColor).scale(piece.glowEnabled ? 0.18 : 0.04);
        break;
      case "metallic-gold-frame":
        material.alpha = 1;
        material.specularColor = new BABYLON.Color3(0.95, 0.82, 0.34);
        material.emissiveColor = hexToColor3(mixHex(piece.color, "#6b4516", 0.35)).scale(0.08);
        break;
      case "metallic-silver-frame":
        material.alpha = 1;
        material.specularColor = new BABYLON.Color3(0.84, 0.88, 0.93);
        material.emissiveColor = hexToColor3(mixHex(piece.color, "#6b7484", 0.42)).scale(0.08);
        break;
      case "fabric-cloth-panels":
        material.alpha = 0.95;
        material.specularColor = new BABYLON.Color3(0.12, 0.12, 0.12);
        material.emissiveColor = hexToColor3(piece.color).scale(piece.glowEnabled ? 0.1 : 0.02);
        break;
      case "wooden-frame-look":
        material.alpha = 1;
        material.specularColor = new BABYLON.Color3(0.14, 0.1, 0.08);
        material.emissiveColor = hexToColor3(mixHex(piece.color, "#70462b", 0.4)).scale(0.06);
        break;
      case "glowing-translucent-panels":
        material.alpha = 0.72;
        material.specularColor = new BABYLON.Color3(0.7, 0.7, 0.75);
        material.emissiveColor = hexToColor3(piece.glowColor).scale(piece.glowEnabled ? 0.42 : 0.24);
        break;
      case "paper-lantern":
      default:
        material.alpha = 0.96;
        material.specularColor = new BABYLON.Color3(0.18, 0.16, 0.12);
        material.emissiveColor = hexToColor3(piece.glowColor).scale(piece.glowEnabled ? 0.14 : 0.035);
        break;
    }

    return material;
  }

  private createFrameMaterial(piece: TierPieceState): BABYLON.StandardMaterial {
    const material = new BABYLON.StandardMaterial(`${piece.slotId}-frame-mat`, this.scene);
    material.backFaceCulling = false;
    material.alpha = 1;
    material.specularPower = 96;

    switch (piece.material) {
      case "metallic-silver-frame":
        material.diffuseColor = new BABYLON.Color3(0.85, 0.89, 0.94);
        material.specularColor = new BABYLON.Color3(0.95, 0.98, 1);
        material.emissiveColor = new BABYLON.Color3(0.1, 0.12, 0.16);
        break;
      case "metallic-gold-frame":
        material.diffuseColor = new BABYLON.Color3(0.86, 0.68, 0.24);
        material.specularColor = new BABYLON.Color3(1, 0.94, 0.7);
        material.emissiveColor = new BABYLON.Color3(0.16, 0.1, 0.03);
        break;
      case "wooden-frame-look":
        material.diffuseColor = new BABYLON.Color3(0.47, 0.3, 0.19);
        material.specularColor = new BABYLON.Color3(0.2, 0.16, 0.14);
        material.emissiveColor = new BABYLON.Color3(0.05, 0.03, 0.02);
        break;
      default:
        material.diffuseColor = hexToColor3(mixHex(piece.color, "#3a2417", 0.72));
        material.specularColor = new BABYLON.Color3(0.44, 0.34, 0.2);
        material.emissiveColor = new BABYLON.Color3(0.07, 0.04, 0.03);
        break;
    }

    return material;
  }

  private getPatternTexture(piece: TierPieceState): BABYLON.DynamicTexture {
    const key = [piece.pattern, piece.color, piece.glowColor, piece.material].join("|");
    const cached = this.patternTextureCache.get(key);
    if (cached) {
      return cached;
    }

    const texture = new BABYLON.DynamicTexture(`${piece.slotId}-pattern`, { width: 512, height: 512 }, this.scene, false);
    const ctx = texture.getContext() as unknown as CanvasRenderingContext2D;
    const base = piece.material === "paper-lantern" ? mixHex(piece.color, "#fff4d1", 0.2) : piece.color;
    const accent = mixHex(piece.glowColor, "#ffffff", 0.18);
    const deepAccent = mixHex(base, "#2b160e", 0.52);

    ctx.clearRect(0, 0, 512, 512);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 512, 512);

    const paperGlow = ctx.createLinearGradient(0, 0, 512, 512);
    paperGlow.addColorStop(0, `${accent}44`);
    paperGlow.addColorStop(1, `${deepAccent}22`);
    ctx.fillStyle = paperGlow;
    ctx.fillRect(0, 0, 512, 512);

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = deepAccent;
    ctx.fillStyle = accent;

    switch (piece.pattern) {
      case "stripes":
        ctx.globalAlpha = 0.42;
        for (let index = 0; index < 512; index += 72) {
          ctx.fillStyle = index % 144 === 0 ? accent : deepAccent;
          ctx.fillRect(index, 0, 26, 512);
        }
        break;
      case "lotus":
        ctx.globalAlpha = 0.55;
        ctx.strokeStyle = deepAccent;
        ctx.lineWidth = 6;
        for (let x = 58; x < 512; x += 132) {
          for (let y = 86; y < 512; y += 160) {
            this.drawLotusMotif(ctx, x, y, 42);
          }
        }
        break;
      case "dharma-wheel":
        ctx.globalAlpha = 0.55;
        ctx.strokeStyle = deepAccent;
        ctx.lineWidth = 6;
        for (let x = 94; x < 512; x += 160) {
          for (let y = 94; y < 512; y += 160) {
            this.drawWheelMotif(ctx, x, y, 36);
          }
        }
        break;
      case "lattice":
        ctx.globalAlpha = 0.46;
        ctx.lineWidth = 6;
        for (let index = -512; index <= 512; index += 60) {
          ctx.beginPath();
          ctx.moveTo(index, 0);
          ctx.lineTo(index + 512, 512);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(index, 512);
          ctx.lineTo(index + 512, 0);
          ctx.stroke();
        }
        ctx.globalAlpha = 0.18;
        for (let index = 0; index <= 512; index += 64) {
          ctx.beginPath();
          ctx.moveTo(index, 0);
          ctx.lineTo(index, 512);
          ctx.stroke();
        }
        break;
      case "none":
      default:
        ctx.globalAlpha = 0.1;
        ctx.lineWidth = 2;
        for (let index = 0; index < 512; index += 22) {
          ctx.beginPath();
          ctx.moveTo(0, index);
          ctx.lineTo(512, index + 10);
          ctx.stroke();
        }
        break;
    }

    ctx.globalAlpha = 0.12;
    ctx.fillStyle = "#ffffff";
    for (let index = 0; index < 150; index += 1) {
      const x = (index * 71) % 512;
      const y = (index * 43) % 512;
      ctx.fillRect(x, y, 2, 2);
    }

    texture.update(false);
    texture.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
    texture.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
    this.patternTextureCache.set(key, texture);
    return texture;
  }

  private drawLotusMotif(ctx: CanvasRenderingContext2D, x: number, y: number, size: number): void {
    const petal = (offsetX: number, offsetY: number, scale: number): void => {
      ctx.beginPath();
      ctx.moveTo(x + offsetX, y + offsetY + size * 0.3 * scale);
      ctx.quadraticCurveTo(
        x + offsetX - size * 0.28 * scale,
        y + offsetY,
        x + offsetX,
        y + offsetY - size * 0.62 * scale
      );
      ctx.quadraticCurveTo(
        x + offsetX + size * 0.28 * scale,
        y + offsetY,
        x + offsetX,
        y + offsetY + size * 0.3 * scale
      );
      ctx.stroke();
    };

    petal(0, 0, 1);
    petal(-size * 0.28, size * 0.08, 0.84);
    petal(size * 0.28, size * 0.08, 0.84);
    petal(-size * 0.5, size * 0.22, 0.62);
    petal(size * 0.5, size * 0.22, 0.62);
  }

  private drawWheelMotif(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number): void {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.28, 0, Math.PI * 2);
    ctx.stroke();

    for (let spoke = 0; spoke < 8; spoke += 1) {
      const angle = (Math.PI * 2 * spoke) / 8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
      ctx.stroke();
    }
  }

  private attachLight(piece: TierPieceState, target: BABYLON.TransformNode): BABYLON.PointLight {
    const light = new BABYLON.PointLight(`${piece.slotId}-light`, BABYLON.Vector3.Zero(), this.scene);
    light.parent = target;
    light.diffuse = hexToColor3(piece.glowColor);
    light.intensity = piece.slotId.includes("child") ? 1.2 : 1.65;
    light.range = piece.slotId.includes("child") ? 5.5 : 7.8;
    return light;
  }

  private createSpinAnimation(piece: TierPieceState, target: BABYLON.TransformNode): BABYLON.AnimationGroup {
    const animation = new BABYLON.Animation(
      `${piece.slotId}-spin`,
      "rotation.y",
      30,
      BABYLON.Animation.ANIMATIONTYPE_FLOAT,
      BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE
    );

    animation.setKeys([
      { frame: 0, value: target.rotation.y },
      { frame: SPIN_ANIMATION_FRAMES, value: target.rotation.y + Math.PI * 2 }
    ]);

    const group = new BABYLON.AnimationGroup(`${piece.slotId}-spin-group`, this.scene);
    group.addTargetedAnimation(animation, target);
    group.normalize(0, SPIN_ANIMATION_FRAMES);
    group.play(true);
    group.speedRatio = piece.spinSpeed;
    return group;
  }

  private bodyScaleForSlot(slotId: TierSlotId): number {
    switch (slotId) {
      case "body-upper":
        return 0.84;
      case "body-lower":
        return 0.92;
      case "body-main":
      default:
        return 1.04;
    }
  }

  private buildCrown(
    variant: CrownStyle,
    panelMaterial: BABYLON.StandardMaterial,
    frameMaterial: BABYLON.StandardMaterial,
    register: (mesh: BABYLON.Mesh, options?: { panel?: boolean; parent?: BABYLON.Node }) => BABYLON.Mesh
  ): void {
    switch (variant) {
      case "pointed-spire": {
        const spire = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "crown-pointed",
            { height: 1.35, diameterTop: 0, diameterBottom: 0.5, tessellation: 8 },
            this.scene
          )
        );
        spire.position.y = 0.35;
        spire.material = panelMaterial;
        this.addRing(register, frameMaterial, 0.95, -0.3, 0.08);
        break;
      }
      case "pagoda-spire": {
        const lower = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "crown-pagoda-lower",
            { height: 0.35, diameterTop: 0.55, diameterBottom: 0.92, tessellation: 8 },
            this.scene
          )
        );
        lower.position.y = -0.05;
        lower.material = panelMaterial;
        const middle = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "crown-pagoda-middle",
            { height: 0.45, diameterTop: 0.2, diameterBottom: 0.6, tessellation: 8 },
            this.scene
          )
        );
        middle.position.y = 0.35;
        middle.material = panelMaterial;
        const top = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "crown-pagoda-top",
            { height: 0.5, diameterTop: 0, diameterBottom: 0.28, tessellation: 8 },
            this.scene
          )
        );
        top.position.y = 0.85;
        top.material = panelMaterial;
        break;
      }
      case "flame-spire": {
        const flame = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "crown-flame",
            { height: 1.45, diameterTop: 0.08, diameterBottom: 0.62, tessellation: 10 },
            this.scene
          )
        );
        flame.position.y = 0.35;
        flame.scaling.z = 0.7;
        flame.material = panelMaterial;
        const halo = register(BABYLON.MeshBuilder.CreateSphere("crown-flame-core", { diameter: 0.26 }, this.scene));
        halo.position.y = 0.98;
        halo.material = frameMaterial;
        break;
      }
      case "lotus-bud": {
        const bud = register(BABYLON.MeshBuilder.CreateSphere("crown-bud", { diameter: 0.92, segments: 10 }, this.scene));
        bud.position.y = 0.25;
        bud.scaling.y = 1.2;
        bud.material = panelMaterial;
        const tip = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "crown-bud-tip",
            { height: 0.5, diameterTop: 0, diameterBottom: 0.18, tessellation: 8 },
            this.scene
          )
        );
        tip.position.y = 0.85;
        tip.material = frameMaterial;
        break;
      }
      case "star-burst": {
        const core = register(BABYLON.MeshBuilder.CreateSphere("crown-star-core", { diameter: 0.32 }, this.scene));
        core.position.y = 0.45;
        core.material = frameMaterial;
        for (let index = 0; index < 8; index += 1) {
          const ray = register(
            BABYLON.MeshBuilder.CreateCylinder(
              `crown-star-ray-${index}`,
              { height: 0.65, diameterTop: 0, diameterBottom: 0.12, tessellation: 6 },
              this.scene
            )
          );
          const angle = (Math.PI * 2 * index) / 8;
          ray.position.set(Math.cos(angle) * 0.42, 0.42, Math.sin(angle) * 0.42);
          ray.rotation.z = Math.PI / 2.5;
          ray.rotation.y = -angle;
          ray.material = panelMaterial;
        }
        break;
      }
    }
  }

  private buildCap(
    variant: CapStyle,
    panelMaterial: BABYLON.StandardMaterial,
    frameMaterial: BABYLON.StandardMaterial,
    register: (mesh: BABYLON.Mesh, options?: { panel?: boolean; parent?: BABYLON.Node }) => BABYLON.Mesh
  ): void {
    switch (variant) {
      case "pagoda-roof": {
        const roof = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "cap-pagoda",
            { height: 1.2, diameterTop: 0.75, diameterBottom: 2.85, tessellation: 8 },
            this.scene
          )
        );
        roof.position.y = 0.15;
        roof.material = panelMaterial;
        this.addRing(register, frameMaterial, 2.95, -0.45, 0.08);
        this.addRing(register, frameMaterial, 1.25, 0.62, 0.06);
        break;
      }
      case "dome": {
        const dome = register(BABYLON.MeshBuilder.CreateSphere("cap-dome", { diameter: 2.4, segments: 12 }, this.scene));
        dome.position.y = 0.08;
        dome.scaling.y = 0.72;
        dome.material = panelMaterial;
        this.addRing(register, frameMaterial, 2.55, -0.52, 0.08);
        break;
      }
      case "flat-disc": {
        const disc = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "cap-disc",
            { height: 0.34, diameterTop: 2.75, diameterBottom: 2.75, tessellation: 16 },
            this.scene
          )
        );
        disc.position.y = -0.08;
        disc.material = panelMaterial;
        const hub = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "cap-disc-hub",
            { height: 0.5, diameterTop: 0.18, diameterBottom: 0.38, tessellation: 10 },
            this.scene
          )
        );
        hub.position.y = 0.35;
        hub.material = frameMaterial;
        break;
      }
      case "petal-crown": {
        const cap = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "cap-petal",
            { height: 0.48, diameterTop: 1.75, diameterBottom: 2.1, tessellation: 12 },
            this.scene
          )
        );
        cap.position.y = 0;
        cap.material = panelMaterial;
        this.addPetalRing(register, panelMaterial, 1.25, -0.15, 12, 0.78, 0.24, -0.18);
        this.addRing(register, frameMaterial, 2.1, -0.28, 0.07);
        break;
      }
      case "umbrella-canopy": {
        const canopy = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "cap-umbrella",
            { height: 1, diameterTop: 0.18, diameterBottom: 3.05, tessellation: 16 },
            this.scene
          )
        );
        canopy.position.y = 0.18;
        canopy.material = panelMaterial;
        const mast = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "cap-umbrella-mast",
            { height: 0.9, diameterTop: 0.08, diameterBottom: 0.08, tessellation: 8 },
            this.scene
          )
        );
        mast.position.y = 0.68;
        mast.material = frameMaterial;
        break;
      }
    }
  }

  private buildBody(
    slotId: TierSlotId,
    variant: BodyStyle,
    panelMaterial: BABYLON.StandardMaterial,
    frameMaterial: BABYLON.StandardMaterial,
    register: (mesh: BABYLON.Mesh, options?: { panel?: boolean; parent?: BABYLON.Node }) => BABYLON.Mesh
  ): void {
    const scale = this.bodyScaleForSlot(slotId);

    switch (variant) {
      case "sphere-panel": {
        const shell = register(
          BABYLON.MeshBuilder.CreateSphere("body-sphere", { diameter: 2.8 * scale, segments: 12 }, this.scene)
        );
        shell.scaling.y = 0.84;
        shell.material = panelMaterial;
        this.addRing(register, frameMaterial, 2.55 * scale, 0, 0.08 * scale);
        this.addRing(register, frameMaterial, 2.38 * scale, 0.95 * scale, 0.07 * scale);
        this.addRing(register, frameMaterial, 2.38 * scale, -0.95 * scale, 0.07 * scale);
        this.addVerticalRibs(register, frameMaterial, 1.32 * scale, 2.35 * scale, 8);
        break;
      }
      case "barrel-panel": {
        const shell = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "body-barrel",
            { height: 2.65 * scale, diameterTop: 2.28 * scale, diameterBottom: 2.45 * scale, tessellation: 8 },
            this.scene
          )
        );
        shell.material = panelMaterial;
        shell.scaling.x = 1.08;
        shell.scaling.z = 1.08;
        this.addRing(register, frameMaterial, 2.72 * scale, 1.12 * scale, 0.08 * scale);
        this.addRing(register, frameMaterial, 2.92 * scale, 0, 0.08 * scale);
        this.addRing(register, frameMaterial, 2.8 * scale, -1.12 * scale, 0.08 * scale);
        this.addVerticalRibs(register, frameMaterial, 1.48 * scale, 2.5 * scale, 8);
        break;
      }
      case "bell-panel": {
        const shell = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "body-bell",
            { height: 2.95 * scale, diameterTop: 1.45 * scale, diameterBottom: 3.12 * scale, tessellation: 8 },
            this.scene
          )
        );
        shell.material = panelMaterial;
        this.addRing(register, frameMaterial, 1.65 * scale, 1.18 * scale, 0.07 * scale);
        this.addRing(register, frameMaterial, 3.28 * scale, -1.28 * scale, 0.08 * scale);
        this.addVerticalRibs(register, frameMaterial, 1.45 * scale, 2.7 * scale, 8, -0.15 * scale);
        break;
      }
      case "diamond-panel": {
        const upper = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "body-diamond-upper",
            { height: 1.4 * scale, diameterTop: 0.2 * scale, diameterBottom: 2.75 * scale, tessellation: 8 },
            this.scene
          )
        );
        upper.position.y = 0.72 * scale;
        upper.material = panelMaterial;
        const lower = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "body-diamond-lower",
            { height: 1.45 * scale, diameterTop: 2.75 * scale, diameterBottom: 0.42 * scale, tessellation: 8 },
            this.scene
          )
        );
        lower.position.y = -0.74 * scale;
        lower.material = panelMaterial;
        this.addRing(register, frameMaterial, 2.9 * scale, 0, 0.08 * scale);
        this.addVerticalRibs(register, frameMaterial, 1.45 * scale, 2.7 * scale, 8);
        break;
      }
      case "lantern-cage": {
        const shell = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "body-cage-shell",
            { height: 2.9 * scale, diameterTop: 2.5 * scale, diameterBottom: 2.7 * scale, tessellation: 8 },
            this.scene
          )
        );
        shell.material = panelMaterial;
        shell.visibility = 0.88;
        this.addRing(register, frameMaterial, 2.9 * scale, 1.18 * scale, 0.08 * scale);
        this.addRing(register, frameMaterial, 2.98 * scale, 0, 0.08 * scale);
        this.addRing(register, frameMaterial, 3.0 * scale, -1.18 * scale, 0.08 * scale);
        this.addVerticalRibs(register, frameMaterial, 1.5 * scale, 2.68 * scale, 12);
        break;
      }
    }
  }

  private buildBand(
    variant: BandStyle,
    panelMaterial: BABYLON.StandardMaterial,
    frameMaterial: BABYLON.StandardMaterial,
    register: (mesh: BABYLON.Mesh, options?: { panel?: boolean; parent?: BABYLON.Node }) => BABYLON.Mesh
  ): void {
    switch (variant) {
      case "stripe-band": {
        const band = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "band-stripe",
            { height: 0.44, diameterTop: 3.02, diameterBottom: 3.14, tessellation: 16 },
            this.scene
          )
        );
        band.material = panelMaterial;
        break;
      }
      case "lotus-petal-band": {
        const band = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "band-lotus",
            { height: 0.3, diameterTop: 3.05, diameterBottom: 3.05, tessellation: 16 },
            this.scene
          )
        );
        band.material = frameMaterial;
        this.addPetalRing(register, panelMaterial, 1.62, -0.06, 16, 0.72, 0.2, -0.14);
        break;
      }
      case "fringe-band": {
        const band = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "band-fringe",
            { height: 0.28, diameterTop: 3.06, diameterBottom: 3.06, tessellation: 16 },
            this.scene
          )
        );
        band.material = frameMaterial;
        this.addFringe(register, panelMaterial, 1.6, -0.12, 18, 0.72);
        break;
      }
      case "zigzag-band": {
        const band = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "band-zigzag",
            { height: 0.28, diameterTop: 3.02, diameterBottom: 3.08, tessellation: 16 },
            this.scene
          )
        );
        band.material = frameMaterial;
        for (let index = 0; index < 16; index += 1) {
          const tooth = register(
            BABYLON.MeshBuilder.CreateCylinder(
              `band-zigzag-tooth-${index}`,
              { height: 0.3, diameterTop: 0, diameterBottom: 0.18, tessellation: 4 },
              this.scene
            )
          );
          const angle = (Math.PI * 2 * index) / 16;
          tooth.position.set(Math.cos(angle) * 1.56, index % 2 === 0 ? 0.22 : -0.22, Math.sin(angle) * 1.56);
          tooth.rotation.z = Math.PI / 2;
          tooth.rotation.y = -angle;
          tooth.material = panelMaterial;
        }
        break;
      }
      case "cutout-band": {
        const band = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "band-cutout",
            { height: 0.52, diameterTop: 3.02, diameterBottom: 3.12, tessellation: 16 },
            this.scene
          )
        );
        band.material = panelMaterial;
        break;
      }
    }
  }

  private buildBase(
    variant: BaseStyle,
    panelMaterial: BABYLON.StandardMaterial,
    frameMaterial: BABYLON.StandardMaterial,
    register: (mesh: BABYLON.Mesh, options?: { panel?: boolean; parent?: BABYLON.Node }) => BABYLON.Mesh
  ): void {
    switch (variant) {
      case "lotus-base": {
        const core = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "base-lotus-core",
            { height: 0.88, diameterTop: 2.45, diameterBottom: 3.15, tessellation: 12 },
            this.scene
          )
        );
        core.position.y = 0.05;
        core.material = panelMaterial;
        this.addPetalRing(register, panelMaterial, 1.72, -0.12, 16, 1.1, 0.28, -0.34);
        this.addRing(register, frameMaterial, 3.2, 0.35, 0.08);
        break;
      }
      case "platform-tier": {
        const upper = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "base-platform-upper",
            { height: 0.42, diameterTop: 2.85, diameterBottom: 3.2, tessellation: 12 },
            this.scene
          )
        );
        upper.position.y = 0.26;
        upper.material = panelMaterial;
        const middle = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "base-platform-middle",
            { height: 0.42, diameterTop: 2.4, diameterBottom: 2.85, tessellation: 12 },
            this.scene
          )
        );
        middle.position.y = -0.16;
        middle.material = panelMaterial;
        const lower = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "base-platform-lower",
            { height: 0.48, diameterTop: 1.9, diameterBottom: 2.35, tessellation: 12 },
            this.scene
          )
        );
        lower.position.y = -0.64;
        lower.material = panelMaterial;
        break;
      }
      case "fringe-skirt": {
        const skirt = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "base-fringe-skirt",
            { height: 1.08, diameterTop: 3.12, diameterBottom: 2.3, tessellation: 12 },
            this.scene
          )
        );
        skirt.position.y = -0.08;
        skirt.material = panelMaterial;
        this.addFringe(register, panelMaterial, 1.25, -0.74, 18, 0.95);
        this.addRing(register, frameMaterial, 3.18, 0.38, 0.08);
        break;
      }
      case "petal-skirt": {
        const crown = register(
          BABYLON.MeshBuilder.CreateCylinder(
            "base-petal-crown",
            { height: 0.62, diameterTop: 2.55, diameterBottom: 3.12, tessellation: 12 },
            this.scene
          )
        );
        crown.position.y = 0.08;
        crown.material = panelMaterial;
        this.addPetalRing(register, panelMaterial, 1.72, -0.18, 16, 1.18, 0.28, -0.42);
        break;
      }
    }
  }

  private buildArm(
    slotId: TierSlotId,
    variant: ArmStyle,
    panelMaterial: BABYLON.StandardMaterial,
    frameMaterial: BABYLON.StandardMaterial,
    register: (mesh: BABYLON.Mesh, options?: { panel?: boolean; parent?: BABYLON.Node }) => BABYLON.Mesh
  ): void {
    const sign = slotId === "left-arm" ? -1 : 1;

    if (variant === "curved-scroll" || variant === "lotus-arch") {
      const points =
        variant === "curved-scroll"
          ? [
              new BABYLON.Vector3(0, 0, 0),
              new BABYLON.Vector3(sign * 0.95, 0.15, 0),
              new BABYLON.Vector3(sign * 1.95, 0.1, 0),
              new BABYLON.Vector3(sign * 2.45, -0.38, 0)
            ]
          : [
              new BABYLON.Vector3(0, 0, 0),
              new BABYLON.Vector3(sign * 0.95, 0.48, 0),
              new BABYLON.Vector3(sign * 1.9, 0.42, 0),
              new BABYLON.Vector3(sign * 2.45, -0.18, 0)
            ];
      const tube = register(BABYLON.MeshBuilder.CreateTube("arm-tube", { path: points, radius: 0.08 }, this.scene));
      tube.material = frameMaterial;
      const hook = register(
        BABYLON.MeshBuilder.CreateTorus("arm-hook", { diameter: 0.36, thickness: 0.05, tessellation: 18 }, this.scene)
      );
      hook.position.set(sign * 2.48, -0.45, 0);
      hook.rotation.x = Math.PI / 2;
      hook.material = panelMaterial;
    } else if (variant === "temple-beam") {
      const beam = register(BABYLON.MeshBuilder.CreateBox("arm-beam", { width: 2.35, height: 0.16, depth: 0.16 }, this.scene));
      beam.position.x = sign * 1.18;
      beam.material = frameMaterial;
      const drop = register(
        BABYLON.MeshBuilder.CreateCylinder(
          "arm-beam-drop",
          { height: 0.72, diameterTop: 0.08, diameterBottom: 0.08, tessellation: 8 },
          this.scene
        )
      );
      drop.position.set(sign * 2.32, -0.45, 0);
      drop.material = frameMaterial;
    } else {
      for (const offset of [-0.11, 0.11]) {
        const beam = register(BABYLON.MeshBuilder.CreateBox("arm-yoke", { width: 2.2, height: 0.11, depth: 0.11 }, this.scene));
        beam.position.set(sign * 1.1, offset, 0);
        beam.material = frameMaterial;
      }
      const collar = register(
        BABYLON.MeshBuilder.CreateCylinder(
          "arm-yoke-collar",
          { height: 0.42, diameterTop: 0.3, diameterBottom: 0.3, tessellation: 10 },
          this.scene
        )
      );
      collar.position.set(sign * 2.22, -0.25, 0);
      collar.material = panelMaterial;
    }
  }

  private buildChildLantern(
    root: BABYLON.TransformNode,
    spinTarget: BABYLON.TransformNode,
    variant: ChildLanternStyle,
    panelMaterial: BABYLON.StandardMaterial,
    frameMaterial: BABYLON.StandardMaterial,
    register: (mesh: BABYLON.Mesh, options?: { panel?: boolean; parent?: BABYLON.Node }) => BABYLON.Mesh
  ): void {
    spinTarget.position.y = -0.82;

    const chain = register(
      BABYLON.MeshBuilder.CreateCylinder(
        "child-chain",
        { height: 1.1, diameterTop: 0.06, diameterBottom: 0.06, tessellation: 6 },
        this.scene
      ),
      { parent: root, panel: false }
    );
    chain.position.y = 0.05;
    chain.material = frameMaterial;

    for (let beadIndex = 0; beadIndex < 3; beadIndex += 1) {
      const bead = register(BABYLON.MeshBuilder.CreateSphere("child-bead", { diameter: 0.12 }, this.scene), {
        parent: root
      });
      bead.position.y = 0.38 - beadIndex * 0.28;
      bead.material = frameMaterial;
    }

    switch (variant) {
      case "mini-pagoda":
        this.buildCap("pagoda-roof", panelMaterial, frameMaterial, (mesh, options) => register(mesh, { ...options, parent: spinTarget }));
        this.buildBody("body-upper", "lantern-cage", panelMaterial, frameMaterial, (mesh, options) => register(mesh, { ...options, parent: spinTarget }));
        this.buildBase("lotus-base", panelMaterial, frameMaterial, (mesh, options) => register(mesh, { ...options, parent: spinTarget }));
        spinTarget.scaling.setAll(0.46);
        break;
      case "mini-bell":
        this.buildCap("dome", panelMaterial, frameMaterial, (mesh, options) => register(mesh, { ...options, parent: spinTarget }));
        this.buildBody("body-upper", "bell-panel", panelMaterial, frameMaterial, (mesh, options) => register(mesh, { ...options, parent: spinTarget }));
        this.buildBase("fringe-skirt", panelMaterial, frameMaterial, (mesh, options) => register(mesh, { ...options, parent: spinTarget }));
        spinTarget.scaling.setAll(0.48);
        break;
      case "mini-lotus":
        this.buildCap("petal-crown", panelMaterial, frameMaterial, (mesh, options) => register(mesh, { ...options, parent: spinTarget }));
        this.buildBody("body-upper", "sphere-panel", panelMaterial, frameMaterial, (mesh, options) => register(mesh, { ...options, parent: spinTarget }));
        this.buildBase("lotus-base", panelMaterial, frameMaterial, (mesh, options) => register(mesh, { ...options, parent: spinTarget }));
        spinTarget.scaling.setAll(0.44);
        break;
      case "mini-diamond":
        this.buildCap("flat-disc", panelMaterial, frameMaterial, (mesh, options) => register(mesh, { ...options, parent: spinTarget }));
        this.buildBody("body-upper", "diamond-panel", panelMaterial, frameMaterial, (mesh, options) => register(mesh, { ...options, parent: spinTarget }));
        this.buildBase("petal-skirt", panelMaterial, frameMaterial, (mesh, options) => register(mesh, { ...options, parent: spinTarget }));
        spinTarget.scaling.setAll(0.44);
        break;
      case "mini-cage":
      default:
        this.buildCap("umbrella-canopy", panelMaterial, frameMaterial, (mesh, options) => register(mesh, { ...options, parent: spinTarget }));
        this.buildBody("body-upper", "lantern-cage", panelMaterial, frameMaterial, (mesh, options) => register(mesh, { ...options, parent: spinTarget }));
        this.buildBase("platform-tier", panelMaterial, frameMaterial, (mesh, options) => register(mesh, { ...options, parent: spinTarget }));
        spinTarget.scaling.setAll(0.42);
        break;
    }
  }

  private addRing(
    register: (mesh: BABYLON.Mesh, options?: { panel?: boolean; parent?: BABYLON.Node }) => BABYLON.Mesh,
    material: BABYLON.StandardMaterial,
    diameter: number,
    y: number,
    thickness: number
  ): void {
    const ring = register(
      BABYLON.MeshBuilder.CreateTorus(`ring-${diameter}-${y}`, { diameter, thickness, tessellation: 24 }, this.scene),
      { panel: false }
    );
    ring.position.y = y;
    ring.material = material;
  }

  private addVerticalRibs(
    register: (mesh: BABYLON.Mesh, options?: { panel?: boolean; parent?: BABYLON.Node }) => BABYLON.Mesh,
    material: BABYLON.StandardMaterial,
    radius: number,
    height: number,
    count: number,
    yOffset = 0
  ): void {
    for (let index = 0; index < count; index += 1) {
      const rib = register(
        BABYLON.MeshBuilder.CreateCylinder(
          `rib-${index}`,
          { height, diameterTop: 0.075, diameterBottom: 0.075, tessellation: 6 },
          this.scene
        ),
        { panel: false }
      );
      const angle = (Math.PI * 2 * index) / count;
      rib.position.set(Math.cos(angle) * radius, yOffset, Math.sin(angle) * radius);
      rib.material = material;
    }
  }

  private addPetalRing(
    register: (mesh: BABYLON.Mesh, options?: { panel?: boolean; parent?: BABYLON.Node }) => BABYLON.Mesh,
    material: BABYLON.StandardMaterial,
    radius: number,
    y: number,
    count: number,
    height: number,
    width: number,
    tilt: number
  ): void {
    for (let index = 0; index < count; index += 1) {
      const petal = register(
        BABYLON.MeshBuilder.CreateCylinder(
          `petal-${index}`,
          { height, diameterTop: 0.02, diameterBottom: width, tessellation: 4 },
          this.scene
        )
      );
      const angle = (Math.PI * 2 * index) / count;
      petal.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      petal.rotation.z = Math.PI / 2 + tilt;
      petal.rotation.y = -angle;
      petal.material = material;
    }
  }

  private addFringe(
    register: (mesh: BABYLON.Mesh, options?: { panel?: boolean; parent?: BABYLON.Node }) => BABYLON.Mesh,
    material: BABYLON.StandardMaterial,
    radius: number,
    y: number,
    count: number,
    length: number
  ): void {
    for (let index = 0; index < count; index += 1) {
      const strip = register(
        BABYLON.MeshBuilder.CreatePlane(`fringe-${index}`, { width: 0.16, height: length }, this.scene)
      );
      const angle = (Math.PI * 2 * index) / count;
      strip.position.set(Math.cos(angle) * radius, y - length / 2, Math.sin(angle) * radius);
      strip.rotation.y = -angle;
      strip.material = material;
    }
  }
}
