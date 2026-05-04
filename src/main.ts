import "./styles.css";
import { LanternBuilderApp, type BuilderViewState } from "./builderApp";
import { JATAKA_CATALOG } from "./jatakaCatalog";
import {
  MATERIAL_PRESETS,
  SLOT_PATTERNS,
  type LoosePieceState,
  type MaterialPreset,
  type SlotPattern,
  type TierPieceState,
  type TierPieceVariant,
  type TierSlotFamily,
  type TierSlotId
} from "./types";

interface NavigatorGroupNode {
  type: "group";
  id: string;
  label: string;
  children: NavigatorNode[];
}

interface NavigatorSlotNode {
  type: "slot";
  slotId: TierSlotId;
}

type NavigatorNode = NavigatorGroupNode | NavigatorSlotNode;

type DragPayload = { kind: "slot"; slotId: TierSlotId } | { kind: "loose"; pieceId: string };

const SLOT_LABELS: Record<TierSlotId, string> = {
  crown: "Crown Slot",
  cap: "Top Cap Slot",
  "body-upper": "Upper Body Ring",
  "band-upper": "Upper Band",
  "body-main": "Main Body Ring",
  "band-lower": "Lower Band",
  "body-lower": "Lower Body Ring",
  base: "Base Slot",
  "left-arm": "Left Arm",
  "right-arm": "Right Arm",
  "bottom-child": "Bottom Child Lantern",
  "left-child": "Left Child Lantern",
  "right-child": "Right Child Lantern"
};

const NAVIGATOR_TREE: NavigatorGroupNode = {
  type: "group",
  id: "root-lantern",
  label: "Lantern Root",
  children: [
    {
      type: "group",
      id: "upper-assembly",
      label: "Upper Assembly",
      children: [{ type: "slot", slotId: "crown" }, { type: "slot", slotId: "cap" }]
    },
    {
      type: "group",
      id: "body-stack",
      label: "Body Stack",
      children: [
        { type: "slot", slotId: "body-upper" },
        { type: "slot", slotId: "band-upper" },
        { type: "slot", slotId: "body-main" },
        { type: "slot", slotId: "band-lower" },
        { type: "slot", slotId: "body-lower" },
        { type: "slot", slotId: "base" }
      ]
    },
    {
      type: "group",
      id: "side-lanterns",
      label: "Side Lanterns",
      children: [
        {
          type: "group",
          id: "left-arm-assembly",
          label: "Left Arm Assembly",
          children: [{ type: "slot", slotId: "left-arm" }, { type: "slot", slotId: "left-child" }]
        },
        {
          type: "group",
          id: "right-arm-assembly",
          label: "Right Arm Assembly",
          children: [{ type: "slot", slotId: "right-arm" }, { type: "slot", slotId: "right-child" }]
        }
      ]
    },
    {
      type: "group",
      id: "bottom-chain",
      label: "Bottom Chain",
      children: [{ type: "slot", slotId: "bottom-child" }]
    }
  ]
};

const appRoot = document.querySelector<HTMLDivElement>("#app");

if (!appRoot) {
  throw new Error("Missing app root.");
}

const root = appRoot;

function titleize(value: string): string {
  return value.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getSlotFamily(slotId: TierSlotId): TierSlotFamily {
  switch (slotId) {
    case "crown":
      return "crown";
    case "cap":
      return "cap";
    case "body-upper":
    case "body-main":
    case "body-lower":
      return "body";
    case "band-upper":
    case "band-lower":
      return "band";
    case "base":
      return "base";
    case "left-arm":
    case "right-arm":
      return "arm";
    case "bottom-child":
    case "left-child":
    case "right-child":
      return "child";
  }
}

function getPieceInSlot(view: BuilderViewState, slotId: TierSlotId): TierPieceState | null {
  return view.state.pieces.find((piece) => piece.slotId === slotId) ?? null;
}

function getLoosePiece(view: BuilderViewState, pieceId: string): LoosePieceState | null {
  return view.state.loosePieces.find((piece) => piece.id === pieceId) ?? null;
}

function isSlotLocked(view: BuilderViewState, slotId: TierSlotId): boolean {
  const occupiedSlots = new Set(view.state.pieces.map((piece) => piece.slotId));
  if (slotId === "left-child") {
    return !occupiedSlots.has("left-arm");
  }
  if (slotId === "right-child") {
    return !occupiedSlots.has("right-arm");
  }
  return false;
}

function countFilledSlots(node: NavigatorNode, view: BuilderViewState): number {
  if (node.type === "slot") {
    return getPieceInSlot(view, node.slotId) ? 1 : 0;
  }

  return node.children.reduce((total, child) => total + countFilledSlots(child, view), 0);
}

root.innerHTML = `
  <div class="builder-shell">
    <header class="topbar">
      <div class="topbar-cluster">
        <label class="topbar-field">
          <span>Jataka Story</span>
          <select id="storySelect"></select>
        </label>
        <label class="topbar-field topbar-field--wide">
          <span>Lantern Name</span>
          <input id="nameInput" type="text" maxlength="60" placeholder="Name your lantern" />
        </label>
      </div>

      <div class="topbar-cluster topbar-actions">
        <div id="themePalette" class="theme-palette" aria-label="Story palette"></div>
        <button id="undoButton" class="utility-button" type="button">Undo</button>
        <button id="redoButton" class="utility-button" type="button">Redo</button>
      </div>
    </header>

    <main class="stage">
      <canvas id="renderCanvas"></canvas>

      <section class="stage-banner">
        <p class="eyebrow">Tier Builder</p>
        <h1 id="stageTitle">Vesak Lantern</h1>
        <p id="stageHint" class="stage-hint"></p>
      </section>

      <article class="story-card">
        <p class="eyebrow">Story Theme</p>
        <h2 id="storyTitle"></h2>
        <p id="storySubtitle" class="story-subtitle"></p>
        <p id="storySummary" class="story-summary"></p>
        <div class="story-meta">
          <span id="storyPanels" class="story-chip"></span>
          <span id="storyMaterial" class="story-chip"></span>
        </div>
      </article>

      <aside class="navigator-card">
        <div class="slot-panel__editor-head">
          <div>
            <p class="eyebrow">Object Structure</p>
            <h2>Navigator</h2>
          </div>
        </div>

        <section class="navigator-pane">
          <div class="slot-section__heading">
            <h3>Lantern Tree</h3>
            <span class="slot-family">Open, close, and drag nodes</span>
          </div>
          <div id="navigatorTree" class="navigator-tree"></div>

          <div class="slot-section__heading">
            <h3>Loose Objects</h3>
            <span class="slot-family">Drag objects out and back in</span>
          </div>
          <div id="looseTray" class="loose-tray"></div>
        </section>
      </aside>

      <aside id="slotPanel" class="slot-panel">
        <div class="slot-panel__head">
          <div>
            <p class="eyebrow">Main Panel</p>
            <h2>Selected Slot Editor</h2>
            <p id="panelSummary" class="panel-summary"></p>
          </div>

          <div class="slot-panel__actions">
            <button id="panelToggleButton" class="utility-button" type="button">Collapse</button>
          </div>
        </div>

        <div id="slotPanelBody" class="slot-panel__body">
          <section class="editor-pane">
            <div class="slot-panel__editor-head">
              <div>
                <p class="eyebrow">Selected Slot</p>
                <h2 id="slotTitle"></h2>
              </div>
              <button id="clearButton" class="ghost-button" type="button">Clear</button>
            </div>

            <p id="slotDescription" class="slot-description"></p>

            <section class="slot-section">
              <div class="slot-section__heading">
                <h3>Choose Piece</h3>
                <span id="slotFamily" class="slot-family"></span>
              </div>
              <div id="variantPicker" class="variant-picker"></div>
            </section>

            <section id="propertiesSection" class="slot-section is-hidden">
              <div class="slot-section__heading">
                <h3>Piece Properties</h3>
                <span id="pieceVariantLabel" class="slot-family"></span>
              </div>

              <div class="field-grid">
                <label class="popup-field">
                  <span>Color</span>
                  <input id="pieceColorInput" type="color" />
                </label>

                <label class="popup-field">
                  <span>Pattern</span>
                  <select id="patternSelect"></select>
                </label>

                <label class="popup-field">
                  <span>Material</span>
                  <select id="materialSelect"></select>
                </label>

                <label class="popup-field">
                  <span>Glow Color</span>
                  <input id="glowColorInput" type="color" />
                </label>
              </div>

              <div class="toggle-row">
                <label class="toggle-chip">
                  <input id="glowToggle" type="checkbox" />
                  <span>Glow</span>
                </label>
                <label class="toggle-chip">
                  <input id="spinToggle" type="checkbox" />
                  <span>Spin</span>
                </label>
              </div>

              <label class="popup-field">
                <span>Spin Speed <strong id="spinSpeedValue">0.65</strong></span>
                <input id="spinSpeedInput" type="range" min="0.1" max="3" step="0.05" />
              </label>
            </section>
          </section>
        </div>
      </aside>
    </main>
  </div>
`;

const query = <T extends HTMLElement>(selector: string): T => {
  const element = root.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Missing element ${selector}`);
  }
  return element;
};

const refs = {
  storySelect: query<HTMLSelectElement>("#storySelect"),
  nameInput: query<HTMLInputElement>("#nameInput"),
  themePalette: query<HTMLDivElement>("#themePalette"),
  undoButton: query<HTMLButtonElement>("#undoButton"),
  redoButton: query<HTMLButtonElement>("#redoButton"),
  canvas: query<HTMLCanvasElement>("#renderCanvas"),
  stageTitle: query<HTMLElement>("#stageTitle"),
  stageHint: query<HTMLElement>("#stageHint"),
  storyTitle: query<HTMLElement>("#storyTitle"),
  storySubtitle: query<HTMLElement>("#storySubtitle"),
  storySummary: query<HTMLElement>("#storySummary"),
  storyPanels: query<HTMLElement>("#storyPanels"),
  storyMaterial: query<HTMLElement>("#storyMaterial"),
  slotPanel: query<HTMLDivElement>("#slotPanel"),
  slotPanelBody: query<HTMLDivElement>("#slotPanelBody"),
  panelSummary: query<HTMLElement>("#panelSummary"),
  panelToggleButton: query<HTMLButtonElement>("#panelToggleButton"),
  navigatorTree: query<HTMLDivElement>("#navigatorTree"),
  looseTray: query<HTMLDivElement>("#looseTray"),
  slotTitle: query<HTMLElement>("#slotTitle"),
  slotDescription: query<HTMLElement>("#slotDescription"),
  slotFamily: query<HTMLElement>("#slotFamily"),
  clearButton: query<HTMLButtonElement>("#clearButton"),
  variantPicker: query<HTMLDivElement>("#variantPicker"),
  propertiesSection: query<HTMLDivElement>("#propertiesSection"),
  pieceVariantLabel: query<HTMLElement>("#pieceVariantLabel"),
  pieceColorInput: query<HTMLInputElement>("#pieceColorInput"),
  patternSelect: query<HTMLSelectElement>("#patternSelect"),
  materialSelect: query<HTMLSelectElement>("#materialSelect"),
  glowColorInput: query<HTMLInputElement>("#glowColorInput"),
  glowToggle: query<HTMLInputElement>("#glowToggle"),
  spinToggle: query<HTMLInputElement>("#spinToggle"),
  spinSpeedInput: query<HTMLInputElement>("#spinSpeedInput"),
  spinSpeedValue: query<HTMLElement>("#spinSpeedValue")
};

refs.storySelect.innerHTML = JATAKA_CATALOG.map(
  (story) => `<option value="${story.id}">#${String(story.id).padStart(3, "0")} ${story.title}</option>`
).join("");

refs.patternSelect.innerHTML = SLOT_PATTERNS.map(
  (pattern) => `<option value="${pattern}">${titleize(pattern)}</option>`
).join("");

refs.materialSelect.innerHTML = MATERIAL_PRESETS.map(
  (material) => `<option value="${material}">${titleize(material)}</option>`
).join("");

let currentView: BuilderViewState | null = null;
let isPanelCollapsed = false;
let activeDragPayload: DragPayload | null = null;
const collapsedGroupIds = new Set<string>();

const app = new LanternBuilderApp(refs.canvas, {
  onViewStateChanged: (view) => renderView(view)
});

currentView ??= app.getViewState();

function renderPaletteSwatches(colors: string[]): void {
  refs.themePalette.innerHTML = colors
    .map((color) => `<span class="palette-swatch" style="--swatch:${color}"></span>`)
    .join("");
}

function renderStoryCard(view: BuilderViewState): void {
  refs.storyTitle.textContent = view.activeStory.title;
  refs.storySubtitle.textContent = view.activeStory.subtitle;
  refs.storySummary.textContent = view.activeStory.summary;
  refs.storyPanels.textContent = `Panels: ${view.activeStory.recommendedPanels.map(titleize).join(" / ")}`;
  refs.storyMaterial.textContent = `Material: ${titleize(view.activeStory.suggestedMaterial)}`;
}

function renderNavigatorNode(node: NavigatorNode, view: BuilderViewState, depth = 0): string {
  if (node.type === "slot") {
    const piece = getPieceInSlot(view, node.slotId);
    const locked = isSlotLocked(view, node.slotId);
    const active = view.selectedSlot?.slotId === node.slotId;
    const draggable = piece && !locked;
    const slotClass = [
      "nav-slot",
      piece ? "is-filled" : "is-empty",
      locked ? "is-locked" : "",
      active ? "is-active" : ""
    ]
      .filter(Boolean)
      .join(" ");

    return `
      <div
        class="${slotClass}"
        style="--depth:${depth}"
        data-slot-id="${node.slotId}"
        data-drop-slot="${node.slotId}"
        draggable="${draggable ? "true" : "false"}"
      >
        <button class="nav-slot__button" type="button" data-select-slot="${node.slotId}" ${locked ? "disabled" : ""}>
          <span class="nav-slot__label">${SLOT_LABELS[node.slotId]}</span>
          <span class="nav-slot__meta">
            ${locked ? "Locked until its arm is attached." : piece ? titleize(piece.variant) : "Empty slot"}
          </span>
        </button>
      </div>
    `;
  }

  const isCollapsed = collapsedGroupIds.has(node.id);
  const count = countFilledSlots(node, view);
  const groupClass = `nav-group ${isCollapsed ? "is-collapsed" : ""}`;
  const childrenMarkup = isCollapsed
    ? ""
    : node.children.map((child) => renderNavigatorNode(child, view, depth + 1)).join("");

  return `
    <div class="${groupClass}" style="--depth:${depth}">
      <button class="nav-group__toggle" type="button" data-toggle-group="${node.id}">
        <span class="nav-group__label">
          <span class="nav-group__chevron">▾</span>
          <span>${node.label}</span>
        </span>
        <span class="nav-group__count">${count}</span>
      </button>
      <div class="nav-group__children">${childrenMarkup}</div>
    </div>
  `;
}

function renderLooseTray(view: BuilderViewState): void {
  if (view.state.loosePieces.length === 0) {
    refs.looseTray.innerHTML = `
      <div class="loose-tray__empty">
        Drag a filled node out of the lantern tree to park it here without deleting it.
      </div>
    `;
    return;
  }

  refs.looseTray.innerHTML = view.state.loosePieces
    .map(
      (piece) => `
        <div class="loose-piece" draggable="true" data-loose-piece-id="${piece.id}">
          <strong>${titleize(piece.variant)}</strong>
          <span>${titleize(piece.family)} object</span>
        </div>
      `
    )
    .join("");
}

function renderSelectedSlot(view: BuilderViewState): void {
  const selectedSlot = view.selectedSlot;

  if (!selectedSlot) {
    refs.slotTitle.textContent = "No Slot Selected";
    refs.slotDescription.textContent = "Select a slot from the lantern or the structure navigator to edit it.";
    refs.slotFamily.textContent = "Navigator";
    refs.clearButton.disabled = true;
    refs.variantPicker.innerHTML = `<div class="variant-empty">Click any slot to choose a piece for it.</div>`;
    refs.propertiesSection.classList.add("is-hidden");
    return;
  }

  refs.slotTitle.textContent = selectedSlot.label;
  refs.slotDescription.textContent = selectedSlot.description;
  refs.slotFamily.textContent = selectedSlot.isLocked ? "Locked" : titleize(selectedSlot.family);
  refs.clearButton.disabled = !selectedSlot.piece;

  refs.variantPicker.innerHTML = selectedSlot.availableOptions
    .map((option) => {
      const isActive = selectedSlot.piece?.variant === option.id;
      return `
        <button class="variant-card ${isActive ? "is-active" : ""}" type="button" data-variant="${option.id}" ${
          selectedSlot.isLocked ? "disabled" : ""
        }>
          <strong>${option.label}</strong>
          <span>${option.description}</span>
        </button>
      `;
    })
    .join("");

  if (!selectedSlot.piece) {
    refs.propertiesSection.classList.add("is-hidden");
    return;
  }

  refs.propertiesSection.classList.remove("is-hidden");
  refs.pieceVariantLabel.textContent = titleize(selectedSlot.piece.variant);
  refs.pieceColorInput.value = selectedSlot.piece.color;
  refs.patternSelect.value = selectedSlot.piece.pattern;
  refs.materialSelect.value = selectedSlot.piece.material;
  refs.glowToggle.checked = selectedSlot.piece.glowEnabled;
  refs.glowColorInput.value = selectedSlot.piece.glowColor;
  refs.glowColorInput.disabled = !selectedSlot.piece.glowEnabled;
  refs.spinToggle.checked = selectedSlot.piece.spinEnabled;
  refs.spinSpeedInput.value = String(selectedSlot.piece.spinSpeed);
  refs.spinSpeedInput.disabled = !selectedSlot.piece.spinEnabled;
  refs.spinSpeedValue.textContent = selectedSlot.piece.spinSpeed.toFixed(2);
}

function updatePanelState(view: BuilderViewState): void {
  refs.slotPanel.classList.toggle("is-collapsed", isPanelCollapsed);
  refs.panelToggleButton.textContent = isPanelCollapsed ? "Expand" : "Collapse";
  refs.panelSummary.textContent = view.selectedSlot
    ? `${view.selectedSlot.label}${view.selectedSlot.piece ? ` • ${titleize(view.selectedSlot.piece.variant)}` : " • Empty"}`
    : "Structure navigator, loose objects tray, and slot editor.";
}

function renderNavigator(view: BuilderViewState): void {
  refs.navigatorTree.innerHTML = renderNavigatorNode(NAVIGATOR_TREE, view);
  renderLooseTray(view);
}

function renderView(view: BuilderViewState): void {
  currentView = view;

  if (refs.storySelect.value !== String(view.state.storyId)) {
    refs.storySelect.value = String(view.state.storyId);
  }
  if (refs.nameInput.value !== view.state.lanternName) {
    refs.nameInput.value = view.state.lanternName;
  }

  refs.stageTitle.textContent = view.state.lanternName;
  refs.stageHint.textContent = view.selectedSlot
    ? `Use the navigator to open nested assemblies, then drag nodes between compatible slots or into the loose tray. ${view.selectedSlot.label} is ready to edit.`
    : "Click a glowing slot or use the object navigator to select a tier. Drag filled nodes out to loose storage, then back into compatible slots.";

  refs.undoButton.disabled = !view.canUndo;
  refs.redoButton.disabled = !view.canRedo;

  renderPaletteSwatches(view.themePalette);
  renderStoryCard(view);
  updatePanelState(view);
  renderNavigator(view);
  renderSelectedSlot(view);
}

function clearDropTargets(): void {
  root.querySelectorAll(".is-drop-target").forEach((element) => {
    element.classList.remove("is-drop-target");
  });
}

function readDragPayload(event: DragEvent): DragPayload | null {
  const serialized = event.dataTransfer?.getData("text/plain");
  if (serialized) {
    try {
      return JSON.parse(serialized) as DragPayload;
    } catch {
      return activeDragPayload;
    }
  }
  return activeDragPayload;
}

function canDropOnSlot(payload: DragPayload, targetSlotId: TierSlotId, view: BuilderViewState): boolean {
  if (isSlotLocked(view, targetSlotId)) {
    return false;
  }

  const sourceFamily =
    payload.kind === "slot" ? getSlotFamily(payload.slotId) : getLoosePiece(view, payload.pieceId)?.family ?? null;

  if (!sourceFamily || sourceFamily !== getSlotFamily(targetSlotId)) {
    return false;
  }

  if (payload.kind === "slot" && payload.slotId === targetSlotId) {
    return false;
  }

  return true;
}

refs.storySelect.addEventListener("change", () => {
  app.setStory(Number(refs.storySelect.value));
});

refs.nameInput.addEventListener("input", () => {
  app.setLanternName(refs.nameInput.value);
});

refs.undoButton.addEventListener("click", () => {
  app.undo();
});

refs.redoButton.addEventListener("click", () => {
  app.redo();
});

refs.panelToggleButton.addEventListener("click", () => {
  isPanelCollapsed = !isPanelCollapsed;
  if (currentView) {
    updatePanelState(currentView);
  }
});

refs.navigatorTree.addEventListener("click", (event) => {
  const toggle = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>("[data-toggle-group]");
  if (toggle?.dataset.toggleGroup) {
    const groupId = toggle.dataset.toggleGroup;
    if (collapsedGroupIds.has(groupId)) {
      collapsedGroupIds.delete(groupId);
    } else {
      collapsedGroupIds.add(groupId);
    }

    if (currentView) {
      renderNavigator(currentView);
    }
    return;
  }

  const slotButton = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>("[data-select-slot]");
  if (slotButton?.dataset.selectSlot) {
    app.selectSlot(slotButton.dataset.selectSlot as TierSlotId);
  }
});

refs.navigatorTree.addEventListener("dragstart", (event) => {
  const row = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-slot-id]");
  if (!row?.dataset.slotId || !currentView) {
    return;
  }

  const slotId = row.dataset.slotId as TierSlotId;
  if (!getPieceInSlot(currentView, slotId) || isSlotLocked(currentView, slotId)) {
    event.preventDefault();
    return;
  }

  activeDragPayload = { kind: "slot", slotId };
  event.dataTransfer?.setData("text/plain", JSON.stringify(activeDragPayload));
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
  }
});

refs.looseTray.addEventListener("dragstart", (event) => {
  const pieceCard = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-loose-piece-id]");
  if (!pieceCard?.dataset.loosePieceId) {
    return;
  }

  activeDragPayload = { kind: "loose", pieceId: pieceCard.dataset.loosePieceId };
  event.dataTransfer?.setData("text/plain", JSON.stringify(activeDragPayload));
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
  }
});

refs.navigatorTree.addEventListener("dragover", (event) => {
  if (!currentView) {
    return;
  }

  const payload = readDragPayload(event);
  const slotElement = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-drop-slot]");
  if (!payload || !slotElement?.dataset.dropSlot) {
    return;
  }

  const targetSlotId = slotElement.dataset.dropSlot as TierSlotId;
  if (!canDropOnSlot(payload, targetSlotId, currentView)) {
    return;
  }

  event.preventDefault();
  clearDropTargets();
  slotElement.classList.add("is-drop-target");
});

refs.navigatorTree.addEventListener("dragleave", (event) => {
  const slotElement = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-drop-slot]");
  if (slotElement) {
    slotElement.classList.remove("is-drop-target");
  }
});

refs.navigatorTree.addEventListener("drop", (event) => {
  if (!currentView) {
    return;
  }

  const payload = readDragPayload(event);
  const slotElement = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-drop-slot]");
  if (!payload || !slotElement?.dataset.dropSlot) {
    return;
  }

  const targetSlotId = slotElement.dataset.dropSlot as TierSlotId;
  if (!canDropOnSlot(payload, targetSlotId, currentView)) {
    clearDropTargets();
    return;
  }

  event.preventDefault();
  if (payload.kind === "slot") {
    app.movePiece(payload.slotId, targetSlotId);
  } else {
    app.placeLoosePiece(payload.pieceId, targetSlotId);
  }
  activeDragPayload = null;
  clearDropTargets();
});

refs.looseTray.addEventListener("dragover", (event) => {
  if (!currentView) {
    return;
  }

  const payload = readDragPayload(event);
  if (!payload || payload.kind !== "slot" || !getPieceInSlot(currentView, payload.slotId)) {
    return;
  }

  event.preventDefault();
  refs.looseTray.classList.add("is-drop-target");
});

refs.looseTray.addEventListener("dragleave", () => {
  refs.looseTray.classList.remove("is-drop-target");
});

refs.looseTray.addEventListener("drop", (event) => {
  if (!currentView) {
    return;
  }

  const payload = readDragPayload(event);
  refs.looseTray.classList.remove("is-drop-target");

  if (!payload || payload.kind !== "slot" || !getPieceInSlot(currentView, payload.slotId)) {
    return;
  }

  event.preventDefault();
  app.stashPiece(payload.slotId);
  activeDragPayload = null;
  clearDropTargets();
});

root.addEventListener("dragend", () => {
  activeDragPayload = null;
  clearDropTargets();
  refs.looseTray.classList.remove("is-drop-target");
});

refs.variantPicker.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>("[data-variant]");
  const variant = button?.dataset.variant;

  if (!variant) {
    return;
  }

  app.applyVariantToSelectedSlot(variant as TierPieceVariant);
});

refs.clearButton.addEventListener("click", () => {
  app.clearSelectedSlotPiece();
});

refs.pieceColorInput.addEventListener("change", () => {
  app.updateSelectedPiece({ color: refs.pieceColorInput.value });
});

refs.patternSelect.addEventListener("change", () => {
  app.updateSelectedPiece({ pattern: refs.patternSelect.value as SlotPattern });
});

refs.materialSelect.addEventListener("change", () => {
  app.updateSelectedPiece({ material: refs.materialSelect.value as MaterialPreset });
});

refs.glowToggle.addEventListener("change", () => {
  app.updateSelectedPiece({ glowEnabled: refs.glowToggle.checked });
});

refs.glowColorInput.addEventListener("change", () => {
  app.updateSelectedPiece({ glowColor: refs.glowColorInput.value });
});

refs.spinToggle.addEventListener("change", () => {
  app.updateSelectedPiece({ spinEnabled: refs.spinToggle.checked });
});

refs.spinSpeedInput.addEventListener("input", () => {
  refs.spinSpeedValue.textContent = Number(refs.spinSpeedInput.value).toFixed(2);
});

refs.spinSpeedInput.addEventListener("change", () => {
  app.updateSelectedPiece({ spinSpeed: Number(refs.spinSpeedInput.value) });
});

window.addEventListener("keydown", (event) => {
  const target = event.target as HTMLElement | null;
  const isTextEntry =
    target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement;

  if ((event.key === "Delete" || event.key === "Backspace") && !isTextEntry) {
    event.preventDefault();
    app.clearSelectedSlotPiece();
    return;
  }

  if (isTextEntry) {
    return;
  }

  if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === "z") {
    event.preventDefault();
    app.undo();
    return;
  }

  if (
    (event.ctrlKey || event.metaKey) &&
    (event.key.toLowerCase() === "y" || (event.shiftKey && event.key.toLowerCase() === "z"))
  ) {
    event.preventDefault();
    app.redo();
  }
});

if (currentView) {
  renderView(currentView);
}
