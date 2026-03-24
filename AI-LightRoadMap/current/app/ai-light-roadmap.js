// #region AI Light RoadMap - JSON Driven Script

let roadmapData = null;
let stages = [];
let selectedIndex = 0;
let activeTab = "example";
const expandedState = {};

// -------------------------------
// DOM references
// -------------------------------
const forwardTree = document.getElementById("forwardTree");
const branchCaption = document.getElementById("branchCaption");

const conceptTitle = document.getElementById("conceptTitle");
const conceptSummary = document.getElementById("conceptSummary");
const conceptMeaning = document.getElementById("conceptMeaning");
const conceptWhy = document.getElementById("conceptWhy");
const topicList = document.getElementById("topicList");

const codeTabs = document.getElementById("codeTabs");
const codeBlock = document.getElementById("codeBlock");
const codeExplain = document.getElementById("codeExplain");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

const expandAllBtn = document.getElementById("expandAllBtn");
const collapseAllBtn = document.getElementById("collapseAllBtn");

const conceptPanelContent = document.getElementById("conceptPanelContent");
const codePanelContent = document.getElementById("codePanelContent");
const conceptCollapseBtn = document.getElementById("conceptCollapseBtn");
const codeCollapseBtn = document.getElementById("codeCollapseBtn");

// Header elements:
// supports both explicit IDs (future-safe) and your current HTML structure
const pageTitle =
  document.getElementById("pageTitle") ||
  document.querySelector(".container > h1");

const pageSubtitle =
  document.getElementById("pageSubtitle") ||
  document.querySelector(".container > .subtitle");

const pageIntro =
  document.getElementById("pageIntro") ||
  document.querySelector(".container > .teacher-note");

// -------------------------------
// Helpers
// -------------------------------
function safeText(value) {
  return typeof value === "string" ? value : "";
}

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function setElementText(el, value) {
  if (el) el.textContent = safeText(value);
}

function showFriendlyError(message) {
  const niceMessage = safeText(message) || "Something went wrong while loading the roadmap.";

  setElementText(pageTitle, "AI LightRoadMap");
  setElementText(pageSubtitle, "Unable to load roadmap data");
  setElementText(pageIntro, niceMessage);

  if (forwardTree) {
    forwardTree.innerHTML = `
      <div style="padding:14px 16px;border:1px solid #e5e7eb;border-radius:12px;background:#fff7f7;color:#7f1d1d;">
        ${niceMessage}
      </div>
    `;
  }

  setElementText(branchCaption, "");

  setElementText(conceptTitle, "Roadmap unavailable");
  setElementText(conceptSummary, niceMessage);
  setElementText(conceptMeaning, "Please check roadmap-data.json and try again.");
  setElementText(conceptWhy, "The page is still running, but the roadmap content could not be rendered.");

  if (topicList) topicList.innerHTML = "";
  if (codeTabs) codeTabs.innerHTML = "";
  if (codeBlock) codeBlock.textContent = "";
  if (codeExplain) {
    codeExplain.textContent = "No code/demo content is available until the JSON loads correctly.";
  }
}

function togglePanel(panelEl, buttonEl) {
  if (!panelEl || !buttonEl) return;

  panelEl.classList.toggle("collapsed");
  buttonEl.textContent = panelEl.classList.contains("collapsed")
    ? "Expand"
    : "Collapse";
}

function ensurePanelButtonState() {
  if (conceptPanelContent && conceptCollapseBtn) {
    conceptCollapseBtn.textContent = conceptPanelContent.classList.contains("collapsed")
      ? "Expand"
      : "Collapse";
  }

  if (codePanelContent && codeCollapseBtn) {
    codeCollapseBtn.textContent = codePanelContent.classList.contains("collapsed")
      ? "Expand"
      : "Collapse";
  }
}

// -------------------------------
// Runtime validation
// Friendly + practical
// -------------------------------
function validateRoadmapData(data) {
  const errors = [];

  if (!data || typeof data !== "object") {
    errors.push("roadmap-data.json does not contain a valid JSON object.");
    return errors;
  }

  if (!isNonEmptyString(data.title)) {
    errors.push("Missing or empty top-level field: title");
  }

  if (!isNonEmptyString(data.subtitle)) {
    errors.push("Missing or empty top-level field: subtitle");
  }

  if (!isNonEmptyString(data.intro)) {
    errors.push("Missing or empty top-level field: intro");
  }

  if (!Array.isArray(data.stages)) {
    errors.push("Top-level field 'stages' must be an array.");
    return errors;
  }

  if (data.stages.length === 0) {
    errors.push("The 'stages' array is empty.");
    return errors;
  }

  const allowedIds = new Set([
    "human",
    "nlp",
    "math",
    "features",
    "ml",
    "ann",
    "transformers",
    "llm",
    "assistant"
  ]);

  const seenIds = new Set();

  data.stages.forEach((stage, index) => {
    const prefix = `Stage ${index + 1}`;

    if (!stage || typeof stage !== "object") {
      errors.push(`${prefix} is not a valid object.`);
      return;
    }

    if (!isNonEmptyString(stage.id)) {
      errors.push(`${prefix}: missing or empty 'id'.`);
    } else {
      if (!allowedIds.has(stage.id)) {
        errors.push(`${prefix}: invalid id '${stage.id}'.`);
      }
      if (seenIds.has(stage.id)) {
        errors.push(`${prefix}: duplicate id '${stage.id}'.`);
      }
      seenIds.add(stage.id);
    }

    if (!isNonEmptyString(stage.name)) {
      errors.push(`${prefix}: missing or empty 'name'.`);
    }

    if (!isNonEmptyString(stage.summary)) {
      errors.push(`${prefix}: missing or empty 'summary'.`);
    }

    if (!isNonEmptyString(stage.meaning)) {
      errors.push(`${prefix}: missing or empty 'meaning'.`);
    }

    if (!isNonEmptyString(stage.why)) {
      errors.push(`${prefix}: missing or empty 'why'.`);
    }

    if (!Array.isArray(stage.topics) || stage.topics.length === 0) {
      errors.push(`${prefix}: 'topics' must be a non-empty array.`);
    } else {
      stage.topics.forEach((topic, topicIndex) => {
        if (!isNonEmptyString(topic)) {
          errors.push(`${prefix}: topic ${topicIndex + 1} is empty.`);
        }
      });
    }

    if (!stage.tabs || typeof stage.tabs !== "object") {
      errors.push(`${prefix}: missing 'tabs'.`);
      return;
    }

    ["example", "workshop"].forEach((tabKey) => {
      const tab = stage.tabs[tabKey];
      if (!tab || typeof tab !== "object") {
        errors.push(`${prefix}: missing tab '${tabKey}'.`);
        return;
      }

      if (!isNonEmptyString(tab.label)) {
        errors.push(`${prefix}: '${tabKey}.label' is missing or empty.`);
      }

      if (!isNonEmptyString(tab.code)) {
        errors.push(`${prefix}: '${tabKey}.code' is missing or empty.`);
      }

      if (!isNonEmptyString(tab.explain)) {
        errors.push(`${prefix}: '${tabKey}.explain' is missing or empty.`);
      }
    });
  });

  return errors;
}

// -------------------------------
// Data load
// -------------------------------
async function loadRoadmapData() {
  try {
    const response = await fetch("../data/roadmap-data.json", { cache: "no-store" });

    if (!response.ok) {
      throw new Error(`Could not load roadmap-data.json (HTTP ${response.status}).`);
    }

    const data = await response.json();
    const errors = validateRoadmapData(data);

    if (errors.length > 0) {
      console.error("Roadmap validation errors:", errors);
      showFriendlyError(
        "The roadmap JSON loaded, but its structure is incomplete or invalid. Check the console for detailed validation messages."
      );
      return;
    }

    roadmapData = data;
    stages = safeArray(roadmapData.stages);
    selectedIndex = 0;
    activeTab = "example";

    stages.forEach((stage) => {
      expandedState[stage.id] = false;
    });

    renderHeader();
    renderAll();
    ensurePanelButtonState();
  } catch (error) {
    console.error("Failed to load roadmap data:", error);
    showFriendlyError(
      "Unable to load roadmap-data.json. Please check the file path, JSON format, and Live Server location."
    );
  }
}

// -------------------------------
// Render header
// -------------------------------
function renderHeader() {
  if (!roadmapData) return;

  setElementText(pageTitle, roadmapData.title);
  setElementText(pageSubtitle, roadmapData.subtitle);
  setElementText(pageIntro, roadmapData.intro);
}

// -------------------------------
// Tree rendering
// -------------------------------
function toggleStage(index) {
  if (!stages[index]) return;

  const stage = stages[index];
  expandedState[stage.id] = !expandedState[stage.id];
  selectedIndex = index;
  activeTab = "example";
  renderAll();
}

window.toggleStage = toggleStage;

function renderTree() {
  if (!forwardTree) return;
  if (!stages.length) {
    forwardTree.innerHTML = "";
    setElementText(branchCaption, "");
    return;
  }

  let html = `<div class="pipeline-row">`;

  stages.forEach((stage, index) => {
    const expanded = !!expandedState[stage.id];
    const selected = index === selectedIndex;
    const topicsHtml = safeArray(stage.topics)
      .map(
        (topic) => `
          <div class="inline-child-wrap">
            <div class="inline-child">${escapeHtml(topic)}</div>
          </div>
        `
      )
      .join("");

    html += `
      <div class="pipeline-node-group">
        <button class="pipeline-node ${selected ? "active" : ""}" onclick="toggleStage(${index})">
          <span>${escapeHtml(stage.name)}</span>
          <span class="caret">${expanded ? "▾" : "▸"}</span>
        </button>

        <div class="inline-children ${expanded ? "open" : ""}">
          ${topicsHtml}
        </div>
      </div>
    `;

    if (index < stages.length - 1) {
      html += `<div class="pipeline-arrow">→</div>`;
    }
  });

  html += `</div>`;
  forwardTree.innerHTML = html;

  const currentStage = stages[selectedIndex];
  if (currentStage) {
    setElementText(
      branchCaption,
      `${currentStage.name} is the currently selected stage. Expanded nodes stay open until collapsed.`
    );
  }
}

// -------------------------------
// Concept panel
// -------------------------------
function renderConcept() {
  const stage = stages[selectedIndex];
  if (!stage) return;

  setElementText(conceptTitle, stage.name);
  setElementText(conceptSummary, stage.summary);
  setElementText(conceptMeaning, stage.meaning);
  setElementText(conceptWhy, stage.why);

  if (!topicList) return;
  topicList.innerHTML = "";

  safeArray(stage.topics).forEach((topic) => {
    const el = document.createElement("div");
    el.className = "topic-chip";
    el.textContent = topic;
    topicList.appendChild(el);
  });
}

// -------------------------------
// Code / demo panel
// -------------------------------
function renderCode() {
  const stage = stages[selectedIndex];
  if (!stage || !stage.tabs) return;

  const tabs = stage.tabs;
  const availableTabKeys = Object.keys(tabs);

  if (!availableTabKeys.includes(activeTab)) {
    activeTab = availableTabKeys.includes("example") ? "example" : availableTabKeys[0];
  }

  const tabData = tabs[activeTab];
  if (!tabData) return;

  if (codeTabs) {
    codeTabs.innerHTML = "";

    availableTabKeys.forEach((key) => {
      const btn = document.createElement("button");
      btn.className = "code-tab" + (key === activeTab ? " active" : "");
      btn.textContent = safeText(tabs[key].label) || key;

      btn.addEventListener("click", () => {
        activeTab = key;
        renderCode();
      });

      codeTabs.appendChild(btn);
    });
  }

  if (codeBlock) {
    codeBlock.textContent = safeText(tabData.code);
  }

  if (codeExplain) {
    codeExplain.textContent = safeText(tabData.explain);
  }
}

// -------------------------------
// Navigation
// -------------------------------
function renderNavState() {
  if (prevBtn) prevBtn.disabled = selectedIndex <= 0;
  if (nextBtn) nextBtn.disabled = selectedIndex >= stages.length - 1;
}

function renderAll() {
  renderTree();
  renderConcept();
  renderCode();
  renderNavState();
}

// -------------------------------
// Events
// -------------------------------
if (prevBtn) {
  prevBtn.addEventListener("click", () => {
    if (selectedIndex > 0) {
      selectedIndex--;
      activeTab = "example";
      renderAll();
    }
  });
}

if (nextBtn) {
  nextBtn.addEventListener("click", () => {
    if (selectedIndex < stages.length - 1) {
      selectedIndex++;
      activeTab = "example";
      renderAll();
    }
  });
}

if (conceptCollapseBtn) {
  conceptCollapseBtn.addEventListener("click", () => {
    togglePanel(conceptPanelContent, conceptCollapseBtn);
  });
}

if (codeCollapseBtn) {
  codeCollapseBtn.addEventListener("click", () => {
    togglePanel(codePanelContent, codeCollapseBtn);
  });
}

if (expandAllBtn) {
  expandAllBtn.addEventListener("click", () => {
    stages.forEach((stage) => {
      expandedState[stage.id] = true;
    });
    renderTree();
  });
}

if (collapseAllBtn) {
  collapseAllBtn.addEventListener("click", () => {
    stages.forEach((stage) => {
      expandedState[stage.id] = false;
    });
    renderTree();
  });
}

// -------------------------------
// HTML escaping for injected tree labels
// -------------------------------
function escapeHtml(value) {
  return safeText(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// -------------------------------
// Boot
// -------------------------------
document.addEventListener("DOMContentLoaded", () => {
  ensurePanelButtonState();
  loadRoadmapData();
});

// #endregion