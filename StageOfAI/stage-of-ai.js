const stages = [
    {
      id: 1,
      pipelineStageNo: 1,
      pipelineName: "Human Language",
      learningStageNo: "LS-1",
      learningRank: 1,
      learningTopic: "AI Foundations",
      mercCoverage: "◯ Light intro",
      where: "Day 1 intro",
      dayRank: 3
    },
    {
      id: 2,
      pipelineStageNo: 2,
      pipelineName: "Text Processing",
      learningStageNo: "LS-6",
      learningRank: 6,
      learningTopic: "NLP & Text Processing",
      mercCoverage: "☑ Strong",
      where: "Day 1",
      dayRank: 5
    },
    {
      id: 3,
      pipelineStageNo: 3,
      pipelineName: "Mathematics",
      learningStageNo: "LS-2",
      learningRank: 2,
      learningTopic: "Data & Mathematical Base",
      mercCoverage: "◯ Prerequisite",
      where: "Foundation prerequisite",
      dayRank: 1
    },
    {
      id: 4,
      pipelineStageNo: 4,
      pipelineName: "Feature Representation",
      learningStageNo: "LS-7",
      learningRank: 7,
      learningTopic: "Gen AI Foundations (Embeddings & Similarity)",
      mercCoverage: "☑ Strong",
      where: "Day 1–3",
      dayRank: 6
    },
    {
      id: 5,
      pipelineStageNo: 5,
      pipelineName: "Machine Learning",
      learningStageNo: "LS-3",
      learningRank: 3,
      learningTopic: "Classical Machine Learning",
      mercCoverage: "◯ Prerequisite",
      where: "Prerequisite",
      dayRank: 2
    },
    {
      id: 6,
      pipelineStageNo: 6,
      pipelineName: "Artificial Neural Networks",
      learningStageNo: "LS-4",
      learningRank: 4,
      learningTopic: "Neural Networks",
      mercCoverage: "◯ High level",
      where: "Transformer explanation",
      dayRank: 4
    },
    {
      id: 7,
      pipelineStageNo: 7,
      pipelineName: "Transformers",
      learningStageNo: "LS-7",
      learningRank: 7,
      learningTopic: "Transformer Architecture",
      mercCoverage: "◯ Intro",
      where: "Day 1",
      dayRank: 7
    },
    {
      id: 8,
      pipelineStageNo: 8,
      pipelineName: "Large Language Models",
      learningStageNo: "LS-7",
      learningRank: 7,
      learningTopic: "Generative AI & Prompt Engineering",
      mercCoverage: "☑ Core",
      where: "Day 1–4",
      dayRank: 8
    },
    {
      id: 9,
      pipelineStageNo: 9,
      pipelineName: "AI Assistant",
      learningStageNo: "LS-8 / LS-9",
      learningRank: 8,
      learningTopic: "RAG + Agents + Deployment",
      mercCoverage: "☑ Core",
      where: "Day 2–5",
      dayRank: 9
    }
  ];
  
  const pipelineRail = document.getElementById("pipelineRail");
  const learningRail = document.getElementById("learningRail");
  const coverageRail = document.getElementById("coverageRail");
  
  const pipelineLabel = document.getElementById("pipelineLabel");
  const learningLabel = document.getElementById("learningLabel");
  const coverageLabel = document.getElementById("coverageLabel");
  
  let activeStageId = null;
  let currentOrderMode = "pipeline";
  
  function setActiveOrderLabel() {
    [pipelineLabel, learningLabel, coverageLabel].forEach(label => {
      label.classList.remove("active-order");
    });
  
    if (currentOrderMode === "pipeline") pipelineLabel.classList.add("active-order");
    if (currentOrderMode === "learning") learningLabel.classList.add("active-order");
    if (currentOrderMode === "day") coverageLabel.classList.add("active-order");
  }
  
  function getSortedStages() {
    const sorted = [...stages];
  
    if (currentOrderMode === "pipeline") {
      sorted.sort((a, b) => a.pipelineStageNo - b.pipelineStageNo);
    } else if (currentOrderMode === "learning") {
      sorted.sort((a, b) => {
        if (a.learningRank !== b.learningRank) {
          return a.learningRank - b.learningRank;
        }
        return a.pipelineStageNo - b.pipelineStageNo;
      });
    } else if (currentOrderMode === "day") {
      sorted.sort((a, b) => {
        if (a.dayRank !== b.dayRank) {
          return a.dayRank - b.dayRank;
        }
        return a.pipelineStageNo - b.pipelineStageNo;
      });
    }
  
    return sorted;
  }
  
  function createPipelineCell(stage) {
    const cell = document.createElement("div");
    cell.className = "rail-cell pipeline-cell";
    cell.dataset.stageId = stage.id;
  
    cell.innerHTML = `
      <div class="cell-mini-label">Pipeline</div>
      <div class="cell-main">${stage.pipelineStageNo}</div>
      <div class="cell-sub">${stage.pipelineName}</div>
    `;
  
    return cell;
  }
  
  function createLearningCell(stage) {
    const cell = document.createElement("div");
    cell.className = "rail-cell learning-cell";
    cell.dataset.stageId = stage.id;
  
    cell.innerHTML = `
      <div class="cell-mini-label">Learning</div>
      <div class="cell-main">${stage.learningStageNo}</div>
      <div class="cell-sub">${stage.learningTopic}</div>
    `;
  
    return cell;
  }
  
  function buildOrderDot(rank) {
    return `
      <div class="order-dots">
        <span class="order-dot">${rank}</span>
      </div>
    `;
  }
  
  function createCoverageCell(stage) {
    const cell = document.createElement("div");
    cell.className = "rail-cell coverage-cell";
    cell.dataset.stageId = stage.id;
  
    cell.innerHTML = `
      <div class="cell-mini-label">Merc</div>
      <div class="coverage-pill">${stage.mercCoverage}</div>
      <div class="cell-note">${stage.where}</div>
      ${buildOrderDot(stage.dayRank)}
    `;
  
    return cell;
  }
  
  function renderRail(railElement, items, factory) {
    railElement.innerHTML = "";
    items.forEach(stage => {
      railElement.appendChild(factory(stage));
    });
  }
  
  function applyHighlightState() {
    const allCells = document.querySelectorAll(".rail-cell");
  
    allCells.forEach(cell => {
      const cellStageId = Number(cell.dataset.stageId);
  
      cell.classList.remove("active-cell", "dimmed-cell");
  
      if (activeStageId === null) return;
  
      if (cellStageId === activeStageId) {
        cell.classList.add("active-cell");
      } else {
        cell.classList.add("dimmed-cell");
      }
    });
  }
  
  function attachCellEvents() {
    document.querySelectorAll(".rail-cell").forEach(cell => {
      cell.addEventListener("click", () => {
        const clickedId = Number(cell.dataset.stageId);
        activeStageId = activeStageId === clickedId ? null : clickedId;
        applyHighlightState();
      });
    });
  }
  
  function renderBoard() {
    const orderedStages = getSortedStages();
  
    renderRail(pipelineRail, orderedStages, createPipelineCell);
    renderRail(learningRail, orderedStages, createLearningCell);
    renderRail(coverageRail, orderedStages, createCoverageCell);
  
    setActiveOrderLabel();
    attachCellEvents();
    applyHighlightState();
  }
  
  [pipelineLabel, learningLabel, coverageLabel].forEach(label => {
    label.addEventListener("click", () => {
      currentOrderMode = label.dataset.order;
      renderBoard();
    });
  });
  
  renderBoard();