import {
  applyTokenBudgetPreset,
  buildTokenBudgetExplanations,
  calculateTokenBudget,
  createDefaultTokenBudgetState,
  modelProfileOrder,
  promptSectionLabels,
  promptSectionOrder,
  sanitizeTokenBudgetState,
  tokenBudgetPresets
} from "./token-budget-model.js";

const termHelp = {
  token: "A token is usually a piece of a word. Real AI systems count these pieces, not pages or paragraphs.",
  contextWindow: "The context window is the AI's working room: the amount of text it can consider in one request.",
  rag: "Retrieval means adding source material before the AI answers. Useful sources help; noisy sources still use room.",
  chunk: "A source piece is one excerpt added from documents, notes, search results, or a knowledge base.",
  reasoningMultiplier: "A teaching estimate for extra answer work. It helps show why harder answers can cost more.",
  retryRate: "Rework rate estimates how often the request has to be tried again after a weak or failed result.",
  reservedOutput: "Answer room is space held back for the AI's response. It comes out of the same working room.",
  truncation: "When the request is too large, an app may cut off text, summarize it, drop details, or fail.",
  toolOutput: "Tool results are text returned by searches, scripts, logs, file reads, or other agent steps."
};

const promptSectionHelp = {
  systemInstructions: "Rules, role, tone, and boundaries the app sends before the user's request.",
  userPrompt: "The main thing the user asks the AI to do.",
  fewShotExamples: "Sample inputs and answers included to steer the AI's style or format.",
  chatHistory: "Earlier messages carried forward so the AI remembers the conversation.",
  retrievedDocuments: "Source material added from files, notes, search, or retrieval. This includes the estimate below.",
  toolOutputs: "Text returned by tool calls, logs, file reads, searches, or agent steps."
};

const promptPlaceholders = {
  systemInstructions: "Example: Answer clearly. Stay within the user's task. Avoid unsupported claims.",
  userPrompt: "Example: Explain why token budgets matter for a classroom activity.",
  fewShotExamples: "Optional: paste examples the AI should imitate.",
  chatHistory: "Optional: paste previous messages the AI needs to remember.",
  retrievedDocuments: "Optional: paste source text, notes, or excerpts the AI should use.",
  toolOutputs: "Optional: paste logs, search results, file reads, or tool output."
};

const profileFieldLabels = {
  contextWindowTokens: ["AI working room", "contextWindow"],
  inputCostPerMillion: ["Input cost per 1M tokens", "token"],
  outputCostPerMillion: ["Output cost per 1M tokens", "token"],
  outputTokensPerSecond: ["Answer speed", "reservedOutput"],
  reasoningMultiplier: ["Extra answer work", "reasoningMultiplier"],
  fixedRequestOverheadTokens: ["App overhead", "token"],
  reservedOutputTokens: ["Answer room reserved", "reservedOutput"],
  toolCallOverheadTokens: ["Tool step overhead", "toolOutput"]
};

const profileFieldSteps = {
  contextWindowTokens: ["number", 1000, 1000000, 1000],
  inputCostPerMillion: ["number", 0, 500, 0.01],
  outputCostPerMillion: ["number", 0, 500, 0.01],
  outputTokensPerSecond: ["number", 1, 500, 1],
  reasoningMultiplier: ["number", 0.25, 10, 0.05],
  fixedRequestOverheadTokens: ["number", 0, 50000, 10],
  reservedOutputTokens: ["number", 0, 200000, 100],
  toolCallOverheadTokens: ["number", 0, 50000, 10]
};

const ragFieldLabels = {
  chunkCount: ["Source pieces found", "chunk"],
  topK: ["Source pieces added", "chunk"],
  averageChunkTokens: ["Avg. source size", "chunk"],
  relevancePercent: ["Useful source share", "rag"],
  noisyDuplicatePercent: ["Repeated/noisy share", "rag"],
  citationOverheadTokens: ["Citation text per source", "rag"]
};

const agentFieldLabels = {
  retryRatePercent: ["Chance of rework", "retryRate"],
  maxSteps: ["Tool steps", "toolOutput"],
  averageToolOutputTokens: ["Text returned per tool", "toolOutput"],
  reflectionFrequency: ["Review every N steps", "token"],
  reflectionTokenCost: ["Review text size", "token"],
  toolCallPromptOverheadTokens: ["Extra instruction per tool", "toolOutput"],
  failureRetryPenaltyTokens: ["Rework note size", "retryRate"]
};

const scaleFieldLabels = {
  users: "People using it",
  runsPerUser: "Runs per person",
  sessionsPerWeek: "Sessions per week",
  weeksPerMonth: "Weeks per month",
  classes: "Classes / teams",
  instructorDemoRuns: "Demo runs"
};

const baselineMetrics = calculateTokenBudget(applyTokenBudgetPreset(createDefaultTokenBudgetState(), "cleanPrompt"));
let helpIdCounter = 0;

function initTokenBudgetLabs() {
  document.querySelectorAll("[data-ai-token-budget-lab]").forEach((container) => {
    if (container.dataset.tokenBudgetReady === "true") return;
    container.dataset.tokenBudgetReady = "true";
    const title = container.dataset.labTitle || "AI Token Budget Lab";
    const summary = container.dataset.labSummary || "A local simulator for approximate token budgets.";
    let state = applyTokenBudgetPreset(createDefaultTokenBudgetState(), "cleanPrompt");

    container.innerHTML = renderShell(title, summary);
    syncControls(container, state);
    updateLab(container, state);

    container.addEventListener("click", (event) => {
      const presetButton = event.target.closest("[data-token-preset]");
      if (!presetButton) return;
      event.preventDefault();
      state = applyTokenBudgetPreset(state, presetButton.dataset.tokenPreset);
      syncControls(container, state);
      updateLab(container, state);
    });

    container.addEventListener("input", (event) => {
      if (!event.target.matches("[data-token-prompt], [data-token-profile-field], [data-token-rag-field], [data-token-agent-field], [data-token-scale-field], [data-token-profile-select]")) return;
      if (event.target.matches("[data-token-profile-select]")) {
        state = sanitizeTokenBudgetState({
          ...state,
          selectedProfileId: event.target.value,
          activePreset: "custom"
        });
        syncProfileFields(container, state);
        updateLab(container, state);
        return;
      }
      state = readStateFromControls(container, state);
      state.activePreset = "custom";
      updateLab(container, state);
    });

    container.addEventListener("change", (event) => {
      if (!event.target.matches("[data-token-profile-select]")) return;
      state = sanitizeTokenBudgetState({
        ...state,
        selectedProfileId: event.target.value,
        activePreset: "custom"
      });
      syncProfileFields(container, state);
      updateLab(container, state);
    });
  });
}

function renderShell(title, summary) {
  return `
    <div class="token-lab-shell">
      <div class="token-lab-header">
        <div class="token-lab-title-block">
          <p>// local AI literacy lab</p>
          <h2 id="token-budget-lab-title">${escapeHtml(title)}</h2>
          <strong>AI does not read in pages. It reads in tokens.</strong>
          <span>${escapeHtml(summary)}</span>
        </div>
        <div class="token-lab-boundary">
          <strong>Local, approximate, provider-neutral</strong>
          <span>This lab does not call an AI API, use an API key, contact a tokenizer service, or send your text out of the browser. The numbers are teaching estimates, not provider quotes.</span>
        </div>
      </div>

      ${renderPrimerPanel()}

      <div class="token-preset-panel" aria-label="Lab presets">
        <div class="token-preset-copy">
          <span>Start with a scenario</span>
          <p>Choose a preset, then edit the text or assumptions. Watch how the available answer room changes.</p>
        </div>
        <div class="token-preset-buttons" role="group" aria-label="Token budget presets">
          ${Object.values(tokenBudgetPresets).map((preset) => `
            <button type="button" data-token-preset="${escapeAttribute(preset.key)}" aria-pressed="false">
              <span>${escapeHtml(preset.label)}</span>
              <small>${escapeHtml(preset.description)}</small>
            </button>
          `).join("")}
        </div>
      </div>

      <div class="token-dashboard" aria-label="Token budget dashboard">
        ${renderMetricCard("inputTokens", "Input tokens", "Text sent to the AI: instructions, request, sources, history, tools, and overhead.")}
        ${renderMetricCard("outputTokens", "Answer room", "Space reserved for the AI's response before it starts writing.")}
        ${renderMetricCard("reasoningTokens", "Extra answer work", "Reserved answer tokens multiplied by the editable reasoning assumption.")}
        ${renderMetricCard("runCost", "Cost per run", "Input plus reasoning-adjusted output cost assumptions.")}
        ${renderMetricCard("contextUsed", "Room used", "Input plus answer room as a percent of the AI working room.")}
        ${renderMetricCard("remainingContext", "Room left", "Working room left after input and answer reserve.")}
        ${renderMetricCard("risk", "Budget status", "Plain-language readout of how crowded the request is.")}
        ${renderMetricCard("latency", "Answer time", "Approximate answer time plus rework and tool-step assumptions.")}
        ${renderMetricCard("monthlyCost", "Monthly scale cost", "Per-run cost multiplied by class/team usage.")}
      </div>

      ${renderImpactPanel()}

      <div class="token-lab-workspace">
        <div class="token-lab-column token-lab-column-main">
          ${renderPromptPanel()}
          ${renderRagPanel()}
          ${renderAgentPanel()}
          ${renderScalePanel()}
        </div>

        <div class="token-lab-column token-lab-column-side">
          ${renderProfilePanel()}
          ${renderContextPanel()}
          ${renderExplanationPanel()}
        </div>
      </div>
    </div>
  `;
}

function renderPrimerPanel() {
  const primerCards = [
    {
      title: "What is a token?",
      text: "A token is usually a piece of a word. The word classroom might be one token, while a longer or stranger word can be split into several pieces."
    },
    {
      title: "Why tokens matter",
      text: "Tokens affect cost, memory, response length, and how much information the AI can consider at once."
    },
    {
      title: "Input and output",
      text: "Input tokens are what you send in. Output tokens are the room you leave for the answer."
    },
    {
      title: "Working room",
      text: "A context window is the AI's short-term reading space. Instructions, files, examples, history, and the answer all compete for that room."
    }
  ];

  return `
    <section class="token-lab-primer" aria-labelledby="token-primer-title">
      <div class="token-primer-lead">
        <p>Start here</p>
        <h3 id="token-primer-title">The more text you give the AI, the more room you use.</h3>
        <span>This lab shows how quickly that space gets used, and what to adjust when the request gets crowded.</span>
      </div>
      <div class="token-primer-grid">
        ${primerCards.map((card) => `
          <article>
            <h4>${escapeHtml(card.title)}</h4>
            <p>${escapeHtml(card.text)}</p>
          </article>
        `).join("")}
      </div>
      <div class="token-use-steps" aria-label="How to use this lab">
        <span>How to use it</span>
        <ol>
          <li>Pick a scenario that looks close to the AI workflow you have in mind.</li>
          <li>Edit the prompt, source material, answer room, model profile, or team scale.</li>
          <li>Watch the status, room-left number, and suggestions to see what changed.</li>
        </ol>
      </div>
      <details class="token-deeper-note">
        <summary>Technical view</summary>
        <p>Real tokenizers, billing rules, model limits, and application designs vary. This lab uses a deterministic local estimate so you can reason about direction, tradeoffs, and failure modes without sending text to a provider.</p>
      </details>
    </section>
  `;
}

function renderMetricCard(key, label, helper) {
  return `
    <div class="token-metric" data-token-metric-card="${escapeAttribute(key)}">
      <span>${escapeHtml(label)}</span>
      <strong data-token-metric="${escapeAttribute(key)}">-</strong>
      <em>${escapeHtml(helper)}</em>
      <small data-token-metric-note="${escapeAttribute(key)}"></small>
    </div>
  `;
}

function renderImpactPanel() {
  return `
    <section class="token-impact-panel" aria-live="polite" aria-labelledby="token-impact-title">
      <div class="token-impact-copy">
        <p>Current read</p>
        <h2 id="token-impact-title" data-token-impact-status>Plenty of room</h2>
        <span data-token-impact-summary>The starting setup leaves the AI room to read the request and write a useful answer.</span>
      </div>
      <div class="token-impact-actions">
        <span>What to try next</span>
        <ul data-token-next-actions></ul>
      </div>
    </section>
  `;
}

function renderPromptPanel() {
  return `
    <section class="token-lab-panel" aria-labelledby="token-prompt-title">
      <div class="token-panel-heading">
        <div>
          <p>01</p>
          <h2 id="token-prompt-title">What the AI receives ${renderInfo("token")}</h2>
        </div>
        <span>Type or paste text into any section. The lab estimates how much working room that text uses.</span>
      </div>
      <div class="token-prompt-grid">
        ${promptSectionOrder.map((section) => renderPromptControl(section)).join("")}
      </div>
    </section>
  `;
}

function renderPromptControl(section) {
  return `
    <div class="token-control token-text-control">
      <div class="token-control-heading">
        <label for="token-${escapeAttribute(section)}">${escapeHtml(promptSectionLabels[section])}</label>
        ${renderInlineHelp(promptSectionHelp[section])}
      </div>
      <textarea id="token-${escapeAttribute(section)}" data-token-prompt="${escapeAttribute(section)}" placeholder="${escapeAttribute(promptPlaceholders[section] || "")}" spellcheck="true"></textarea>
      <div class="token-field-readout">
        <span><strong data-token-section-tokens="${escapeAttribute(section)}">0</strong> est. tokens</span>
        <span data-token-section-percent="${escapeAttribute(section)}">0% of input</span>
      </div>
    </div>
  `;
}

function renderProfilePanel() {
  return `
    <section class="token-lab-panel token-profile-panel" aria-labelledby="token-profile-title">
      <div class="token-panel-heading">
        <div>
          <p>02</p>
          <h2 id="token-profile-title">AI room and cost assumptions ${renderInfo("contextWindow")}</h2>
        </div>
        <span>Profiles are editable teaching assumptions, not claims about a provider or model.</span>
      </div>
      <div class="token-control">
        <div class="token-control-heading">
          <label for="token-profile-select">Profile</label>
          ${renderInlineHelp("Choose a teaching profile, then edit any assumption below.")}
        </div>
        <select id="token-profile-select" data-token-profile-select>
          ${modelProfileOrder.map((profileId) => `<option value="${escapeAttribute(profileId)}">${escapeHtml(defaultProfileLabel(profileId))}</option>`).join("")}
        </select>
      </div>
      <div class="token-profile-grid">
        ${Object.entries(profileFieldLabels).map(([key, [label, helpKey]]) => renderNumberControl("profile", key, label, helpKey, profileFieldSteps[key])).join("")}
      </div>
    </section>
  `;
}

function renderRagPanel() {
  return `
    <section class="token-lab-panel" aria-labelledby="token-rag-title">
      <div class="token-panel-heading">
        <div>
          <p>04</p>
          <h2 id="token-rag-title">Source material added ${renderInfo("rag")}</h2>
        </div>
        <span>Useful source material helps. Too many repeated or weak excerpts still take room from the answer.</span>
      </div>
      <div class="token-control-grid">
        ${renderNumberControl("rag", "chunkCount", ragFieldLabels.chunkCount[0], ragFieldLabels.chunkCount[1], ["number", 0, 100, 1])}
        ${renderNumberControl("rag", "topK", ragFieldLabels.topK[0], ragFieldLabels.topK[1], ["number", 0, 100, 1])}
        ${renderNumberControl("rag", "averageChunkTokens", ragFieldLabels.averageChunkTokens[0], ragFieldLabels.averageChunkTokens[1], ["number", 0, 50000, 50])}
        ${renderNumberControl("rag", "citationOverheadTokens", ragFieldLabels.citationOverheadTokens[0], ragFieldLabels.citationOverheadTokens[1], ["number", 0, 5000, 5])}
        ${renderRangeControl("rag", "relevancePercent", ragFieldLabels.relevancePercent[0], ragFieldLabels.relevancePercent[1], 0, 100, 1, "%")}
        ${renderRangeControl("rag", "noisyDuplicatePercent", ragFieldLabels.noisyDuplicatePercent[0], ragFieldLabels.noisyDuplicatePercent[1], 0, 100, 1, "%")}
      </div>
      <div class="token-mini-dashboard" aria-label="Retrieval readout">
        <div><span>Source tokens</span><strong data-token-rag="retrievalTokens">0</strong></div>
        <div><span>Relevant tokens</span><strong data-token-rag="relevantTokens">0</strong></div>
        <div><span>Repeated/noisy</span><strong data-token-rag="noisyDuplicateTokens">0</strong></div>
        <div><span>Signal/noise</span><strong data-token-rag="signalToNoiseRatio">0</strong></div>
        <div><span>Room used</span><strong data-token-rag="contextPercent">0%</strong></div>
        <div data-token-rag-risk><span>Assessment</span><strong data-token-rag="assessment">No retrieval</strong></div>
      </div>
    </section>
  `;
}

function renderAgentPanel() {
  return `
    <section class="token-lab-panel" aria-labelledby="token-agent-title">
      <div class="token-panel-heading">
        <div>
          <p>05</p>
          <h2 id="token-agent-title">Rework and tool steps ${renderInfo("retryRate")}</h2>
        </div>
        <span>Retries, searches, file reads, and review loops can multiply cost, time, and working-room pressure.</span>
      </div>
      <div class="token-control-grid">
        ${renderRangeControl("agent", "retryRatePercent", agentFieldLabels.retryRatePercent[0], agentFieldLabels.retryRatePercent[1], 0, 200, 1, "%")}
        ${renderRangeControl("agent", "maxSteps", agentFieldLabels.maxSteps[0], agentFieldLabels.maxSteps[1], 0, 50, 1, "")}
        ${renderNumberControl("agent", "averageToolOutputTokens", agentFieldLabels.averageToolOutputTokens[0], agentFieldLabels.averageToolOutputTokens[1], ["number", 0, 50000, 50])}
        ${renderNumberControl("agent", "reflectionFrequency", agentFieldLabels.reflectionFrequency[0], agentFieldLabels.reflectionFrequency[1], ["number", 0, 25, 1])}
        ${renderNumberControl("agent", "reflectionTokenCost", agentFieldLabels.reflectionTokenCost[0], agentFieldLabels.reflectionTokenCost[1], ["number", 0, 50000, 50])}
        ${renderNumberControl("agent", "toolCallPromptOverheadTokens", agentFieldLabels.toolCallPromptOverheadTokens[0], agentFieldLabels.toolCallPromptOverheadTokens[1], ["number", 0, 50000, 10])}
        ${renderNumberControl("agent", "failureRetryPenaltyTokens", agentFieldLabels.failureRetryPenaltyTokens[0], agentFieldLabels.failureRetryPenaltyTokens[1], ["number", 0, 50000, 50])}
      </div>
      <div class="token-mini-dashboard" aria-label="Agent loop readout">
        <div><span>First-pass input</span><strong data-token-agent="firstPassInputTokens">0</strong></div>
        <div><span>Expected rework</span><strong data-token-agent="expectedRetryTokens">0</strong></div>
        <div><span>Tool-loop tokens</span><strong data-token-agent="loopTokens">0</strong></div>
        <div><span>Tool output tokens</span><strong data-token-agent="toolOutputTokens">0</strong></div>
        <div><span>Review tokens</span><strong data-token-agent="reflectionTokens">0</strong></div>
        <div data-token-agent-risk><span>Risk</span><strong data-token-agent="riskLabel">Controlled</strong></div>
      </div>
    </section>
  `;
}

function renderScalePanel() {
  return `
    <section class="token-lab-panel" aria-labelledby="token-scale-title">
      <div class="token-panel-heading">
        <div>
          <p>06</p>
          <h2 id="token-scale-title">Repeated use</h2>
        </div>
        <span>A small per-run budget can matter when many people repeat the same workflow every week.</span>
      </div>
      <div class="token-control-grid">
        ${Object.entries(scaleFieldLabels).map(([key, label]) => renderNumberControl("scale", key, label, "token", ["number", key === "sessionsPerWeek" || key === "weeksPerMonth" || key === "instructorDemoRuns" ? 0 : 1, key === "weeksPerMonth" ? 12 : 100000, 1])).join("")}
      </div>
      <div class="token-mini-dashboard" aria-label="Scale readout">
        <div><span>Per-run tokens</span><strong data-token-scale="perRunTokens">0</strong></div>
        <div><span>Per-run cost</span><strong data-token-scale="perRunCost">$0.00</strong></div>
        <div><span>Per-session cost</span><strong data-token-scale="perSessionCost">$0.00</strong></div>
        <div><span>Weekly cost</span><strong data-token-scale="weeklyCost">$0.00</strong></div>
        <div><span>Monthly cost</span><strong data-token-scale="monthlyCost">$0.00</strong></div>
        <div><span>Monthly output time</span><strong data-token-scale="monthlyLatency">0 sec</strong></div>
      </div>
    </section>
  `;
}

function renderContextPanel() {
  return `
    <section class="token-lab-panel token-context-panel" aria-labelledby="token-context-title">
      <div class="token-panel-heading">
        <div>
          <p>03</p>
          <h2 id="token-context-title">Working-room pressure ${renderInfo("truncation")}</h2>
        </div>
        <span>Input plus answer room is compared against the selected AI working room.</span>
      </div>
      <div class="token-context-stats">
        <div><span>Total input</span><strong data-token-context="input">0</strong></div>
        <div><span>Answer room</span><strong data-token-context="output">0</strong></div>
        <div><span>Working room</span><strong data-token-context="window">0</strong></div>
        <div><span>Remaining</span><strong data-token-context="remaining">0</strong></div>
        <div><span>Utilization</span><strong data-token-context="used">0%</strong></div>
        <div><span>Output room</span><strong data-token-context="outputPressure">Low</strong></div>
      </div>
      <div class="token-context-tank" role="img" aria-label="AI working room usage by prompt section and answer room">
        <div class="token-context-bar" data-token-context-bar></div>
      </div>
      <div class="token-context-legend" data-token-context-legend></div>
      <p class="token-context-warning" data-token-context-warning>
        Context is currently within the selected profile window.
      </p>
    </section>
  `;
}

function renderExplanationPanel() {
  return `
    <section class="token-lab-panel token-explanation-panel" aria-labelledby="token-explanation-title">
      <div class="token-panel-heading">
        <div>
          <p>07</p>
          <h2 id="token-explanation-title">Why the numbers moved</h2>
        </div>
        <span>Plain-language explanation of the biggest budget drivers.</span>
      </div>
      <ol class="token-explanation-list" data-token-explanations></ol>
    </section>
  `;
}

function renderNumberControl(scope, key, label, helpKey, config) {
  const [, min, max, step] = config;
  return `
    <div class="token-control">
      <div class="token-control-heading">
        <label for="token-${escapeAttribute(scope)}-${escapeAttribute(key)}">${escapeHtml(label)}</label>
        ${renderInfo(helpKey)}
      </div>
      <input
        id="token-${escapeAttribute(scope)}-${escapeAttribute(key)}"
        data-token-${escapeAttribute(scope)}-field="${escapeAttribute(key)}"
        type="number"
        min="${escapeAttribute(min)}"
        max="${escapeAttribute(max)}"
        step="${escapeAttribute(step)}"
      />
    </div>
  `;
}

function renderRangeControl(scope, key, label, helpKey, min, max, step, suffix) {
  return `
    <div class="token-control token-range-control">
      <div class="token-control-heading">
        <label for="token-${escapeAttribute(scope)}-${escapeAttribute(key)}">${escapeHtml(label)}</label>
        ${renderInfo(helpKey)}
      </div>
      <input
        id="token-${escapeAttribute(scope)}-${escapeAttribute(key)}"
        data-token-${escapeAttribute(scope)}-field="${escapeAttribute(key)}"
        data-token-range="${escapeAttribute(`${scope}.${key}`)}"
        type="range"
        min="${escapeAttribute(min)}"
        max="${escapeAttribute(max)}"
        step="${escapeAttribute(step)}"
      />
      <output data-token-range-value="${escapeAttribute(`${scope}.${key}`)}">0${escapeHtml(suffix)}</output>
    </div>
  `;
}

function syncControls(container, state) {
  container.querySelectorAll("[data-token-prompt]").forEach((input) => {
    input.value = state.promptSections[input.dataset.tokenPrompt] || "";
  });
  const profileSelect = container.querySelector("[data-token-profile-select]");
  if (profileSelect) profileSelect.value = state.selectedProfileId;
  syncProfileFields(container, state);
  syncObjectFields(container, "rag", state.rag);
  syncObjectFields(container, "agent", state.agent);
  syncObjectFields(container, "scale", state.scale);
  container.querySelectorAll("[data-token-preset]").forEach((button) => {
    button.setAttribute("aria-pressed", button.dataset.tokenPreset === state.activePreset ? "true" : "false");
  });
}

function syncProfileFields(container, state) {
  const profile = state.profiles[state.selectedProfileId];
  container.querySelectorAll("[data-token-profile-field]").forEach((input) => {
    input.value = profile[input.dataset.tokenProfileField];
  });
}

function syncObjectFields(container, scope, values) {
  container.querySelectorAll(`[data-token-${scope}-field]`).forEach((input) => {
    const key = input.getAttribute(`data-token-${scope}-field`);
    input.value = values[key];
  });
}

function readStateFromControls(container, currentState) {
  const next = sanitizeTokenBudgetState(currentState);
  container.querySelectorAll("[data-token-prompt]").forEach((input) => {
    next.promptSections[input.dataset.tokenPrompt] = input.value;
  });
  const profileSelect = container.querySelector("[data-token-profile-select]");
  if (profileSelect) next.selectedProfileId = profileSelect.value;
  const profile = next.profiles[next.selectedProfileId];
  container.querySelectorAll("[data-token-profile-field]").forEach((input) => {
    profile[input.dataset.tokenProfileField] = Number(input.value);
  });
  readObjectFields(container, "rag", next.rag);
  readObjectFields(container, "agent", next.agent);
  readObjectFields(container, "scale", next.scale);
  return sanitizeTokenBudgetState(next);
}

function readObjectFields(container, scope, target) {
  container.querySelectorAll(`[data-token-${scope}-field]`).forEach((input) => {
    const key = input.getAttribute(`data-token-${scope}-field`);
    target[key] = Number(input.value);
  });
}

function updateLab(container, state) {
  const metrics = calculateTokenBudget(state);
  updateDashboard(container, metrics);
  updatePromptReadouts(container, metrics);
  updateRangeOutputs(container, metrics.state);
  updateRagReadouts(container, metrics);
  updateAgentReadouts(container, metrics);
  updateScaleReadouts(container, metrics);
  updateContextPanel(container, metrics);
  updateExplanations(container, metrics);
  updateImpactPanel(container, metrics);
  updatePresetButtons(container, metrics.state.activePreset);
}

function updateDashboard(container, metrics) {
  setMetric(container, "inputTokens", formatInteger(metrics.tokens.firstPassInputTokens));
  setMetric(container, "outputTokens", formatInteger(metrics.tokens.outputTokens));
  setMetric(container, "reasoningTokens", formatInteger(metrics.tokens.effectiveReasoningOutputTokens));
  setMetric(container, "runCost", formatCost(metrics.costs.totalRunCost));
  setMetric(container, "contextUsed", formatPercent(metrics.context.contextUsedPercent));
  setMetric(container, "remainingContext", formatInteger(metrics.context.remainingContextTokens));
  setMetric(container, "risk", metrics.context.riskLabel);
  setMetric(container, "latency", formatDuration(metrics.latency.totalLatencySeconds));
  setMetric(container, "monthlyCost", formatCost(metrics.scale.monthlyCost));
  setRisk(container, "[data-token-metric-card='risk']", metrics.context.riskLabel);
  setMetricNote(container, "inputTokens", buildDeltaNote(metrics.tokens.firstPassInputTokens - baselineMetrics.tokens.firstPassInputTokens, "clean prompt"));
  setMetricNote(container, "outputTokens", "Reserved before the answer starts");
  setMetricNote(container, "reasoningTokens", `${formatDecimal(metrics.profile.reasoningMultiplier)}x answer-work assumption`);
  setMetricNote(container, "runCost", "Teaching estimate, not a quote");
  setMetricNote(container, "contextUsed", `${formatInteger(metrics.context.remainingUsableContextTokens)} tokens still open`);
  setMetricNote(container, "remainingContext", metrics.context.overflow ? "Below zero means the request is too large" : "More room means more text can fit");
  setMetricNote(container, "risk", "Driven by input plus answer room");
  setMetricNote(container, "latency", "Includes rework and tool-step assumptions");
  setMetricNote(container, "monthlyCost", `${formatInteger(metrics.scale.monthlyRuns)} estimated runs/month`);
}

function updatePromptReadouts(container, metrics) {
  for (const section of promptSectionOrder) {
    setText(container, `[data-token-section-tokens="${section}"]`, formatInteger(metrics.promptSections[section].tokens));
    setText(container, `[data-token-section-percent="${section}"]`, `${formatPercent(metrics.promptSections[section].percentOfInput)} of input`);
  }
}

function updateRangeOutputs(container, state) {
  const rangeValues = {
    "rag.relevancePercent": `${Math.round(state.rag.relevancePercent)}%`,
    "rag.noisyDuplicatePercent": `${Math.round(state.rag.noisyDuplicatePercent)}%`,
    "agent.retryRatePercent": `${Math.round(state.agent.retryRatePercent)}%`,
    "agent.maxSteps": `${Math.round(state.agent.maxSteps)}`
  };
  for (const [key, value] of Object.entries(rangeValues)) {
    setText(container, `[data-token-range-value="${key}"]`, value);
  }
}

function updateRagReadouts(container, metrics) {
  setText(container, "[data-token-rag='retrievalTokens']", formatInteger(metrics.rag.retrievalTokens));
  setText(container, "[data-token-rag='relevantTokens']", formatInteger(metrics.rag.relevantTokens));
  setText(container, "[data-token-rag='noisyDuplicateTokens']", formatInteger(metrics.rag.noisyDuplicateTokens));
  setText(container, "[data-token-rag='signalToNoiseRatio']", formatDecimal(metrics.rag.signalToNoiseRatio));
  setText(container, "[data-token-rag='contextPercent']", formatPercent(metrics.rag.contextPercent));
  setText(container, "[data-token-rag='assessment']", metrics.rag.assessment);
  setRisk(container, "[data-token-rag-risk]", metrics.rag.assessment);
}

function updateAgentReadouts(container, metrics) {
  const expectedRetryTokens = metrics.tokens.expectedRetryInputTokens + metrics.tokens.expectedRetryOutputTokens;
  setText(container, "[data-token-agent='firstPassInputTokens']", formatInteger(metrics.tokens.firstPassInputTokens));
  setText(container, "[data-token-agent='expectedRetryTokens']", formatInteger(expectedRetryTokens));
  setText(container, "[data-token-agent='loopTokens']", formatInteger(metrics.agent.loopTokens));
  setText(container, "[data-token-agent='toolOutputTokens']", formatInteger(metrics.agent.toolOutputTokens));
  setText(container, "[data-token-agent='reflectionTokens']", formatInteger(metrics.agent.reflectionTokens));
  setText(container, "[data-token-agent='riskLabel']", metrics.agent.riskLabel);
  setRisk(container, "[data-token-agent-risk]", metrics.agent.riskLabel);
}

function updateScaleReadouts(container, metrics) {
  setText(container, "[data-token-scale='perRunTokens']", formatInteger(metrics.scale.perRunTokens));
  setText(container, "[data-token-scale='perRunCost']", formatCost(metrics.scale.perRunCost));
  setText(container, "[data-token-scale='perSessionCost']", formatCost(metrics.scale.perSessionCost));
  setText(container, "[data-token-scale='weeklyCost']", formatCost(metrics.scale.weeklyCost));
  setText(container, "[data-token-scale='monthlyCost']", formatCost(metrics.scale.monthlyCost));
  setText(container, "[data-token-scale='monthlyLatency']", formatDuration(metrics.scale.monthlyLatencySeconds));
}

function updateContextPanel(container, metrics) {
  setText(container, "[data-token-context='input']", formatInteger(metrics.tokens.firstPassInputTokens));
  setText(container, "[data-token-context='output']", formatInteger(metrics.tokens.outputTokens));
  setText(container, "[data-token-context='window']", formatInteger(metrics.context.contextWindowTokens));
  setText(container, "[data-token-context='remaining']", formatInteger(metrics.context.remainingContextTokens));
  setText(container, "[data-token-context='used']", formatPercent(metrics.context.contextUsedPercent));
  setText(container, "[data-token-context='outputPressure']", metrics.context.outputPressureLabel);

  const bar = container.querySelector("[data-token-context-bar]");
  if (bar) {
    bar.innerHTML = metrics.tankSegments
      .filter((segment) => segment.tokens > 0 || segment.key === "remaining")
      .map((segment) => `
        <span
          class="token-context-segment"
          title="${escapeAttribute(`${segment.label}: ${formatInteger(segment.tokens)} tokens`)}"
          style="--segment-color: ${escapeAttribute(segment.color)}; flex-basis: ${Math.max(0.8, Math.min(100, segment.percentOfWindow))}%"
        ></span>
      `).join("");
  }

  const legend = container.querySelector("[data-token-context-legend]");
  if (legend) {
    legend.innerHTML = metrics.tankSegments
      .filter((segment) => segment.tokens > 0 || segment.key === "remaining")
      .map((segment) => `
        <span><i style="background: ${escapeAttribute(segment.color)}"></i>${escapeHtml(segment.label)} <strong>${formatInteger(segment.tokens)}</strong></span>
      `).join("");
  }

  const warning = container.querySelector("[data-token-context-warning]");
  if (warning) {
    warning.textContent = buildContextWarning(metrics);
    warning.dataset.tokenRisk = riskToken(metrics.context.riskLabel);
  }
}

function updateExplanations(container, metrics) {
  const explanations = buildTokenBudgetExplanations(metrics, baselineMetrics);
  const list = container.querySelector("[data-token-explanations]");
  if (!list) return;
  list.innerHTML = explanations.map((text) => `<li>${escapeHtml(text)}</li>`).join("");
}

function updateImpactPanel(container, metrics) {
  setText(container, "[data-token-impact-status]", metrics.context.riskLabel);
  setText(container, "[data-token-impact-summary]", buildImpactSummary(metrics));
  setRisk(container, ".token-impact-panel", metrics.context.riskLabel);

  const actions = container.querySelector("[data-token-next-actions]");
  if (actions) {
    actions.innerHTML = buildNextActions(metrics).map((action) => `<li>${escapeHtml(action)}</li>`).join("");
  }
}

function updatePresetButtons(container, activePreset) {
  container.querySelectorAll("[data-token-preset]").forEach((button) => {
    button.setAttribute("aria-pressed", button.dataset.tokenPreset === activePreset ? "true" : "false");
  });
}

function setMetric(container, key, value) {
  setText(container, `[data-token-metric="${key}"]`, value);
}

function setMetricNote(container, key, value) {
  setText(container, `[data-token-metric-note="${key}"]`, value);
}

function setText(container, selector, value) {
  const element = container.querySelector(selector);
  if (element) element.textContent = value;
}

function setRisk(container, selector, label) {
  const element = container.querySelector(selector);
  if (element) element.dataset.tokenRisk = riskToken(label);
}

function buildContextWarning(metrics) {
  if (metrics.context.overflow) {
    return "Too much input: this request needs more room than the selected profile allows. Split the task, shorten source material, or choose a larger working room.";
  }
  if (metrics.context.riskLabel === "Risk of cutoff") {
    return "Risk of cutoff: there is still room, but the request is close enough to the limit that long answers or extra source text may crowd out important details.";
  }
  if (metrics.context.riskLabel === "Getting tight") {
    return "Getting tight: the AI can still read this setup, but repeated instructions, extra examples, or more source text could make the answer worse.";
  }
  if (metrics.context.riskLabel === "Watch the room") {
    return "Watch the room: the setup is workable, but the largest section below is worth checking before adding more material.";
  }
  return "Plenty of room: the selected profile can fit the current input and still has space reserved for the answer.";
}

function buildImpactSummary(metrics) {
  const largest = largestPromptContributor(metrics);
  const used = formatPercent(metrics.context.contextUsedPercent);
  const remaining = formatInteger(Math.abs(metrics.context.remainingContextTokens));

  if (metrics.context.overflow) {
    return `Input plus answer room is ${remaining} tokens over the selected working room. The biggest space user is ${largest.label}, so that is the first place to trim.`;
  }
  if (metrics.context.riskLabel === "Risk of cutoff" || metrics.context.riskLabel === "Getting tight") {
    return `Input plus answer room now uses ${used} of the AI working room. ${largest.label} is using the most space, so adding more there will reduce answer quality first.`;
  }
  if (metrics.rag.assessment === "Burying signal") {
    return `Source material is adding a lot of repeated or weak text. That can make the useful evidence harder for the AI to use.`;
  }
  if (metrics.agent.riskLabel === "Runaway risk" || metrics.agent.riskLabel === "Expensive") {
    return `Tool steps and rework are increasing the budget. Large tool results can turn a simple request into a crowded one.`;
  }
  return `This setup uses ${used} of the AI working room and leaves ${formatInteger(metrics.context.remainingUsableContextTokens)} tokens open for more material or safer answer room.`;
}

function buildNextActions(metrics) {
  if (metrics.context.overflow) {
    return [
      "Split the task into smaller requests.",
      "Shorten pasted source material, examples, or chat history.",
      "Reserve enough room for the answer instead of forcing everything into one request."
    ];
  }

  if (metrics.context.riskLabel === "Risk of cutoff" || metrics.context.riskLabel === "Getting tight") {
    return [
      "Remove repeated instructions or examples.",
      "Summarize source material first, then ask the AI to work from the summary.",
      "Ask for a shorter answer when a short answer is actually acceptable."
    ];
  }

  if (metrics.rag.assessment === "Burying signal") {
    return [
      "Lower the number of source pieces added.",
      "Keep only the strongest excerpts instead of every related note.",
      "Remove duplicate or noisy source text before sending the request."
    ];
  }

  if (metrics.agent.riskLabel === "Runaway risk" || metrics.agent.riskLabel === "Expensive") {
    return [
      "Limit tool steps before the agent runs.",
      "Trim tool results before carrying them into the next step.",
      "Lower the chance of rework by making success criteria clearer."
    ];
  }

  return [
    "Try the Too much input preset to see what cutoff risk looks like.",
    "Paste source text into Source material and watch the room-left number.",
    "Increase Answer room reserved to see how longer answers compete with input."
  ];
}

function largestPromptContributor(metrics) {
  return promptSectionOrder
    .map((key) => metrics.promptSections[key])
    .sort((a, b) => b.tokens - a.tokens)[0] || { label: "App overhead", tokens: 0 };
}

function buildDeltaNote(delta, label) {
  const value = Math.round(Number(delta) || 0);
  if (!value) return `Matches ${label}`;
  return `${value > 0 ? "+" : ""}${formatInteger(value)} vs ${label}`;
}

function renderInfo(key) {
  return renderInlineHelp(termHelp[key] || "");
}

function renderInlineHelp(text) {
  helpIdCounter += 1;
  const id = `token-help-${helpIdCounter}`;
  return `
    <span class="token-help">
      <button type="button" aria-label="${escapeAttribute(text)}" aria-describedby="${escapeAttribute(id)}">?</button>
      <span id="${escapeAttribute(id)}" role="tooltip">${escapeHtml(text)}</span>
    </span>
  `;
}

function defaultProfileLabel(profileId) {
  const labels = {
    smallFast: "Small / Fast",
    balanced: "Balanced",
    largeDeep: "Large / Deep",
    agentic: "Agentic"
  };
  return labels[profileId] || profileId;
}

function riskToken(label = "") {
  return String(label).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "neutral";
}

function formatInteger(value) {
  return Math.round(Number(value) || 0).toLocaleString("en-US");
}

function formatCost(value) {
  const number = Number(value) || 0;
  if (number > 0 && number < 0.01) return `$${number.toFixed(4)}`;
  if (number >= 1000) return `$${number.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
  return `$${number.toFixed(2)}`;
}

function formatPercent(value) {
  const number = Number(value) || 0;
  if (Math.abs(number) < 10 && number !== 0) return `${number.toFixed(1)}%`;
  return `${Math.round(number)}%`;
}

function formatDecimal(value) {
  const number = Number(value) || 0;
  if (number >= 10) return number.toFixed(0);
  return number.toFixed(2).replace(/0$/, "").replace(/\.0$/, "");
}

function formatDuration(seconds) {
  const value = Math.max(0, Number(seconds) || 0);
  if (value < 60) return `${value.toFixed(value < 10 ? 1 : 0)} sec`;
  const minutes = value / 60;
  if (minutes < 120) return `${minutes.toFixed(minutes < 10 ? 1 : 0)} min`;
  const hours = minutes / 60;
  return `${hours.toFixed(hours < 10 ? 1 : 0)} hr`;
}

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeAttribute(value = "") {
  return escapeHtml(value).replace(/"/g, "&quot;");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initTokenBudgetLabs, { once: true });
} else {
  initTokenBudgetLabs();
}
