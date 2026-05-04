import {
  type JatakaStory,
  type LightColorPreset,
  type MaterialPreset,
  type PanelVariant,
  type ParticleType
} from "./types";

interface StorySeed {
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

const paletteBank = [
  ["#f8f1d3", "#f4b95f", "#b14d23", "#6e2f2f"],
  ["#ffe4b5", "#ff8f5c", "#d14a74", "#6b2d5c"],
  ["#eef6ff", "#7db8ff", "#3557b5", "#1a234a"],
  ["#f1ffe2", "#8fd694", "#3e885b", "#1a4331"],
  ["#fef3ff", "#d4a5ff", "#9a60c1", "#4a2b5e"],
  ["#fff5d6", "#ffcf66", "#ff7a59", "#6f3b73"],
  ["#f3f9ff", "#85d7ff", "#4d88ff", "#243b73"],
  ["#f7efe5", "#d2b48c", "#7f5539", "#3d2c21"]
] as const;

const themePool = [
  {
    title: "Forest Resolve",
    moral: "steadfast wisdom in the wilderness",
    setting: "a moonlit forest monastery",
    motif: "lotus-motif" as const,
    particle: "incense-smoke-wisp" as const
  },
  {
    title: "River Crossing",
    moral: "courage carried through uncertainty",
    setting: "a storm-lit river crossing",
    motif: "flame-cutout" as const,
    particle: "ocean-mist" as const
  },
  {
    title: "Golden Deer",
    moral: "compassion offered without fear",
    setting: "a clearing of silver grass",
    motif: "elephant-silhouette" as const,
    particle: "glitter-dust" as const
  },
  {
    title: "Wheel of Insight",
    moral: "clarity that turns conflict into understanding",
    setting: "a temple courtyard under bright stars",
    motif: "dharma-wheel" as const,
    particle: "wisdom-orbs" as const
  },
  {
    title: "Blossom of Patience",
    moral: "gentleness that outlasts hardship",
    setting: "a lotus pond at the edge of dawn",
    motif: "lotus-motif" as const,
    particle: "lotus-petal-fall" as const
  },
  {
    title: "Caravan of Prudence",
    moral: "careful judgment when easy promises mislead",
    setting: "a desert road lit by ember lanterns",
    motif: "geometric-patterns" as const,
    particle: "sparkle-trail" as const
  }
] as const;

const curatedStories: Record<number, StorySeed> = {
  1: {
    title: "Apannaka Jataka",
    subtitle: "Prudence on the dangerous road",
    summary:
      "A wise caravan leader refuses a comforting lie and saves his people by keeping discipline, water, and judgment close at hand.",
    palette: ["#fff3cf", "#f0b35f", "#e1734f", "#462255"],
    recommendedPanels: ["geometric-patterns", "flame-cutout"],
    suggestedMaterial: "paper-lantern",
    lightPreset: "gold-amber",
    particlePreset: "sparkle-trail",
    tags: ["prudence", "caravan", "discernment"]
  },
  2: {
    title: "Vannupatha Jataka",
    subtitle: "Hope beneath the desert floor",
    summary:
      "A caravan survives because one leader keeps faith long enough to uncover hidden water when every other voice has given up.",
    palette: ["#fef2d8", "#efc26b", "#b76d3f", "#5a3d2b"],
    recommendedPanels: ["geometric-patterns", "dharma-wheel"],
    suggestedMaterial: "paper-lantern",
    lightPreset: "candle",
    particlePreset: "glitter-dust",
    tags: ["perseverance", "resourcefulness", "desert"]
  },
  3: {
    title: "Serivanija Jataka",
    subtitle: "The golden bowl and honest trade",
    summary:
      "A trader who sees true value and acts fairly stands in bright contrast to greed that destroys itself in pursuit of quick profit.",
    palette: ["#f8f0e2", "#e5b95f", "#8d6a3e", "#2f2a31"],
    recommendedPanels: ["elephant-silhouette", "geometric-patterns"],
    suggestedMaterial: "metallic-gold-frame",
    lightPreset: "warm-white",
    particlePreset: "star-burst-flash",
    tags: ["fairness", "trade", "honesty"]
  },
  9: {
    title: "Makhadeva Jataka",
    subtitle: "Renunciation after long rule",
    summary:
      "A king glimpses impermanence in a single grey hair and turns from worldly splendor toward the discipline of awakening.",
    palette: ["#edf4ff", "#b7c9ff", "#7082df", "#363f7f"],
    recommendedPanels: ["dharma-wheel", "lotus-motif"],
    suggestedMaterial: "glowing-translucent-panels",
    lightPreset: "blue",
    particlePreset: "incense-smoke-wisp",
    tags: ["renunciation", "impermanence", "kingship"]
  },
  11: {
    title: "Lakkhana Jataka",
    subtitle: "Old deer, careful guidance",
    summary:
      "An aging deer teaches that wisdom is proven not by boldness but by protecting others through the dangerous season.",
    palette: ["#f3f6da", "#b6d57d", "#6c9b52", "#345533"],
    recommendedPanels: ["elephant-silhouette", "lotus-motif"],
    suggestedMaterial: "wooden-frame-look",
    lightPreset: "green",
    particlePreset: "firefly-particles",
    tags: ["guidance", "animals", "leadership"]
  },
  12: {
    title: "Nigrodhamiga Jataka",
    subtitle: "Mercy in the royal deer park",
    summary:
      "A deer-king offers himself to spare another and transforms a ruler through compassion that cannot be ignored.",
    palette: ["#f9f4d0", "#d9b76f", "#8d6848", "#263328"],
    recommendedPanels: ["lotus-motif", "elephant-silhouette"],
    suggestedMaterial: "wooden-frame-look",
    lightPreset: "warm-white",
    particlePreset: "firefly-particles",
    tags: ["sacrifice", "mercy", "animals"]
  },
  55: {
    title: "Pancavudha Jataka",
    subtitle: "Courage armed with inner strength",
    summary:
      "A prince learns that the surest weapon is not the blade in hand but the fearless resolve shaped by virtue and discipline.",
    palette: ["#fff0dc", "#ffb36f", "#c25f5a", "#552a45"],
    recommendedPanels: ["flame-cutout", "geometric-patterns"],
    suggestedMaterial: "metallic-gold-frame",
    lightPreset: "red",
    particlePreset: "star-burst-flash",
    tags: ["courage", "discipline", "heroic"]
  },
  136: {
    title: "Suvannahamsa Jataka",
    subtitle: "The golden goose and harmful grasping",
    summary:
      "A family loses lasting blessing the moment they try to seize all of it at once, turning abundance into emptiness through greed.",
    palette: ["#fff3db", "#ffd166", "#d68c45", "#643c28"],
    recommendedPanels: ["geometric-patterns", "lotus-motif"],
    suggestedMaterial: "metallic-gold-frame",
    lightPreset: "gold-amber",
    particlePreset: "glitter-dust",
    tags: ["greed", "family", "impermanence"]
  },
  316: {
    title: "Sasa Jataka",
    subtitle: "The hare in the moon",
    summary:
      "A selfless hare offers his own body as food, and his gift is remembered forever in the shining disc of the moon.",
    palette: ["#eef5ff", "#d8e5ff", "#9db7ff", "#505ca8"],
    recommendedPanels: ["flame-cutout", "lotus-motif"],
    suggestedMaterial: "glowing-translucent-panels",
    lightPreset: "warm-white",
    particlePreset: "light-ribbon-trail",
    tags: ["self-sacrifice", "moon", "generosity"]
  },
  356: {
    title: "Karandiya Jataka",
    subtitle: "Instruction offered at the right time",
    summary:
      "Advice becomes useful only when the listener is ready, and wisdom learns when to act, wait, and let experience teach.",
    palette: ["#f6efff", "#c8b0ff", "#8868c5", "#3c2c63"],
    recommendedPanels: ["dharma-wheel", "geometric-patterns"],
    suggestedMaterial: "fabric-cloth-panels",
    lightPreset: "purple",
    particlePreset: "wisdom-orbs",
    tags: ["teaching", "timing", "discernment"]
  },
  482: {
    title: "Ruru Jataka",
    subtitle: "Compassion in the flood",
    summary:
      "A deer rescues a drowning man, only to face betrayal, and still answers danger with unshaken kindness.",
    palette: ["#eefbfd", "#92d8e5", "#3a7d8c", "#204051"],
    recommendedPanels: ["elephant-silhouette", "dharma-wheel"],
    suggestedMaterial: "transparent-colored-glass",
    lightPreset: "blue",
    particlePreset: "ocean-mist",
    tags: ["compassion", "betrayal", "rescue"]
  },
  538: {
    title: "Muga-Pakkha Jataka",
    subtitle: "Refusing a crown through renunciation",
    summary:
      "A prince avoids a future built on cruelty by enduring hardship until freedom opens a different path.",
    palette: ["#f0eff8", "#b9b2d7", "#736a92", "#332f4d"],
    recommendedPanels: ["dharma-wheel", "flame-cutout"],
    suggestedMaterial: "fabric-cloth-panels",
    lightPreset: "purple",
    particlePreset: "incense-smoke-wisp",
    tags: ["renunciation", "endurance", "kingship"]
  },
  539: {
    title: "Mahajanaka Jataka",
    subtitle: "Shipwreck, endurance, and wise kingship",
    summary:
      "A prince survives the sea, reaches his father’s kingdom, and later turns from royal power after seeing how fragile prosperity can be.",
    palette: ["#dff6ff", "#7bdff2", "#4a8fe7", "#233c67"],
    recommendedPanels: ["flame-cutout", "dharma-wheel"],
    suggestedMaterial: "transparent-colored-glass",
    lightPreset: "blue",
    particlePreset: "ocean-mist",
    tags: ["ocean", "endurance", "detachment"]
  },
  540: {
    title: "Suvannasama Jataka",
    subtitle: "Filial devotion in the forest",
    summary:
      "A devoted son cares for his blind parents with patience so complete that the forest itself seems to protect him.",
    palette: ["#f0f8df", "#b5d36f", "#5a8f3d", "#2e4f2f"],
    recommendedPanels: ["lotus-motif", "elephant-silhouette"],
    suggestedMaterial: "wooden-frame-look",
    lightPreset: "green",
    particlePreset: "firefly-particles",
    tags: ["devotion", "forest", "family"]
  },
  541: {
    title: "Nimi Jataka",
    subtitle: "A king visits heaven and hell",
    summary:
      "A righteous king witnesses the fruits of actions directly, returning with deeper urgency about ethics, generosity, and responsibility.",
    palette: ["#fef2db", "#ffc857", "#e9724c", "#6b3f8c"],
    recommendedPanels: ["dharma-wheel", "flame-cutout"],
    suggestedMaterial: "glowing-translucent-panels",
    lightPreset: "gold-amber",
    particlePreset: "light-ribbon-trail",
    tags: ["karma", "ethics", "visionary"]
  },
  543: {
    title: "Bhuridatta Jataka",
    subtitle: "The naga prince of restraint",
    summary:
      "A serpent prince endures capture without anger, proving that discipline can hold firm even when power is stripped away.",
    palette: ["#edfbe7", "#8fd694", "#2f9e73", "#21453a"],
    recommendedPanels: ["geometric-patterns", "flame-cutout"],
    suggestedMaterial: "transparent-colored-glass",
    lightPreset: "green",
    particlePreset: "wisdom-orbs",
    tags: ["restraint", "naga", "discipline"]
  },
  546: {
    title: "Maha-Ummagga Jataka",
    subtitle: "The great tunnel of wisdom",
    summary:
      "A brilliant counselor repeatedly rescues his king through patient reasoning, fair judgments, and daring practical intelligence.",
    palette: ["#fff0da", "#f8be6a", "#cf6f4f", "#5a346a"],
    recommendedPanels: ["dharma-wheel", "geometric-patterns"],
    suggestedMaterial: "metallic-gold-frame",
    lightPreset: "gold-amber",
    particlePreset: "wisdom-orbs",
    tags: ["wisdom", "strategy", "justice"]
  },
  547: {
    title: "Vessantara Jataka",
    subtitle: "The perfection of generosity",
    summary:
      "Prince Vessantara gives away even the kingdom’s treasured elephant and, in exile, continues to practice radical generosity until compassion reshapes the whole realm.",
    palette: ["#fff5d6", "#ffcb69", "#ff7a59", "#9c3d54"],
    recommendedPanels: ["lotus-motif", "dharma-wheel"],
    suggestedMaterial: "glowing-translucent-panels",
    lightPreset: "gold-amber",
    particlePreset: "lotus-petal-fall",
    tags: ["generosity", "royalty", "compassion"]
  },
  548: {
    title: "Lantern Appendix Jataka I",
    subtitle: "Regional retelling of steadfast giving",
    summary:
      "This regional-style lantern prompt expands the generosity cycle with bright ceremonial color, temple music, and a focus on shared celebration.",
    palette: ["#fff3df", "#ffb870", "#e36a64", "#734488"],
    recommendedPanels: ["lotus-motif", "geometric-patterns"],
    suggestedMaterial: "fabric-cloth-panels",
    lightPreset: "pink",
    particlePreset: "light-ribbon-trail",
    tags: ["regional", "festival", "generosity"]
  },
  549: {
    title: "Lantern Appendix Jataka II",
    subtitle: "Regional retelling of patient leadership",
    summary:
      "A community-centered retelling emphasizes harmony, seasonal cycles, and leadership shaped by service instead of spectacle.",
    palette: ["#edf7ff", "#8fc8ff", "#5e88ff", "#2e3877"],
    recommendedPanels: ["dharma-wheel", "elephant-silhouette"],
    suggestedMaterial: "paper-lantern",
    lightPreset: "blue",
    particlePreset: "glitter-dust",
    tags: ["regional", "leadership", "festival"]
  },
  550: {
    title: "Lantern Appendix Jataka III",
    subtitle: "Regional retelling of lotus wisdom",
    summary:
      "A ceremonial lotus-themed closing tale highlights calm speech, ritual beauty, and the shared light of a community gathering at night.",
    palette: ["#fff0f7", "#ff9cc4", "#d166a3", "#5a2e67"],
    recommendedPanels: ["lotus-motif", "flame-cutout"],
    suggestedMaterial: "glowing-translucent-panels",
    lightPreset: "pink",
    particlePreset: "lotus-petal-fall",
    tags: ["regional", "lotus", "ceremony"]
  }
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function generateSeed(id: number): StorySeed {
  const theme = themePool[(id - 1) % themePool.length];
  const palette = paletteBank[(id - 1) % paletteBank.length];
  const partnerPanel = (["lotus-motif", "geometric-patterns", "dharma-wheel", "flame-cutout"] as const)[
    (id + 1) % 4
  ];

  return {
    title: `Jataka Tale #${id}: ${theme.title}`,
    subtitle: `${theme.moral[0].toUpperCase()}${theme.moral.slice(1)}`,
    summary: `In this design prompt inspired by the Jataka tradition, the Bodhisatta faces a trial shaped by ${theme.setting}. The lantern palette emphasizes ${theme.moral}, inviting builders to echo the story through layered panels, flowing light, and ceremonial motion.`,
    palette: [...palette],
    recommendedPanels: [theme.motif, partnerPanel],
    suggestedMaterial: id % 3 === 0 ? "paper-lantern" : id % 3 === 1 ? "transparent-colored-glass" : "fabric-cloth-panels",
    lightPreset: (["warm-white", "gold-amber", "blue", "green", "purple", "pink"] as const)[
      (id + 2) % 6
    ],
    particlePreset: theme.particle,
    tags: ["generated", "design-prompt", "festival"]
  };
}

export const JATAKA_CATALOG: JatakaStory[] = Array.from({ length: 550 }, (_, index) => {
  const id = index + 1;
  const seed = curatedStories[id] ?? generateSeed(id);

  return {
    id,
    number: id,
    title: seed.title,
    subtitle: seed.subtitle,
    summary: seed.summary,
    palette: seed.palette,
    recommendedPanels: seed.recommendedPanels,
    suggestedMaterial: seed.suggestedMaterial,
    lightPreset: seed.lightPreset,
    particlePreset: seed.particlePreset,
    tags: [...seed.tags, slugify(seed.title)]
  };
});

export const JATAKA_BY_ID = new Map(JATAKA_CATALOG.map((story) => [story.id, story]));
