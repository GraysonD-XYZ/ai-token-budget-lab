export const promptSectionOrder = [
  "systemInstructions",
  "userPrompt",
  "fewShotExamples",
  "chatHistory",
  "retrievedDocuments",
  "toolOutputs"
];

export const promptSectionLabels = {
  systemInstructions: "Hidden instructions",
  userPrompt: "User request",
  fewShotExamples: "Examples included",
  chatHistory: "Conversation history",
  retrievedDocuments: "Source material",
  toolOutputs: "Tool results"
};

export const modelProfileOrder = ["smallFast", "balanced", "largeDeep", "agentic"];

export const defaultModelProfiles = {
  smallFast: {
    id: "smallFast",
    label: "Small / Fast",
    contextWindowTokens: 16000,
    inputCostPerMillion: 0.2,
    outputCostPerMillion: 0.8,
    outputTokensPerSecond: 90,
    reasoningMultiplier: 1,
    fixedRequestOverheadTokens: 120,
    reservedOutputTokens: 600,
    toolCallOverheadTokens: 60
  },
  balanced: {
    id: "balanced",
    label: "Balanced",
    contextWindowTokens: 64000,
    inputCostPerMillion: 1,
    outputCostPerMillion: 4,
    outputTokensPerSecond: 45,
    reasoningMultiplier: 1.3,
    fixedRequestOverheadTokens: 200,
    reservedOutputTokens: 1200,
    toolCallOverheadTokens: 120
  },
  largeDeep: {
    id: "largeDeep",
    label: "Large / Deep",
    contextWindowTokens: 128000,
    inputCostPerMillion: 3,
    outputCostPerMillion: 12,
    outputTokensPerSecond: 22,
    reasoningMultiplier: 2.2,
    fixedRequestOverheadTokens: 280,
    reservedOutputTokens: 1800,
    toolCallOverheadTokens: 180
  },
  agentic: {
    id: "agentic",
    label: "Agentic",
    contextWindowTokens: 200000,
    inputCostPerMillion: 2,
    outputCostPerMillion: 10,
    outputTokensPerSecond: 28,
    reasoningMultiplier: 1.8,
    fixedRequestOverheadTokens: 350,
    reservedOutputTokens: 2200,
    toolCallOverheadTokens: 260
  }
};

const defaultState = {
  activePreset: "cleanPrompt",
  selectedProfileId: "balanced",
  promptSections: {
    systemInstructions: "You are a helpful assistant. Answer clearly and stay within the task.",
    userPrompt: "Draft a short explanation of why token budgets matter for a classroom activity.",
    fewShotExamples: "",
    chatHistory: "",
    retrievedDocuments: "",
    toolOutputs: ""
  },
  profiles: defaultModelProfiles,
  rag: {
    chunkCount: 0,
    topK: 0,
    averageChunkTokens: 800,
    relevancePercent: 80,
    noisyDuplicatePercent: 10,
    citationOverheadTokens: 20
  },
  agent: {
    retryRatePercent: 5,
    maxSteps: 0,
    averageToolOutputTokens: 0,
    reflectionFrequency: 0,
    reflectionTokenCost: 250,
    toolCallPromptOverheadTokens: 0,
    failureRetryPenaltyTokens: 200
  },
  scale: {
    users: 25,
    runsPerUser: 2,
    sessionsPerWeek: 1,
    weeksPerMonth: 4,
    classes: 1,
    instructorDemoRuns: 2
  }
};

export const tokenBudgetPresets = {
  cleanPrompt: {
    key: "cleanPrompt",
    label: "Clean prompt",
    description: "Small prompt, little history, no retrieval overload, and low retry risk.",
    selectedProfileId: "balanced",
    promptSections: {
      systemInstructions: "You are a helpful assistant. Answer clearly and stay within the task.",
      userPrompt: "Draft a short explanation of why token budgets matter for a classroom activity.",
      fewShotExamples: "",
      chatHistory: "",
      retrievedDocuments: "",
      toolOutputs: ""
    },
    rag: {
      chunkCount: 0,
      topK: 0,
      averageChunkTokens: 800,
      relevancePercent: 80,
      noisyDuplicatePercent: 10,
      citationOverheadTokens: 20
    },
    agent: {
      retryRatePercent: 5,
      maxSteps: 0,
      averageToolOutputTokens: 0,
      reflectionFrequency: 0,
      reflectionTokenCost: 250,
      toolCallPromptOverheadTokens: 0,
      failureRetryPenaltyTokens: 200
    },
    scale: {
      users: 25,
      runsPerUser: 2,
      sessionsPerWeek: 1,
      weeksPerMonth: 4,
      classes: 1,
      instructorDemoRuns: 2
    }
  },
  tooManyExamples: {
    key: "tooManyExamples",
    label: "Too many examples",
    description: "Example material grows until it competes with the actual task.",
    selectedProfileId: "balanced",
    promptSections: {
      systemInstructions: "You are a careful writing coach. Follow the examples closely and preserve the requested format.",
      userPrompt: "Create a rubric that helps students compare several AI-generated answers.",
      fewShotExamples: repeatedParagraph("Example answer with rubric notes, expected tone, grading criteria, failure modes, and a full revised response.", 55),
      chatHistory: repeatedParagraph("Earlier classroom discussion about prompt style and grading preferences.", 10),
      retrievedDocuments: "",
      toolOutputs: ""
    },
    rag: {
      chunkCount: 2,
      topK: 2,
      averageChunkTokens: 700,
      relevancePercent: 75,
      noisyDuplicatePercent: 15,
      citationOverheadTokens: 20
    },
    agent: {
      retryRatePercent: 8,
      maxSteps: 0,
      averageToolOutputTokens: 0,
      reflectionFrequency: 0,
      reflectionTokenCost: 250,
      toolCallPromptOverheadTokens: 0,
      failureRetryPenaltyTokens: 200
    },
    scale: {
      users: 30,
      runsPerUser: 2,
      sessionsPerWeek: 1,
      weeksPerMonth: 4,
      classes: 1,
      instructorDemoRuns: 2
    }
  },
  ragOverload: {
    key: "ragOverload",
    label: "Source overload",
    description: "Many large chunks with mediocre relevance and duplicate context.",
    selectedProfileId: "balanced",
    promptSections: {
      systemInstructions: "Answer from the supplied course material and cite the strongest sources.",
      userPrompt: "Explain the policy tradeoffs and identify which passages support the recommendation.",
      fewShotExamples: "",
      chatHistory: repeatedParagraph("The student asked for additional background and the assistant summarized several related but not central points.", 12),
      retrievedDocuments: "The retrieval system attached course excerpts, source titles, section labels, and repeated context from similar notes.",
      toolOutputs: ""
    },
    rag: {
      chunkCount: 28,
      topK: 24,
      averageChunkTokens: 900,
      relevancePercent: 38,
      noisyDuplicatePercent: 58,
      citationOverheadTokens: 35
    },
    agent: {
      retryRatePercent: 12,
      maxSteps: 1,
      averageToolOutputTokens: 350,
      reflectionFrequency: 0,
      reflectionTokenCost: 250,
      toolCallPromptOverheadTokens: 80,
      failureRetryPenaltyTokens: 300
    },
    scale: {
      users: 40,
      runsPerUser: 2,
      sessionsPerWeek: 1,
      weeksPerMonth: 4,
      classes: 1,
      instructorDemoRuns: 3
    }
  },
  agentRetryLoop: {
    key: "agentRetryLoop",
    label: "Agent retry loop",
    description: "Multiple tool steps, reflections, and a retry rate that can compound.",
    selectedProfileId: "agentic",
    promptSections: {
      systemInstructions: "Plan, call tools when useful, inspect results, and revise before finalizing.",
      userPrompt: "Investigate why a classroom automation produced inconsistent summaries and prepare a fix plan.",
      fewShotExamples: "",
      chatHistory: repeatedParagraph("The previous run failed validation and the user asked the agent to keep investigating before answering.", 18),
      retrievedDocuments: "",
      toolOutputs: "Initial tool output: log excerpts, route checks, and a partial validation summary."
    },
    rag: {
      chunkCount: 8,
      topK: 8,
      averageChunkTokens: 650,
      relevancePercent: 68,
      noisyDuplicatePercent: 24,
      citationOverheadTokens: 30
    },
    agent: {
      retryRatePercent: 55,
      maxSteps: 10,
      averageToolOutputTokens: 1400,
      reflectionFrequency: 2,
      reflectionTokenCost: 420,
      toolCallPromptOverheadTokens: 180,
      failureRetryPenaltyTokens: 900
    },
    scale: {
      users: 12,
      runsPerUser: 3,
      sessionsPerWeek: 2,
      weeksPerMonth: 4,
      classes: 1,
      instructorDemoRuns: 2
    }
  },
  classroomScale: {
    key: "classroomScale",
    label: "Classroom at scale",
    description: "Moderate usage becomes meaningful when many students repeat it weekly.",
    selectedProfileId: "balanced",
    promptSections: {
      systemInstructions: "Help students practice AI literacy. Keep explanations concrete and ask for evidence.",
      userPrompt: "Review a student's prompt and suggest a cleaner version with a short rationale.",
      fewShotExamples: repeatedParagraph("Student prompt, instructor feedback, improved prompt, and grading note.", 8),
      chatHistory: repeatedParagraph("One prior turn where the student described the assignment.", 5),
      retrievedDocuments: "",
      toolOutputs: ""
    },
    rag: {
      chunkCount: 4,
      topK: 4,
      averageChunkTokens: 600,
      relevancePercent: 82,
      noisyDuplicatePercent: 12,
      citationOverheadTokens: 25
    },
    agent: {
      retryRatePercent: 10,
      maxSteps: 1,
      averageToolOutputTokens: 300,
      reflectionFrequency: 0,
      reflectionTokenCost: 250,
      toolCallPromptOverheadTokens: 60,
      failureRetryPenaltyTokens: 200
    },
    scale: {
      users: 180,
      runsPerUser: 4,
      sessionsPerWeek: 2,
      weeksPerMonth: 4,
      classes: 2,
      instructorDemoRuns: 6
    }
  },
  contextOverflow: {
    key: "contextOverflow",
    label: "Too much input",
    description: "Input plus answer room exceeds the selected AI working room.",
    selectedProfileId: "smallFast",
    promptSections: {
      systemInstructions: repeatedParagraph("Detailed policy instruction with formatting rules and edge cases.", 12),
      userPrompt: "Summarize all of the attached material and produce a long comparative answer.",
      fewShotExamples: repeatedParagraph("Long example answer with full rubric, counterexample, and instructor notes.", 75),
      chatHistory: repeatedParagraph("Prior conversation turn containing an earlier draft, corrections, and follow-up constraints.", 90),
      retrievedDocuments: "Several source packets are included below.",
      toolOutputs: ""
    },
    rag: {
      chunkCount: 18,
      topK: 18,
      averageChunkTokens: 850,
      relevancePercent: 55,
      noisyDuplicatePercent: 35,
      citationOverheadTokens: 30
    },
    agent: {
      retryRatePercent: 18,
      maxSteps: 3,
      averageToolOutputTokens: 650,
      reflectionFrequency: 3,
      reflectionTokenCost: 300,
      toolCallPromptOverheadTokens: 100,
      failureRetryPenaltyTokens: 400
    },
    scale: {
      users: 45,
      runsPerUser: 2,
      sessionsPerWeek: 1,
      weeksPerMonth: 4,
      classes: 1,
      instructorDemoRuns: 2
    }
  },
  toolOutputExplosion: {
    key: "toolOutputExplosion",
    label: "Tool output explosion",
    description: "Tool results dominate the context and make each run expensive.",
    selectedProfileId: "agentic",
    promptSections: {
      systemInstructions: "Use tools for evidence, but keep only the useful parts.",
      userPrompt: "Analyze the attached export, inspect anomalies, and produce a concise operations summary.",
      fewShotExamples: "",
      chatHistory: repeatedParagraph("The user asked the agent to inspect more rows and include enough detail to support the conclusion.", 10),
      retrievedDocuments: "",
      toolOutputs: repeatedParagraph("Tool output row with timestamp, status, owner, trace id, raw message, and verbose diagnostic fields.", 80)
    },
    rag: {
      chunkCount: 3,
      topK: 3,
      averageChunkTokens: 500,
      relevancePercent: 70,
      noisyDuplicatePercent: 18,
      citationOverheadTokens: 20
    },
    agent: {
      retryRatePercent: 28,
      maxSteps: 8,
      averageToolOutputTokens: 5200,
      reflectionFrequency: 4,
      reflectionTokenCost: 500,
      toolCallPromptOverheadTokens: 220,
      failureRetryPenaltyTokens: 700
    },
    scale: {
      users: 18,
      runsPerUser: 2,
      sessionsPerWeek: 2,
      weeksPerMonth: 4,
      classes: 1,
      instructorDemoRuns: 3
    }
  }
};

export function createDefaultTokenBudgetState() {
  return sanitizeTokenBudgetState(structuredCloneFallback(defaultState));
}

export function applyTokenBudgetPreset(currentState, presetKey) {
  const preset = tokenBudgetPresets[presetKey] || tokenBudgetPresets.cleanPrompt;
  const nextState = structuredCloneFallback(defaultState);
  nextState.activePreset = preset.key;
  nextState.selectedProfileId = preset.selectedProfileId || defaultState.selectedProfileId;
  nextState.promptSections = {
    ...nextState.promptSections,
    ...structuredCloneFallback(preset.promptSections || {})
  };
  nextState.rag = {
    ...nextState.rag,
    ...structuredCloneFallback(preset.rag || {})
  };
  nextState.agent = {
    ...nextState.agent,
    ...structuredCloneFallback(preset.agent || {})
  };
  nextState.scale = {
    ...nextState.scale,
    ...structuredCloneFallback(preset.scale || {})
  };
  nextState.profiles = structuredCloneFallback(defaultModelProfiles);

  if (currentState?.profiles && preset.key === "custom") {
    nextState.profiles = structuredCloneFallback(currentState.profiles);
  }

  return sanitizeTokenBudgetState(nextState);
}

export function sanitizeTokenBudgetState(state = {}) {
  const nextState = {
    ...structuredCloneFallback(defaultState),
    ...structuredCloneFallback(state)
  };

  nextState.promptSections = {};
  for (const section of promptSectionOrder) {
    nextState.promptSections[section] = String(state.promptSections?.[section] ?? defaultState.promptSections[section] ?? "");
  }

  nextState.profiles = sanitizeProfiles(state.profiles);
  nextState.selectedProfileId = modelProfileOrder.includes(state.selectedProfileId)
    ? state.selectedProfileId
    : defaultState.selectedProfileId;

  nextState.rag = {
    chunkCount: cleanNumber(state.rag?.chunkCount, 0, 100, defaultState.rag.chunkCount),
    topK: cleanNumber(state.rag?.topK, 0, 100, defaultState.rag.topK),
    averageChunkTokens: cleanNumber(state.rag?.averageChunkTokens, 0, 50000, defaultState.rag.averageChunkTokens),
    relevancePercent: cleanNumber(state.rag?.relevancePercent, 0, 100, defaultState.rag.relevancePercent),
    noisyDuplicatePercent: cleanNumber(state.rag?.noisyDuplicatePercent, 0, 100, defaultState.rag.noisyDuplicatePercent),
    citationOverheadTokens: cleanNumber(state.rag?.citationOverheadTokens, 0, 5000, defaultState.rag.citationOverheadTokens)
  };

  nextState.agent = {
    retryRatePercent: cleanNumber(state.agent?.retryRatePercent, 0, 200, defaultState.agent.retryRatePercent),
    maxSteps: cleanNumber(state.agent?.maxSteps, 0, 50, defaultState.agent.maxSteps),
    averageToolOutputTokens: cleanNumber(state.agent?.averageToolOutputTokens, 0, 50000, defaultState.agent.averageToolOutputTokens),
    reflectionFrequency: cleanNumber(state.agent?.reflectionFrequency, 0, 25, defaultState.agent.reflectionFrequency),
    reflectionTokenCost: cleanNumber(state.agent?.reflectionTokenCost, 0, 50000, defaultState.agent.reflectionTokenCost),
    toolCallPromptOverheadTokens: cleanNumber(state.agent?.toolCallPromptOverheadTokens, 0, 50000, defaultState.agent.toolCallPromptOverheadTokens),
    failureRetryPenaltyTokens: cleanNumber(state.agent?.failureRetryPenaltyTokens, 0, 50000, defaultState.agent.failureRetryPenaltyTokens)
  };

  nextState.scale = {
    users: cleanNumber(state.scale?.users, 1, 100000, defaultState.scale.users),
    runsPerUser: cleanNumber(state.scale?.runsPerUser, 1, 1000, defaultState.scale.runsPerUser),
    sessionsPerWeek: cleanNumber(state.scale?.sessionsPerWeek, 0, 100, defaultState.scale.sessionsPerWeek),
    weeksPerMonth: cleanNumber(state.scale?.weeksPerMonth, 0, 12, defaultState.scale.weeksPerMonth),
    classes: cleanNumber(state.scale?.classes, 1, 1000, defaultState.scale.classes),
    instructorDemoRuns: cleanNumber(state.scale?.instructorDemoRuns, 0, 1000, defaultState.scale.instructorDemoRuns)
  };

  nextState.activePreset = String(state.activePreset || defaultState.activePreset);
  return nextState;
}

export function estimateTokens(text = "") {
  const value = String(text ?? "").trim();
  if (!value) return 0;

  const words = value.match(/[A-Za-z0-9]+(?:[-'][A-Za-z0-9]+)?/g) || [];
  const punctuation = value.match(/[.,!?;:()[\]{}"'`/<>]/g) || [];
  const codeSignals = value.match(/[{}[\]();=<>|\\]/g) || [];
  const whitespaceRuns = value.match(/\s+/g) || [];
  const proseEstimate = value.length / 3.8;
  const wordEstimate = words.length * 1.22 + punctuation.length * 0.32 + codeSignals.length * 0.45 + whitespaceRuns.length * 0.08;

  return Math.max(1, Math.round(Math.max(proseEstimate, wordEstimate)));
}

export function calculateTokenBudget(inputState = {}) {
  const state = sanitizeTokenBudgetState(inputState);
  const profile = state.profiles[state.selectedProfileId] || state.profiles.balanced;
  const rag = calculateRagLoad(state.rag, profile.contextWindowTokens);
  const agent = calculateAgentLoopBudget(state.agent, profile);

  const promptSections = {};
  let promptTextTokens = 0;
  for (const section of promptSectionOrder) {
    const textTokens = estimateTokens(state.promptSections[section]);
    promptSections[section] = {
      key: section,
      label: promptSectionLabels[section],
      textTokens,
      addedTokens: 0,
      tokens: textTokens,
      percentOfInput: 0
    };
    promptTextTokens += textTokens;
  }

  promptSections.retrievedDocuments.addedTokens = rag.retrievalTokens;
  promptSections.retrievedDocuments.tokens += rag.retrievalTokens;
  promptSections.toolOutputs.addedTokens = agent.loopTokens;
  promptSections.toolOutputs.tokens += agent.loopTokens;

  const sectionInputTokens = promptSectionOrder.reduce((sum, key) => sum + promptSections[key].tokens, 0);
  const firstPassInputTokens = Math.round(sectionInputTokens + profile.fixedRequestOverheadTokens);
  const outputTokens = Math.round(profile.reservedOutputTokens);
  const retryRate = state.agent.retryRatePercent / 100;
  const expectedRetryInputTokens = Math.round((firstPassInputTokens + state.agent.failureRetryPenaltyTokens) * retryRate);
  const expectedRetryOutputTokens = Math.round(outputTokens * retryRate);
  const totalBillableInputTokens = firstPassInputTokens + expectedRetryInputTokens;
  const totalBillableOutputTokens = outputTokens + expectedRetryOutputTokens;
  const inputCost = (totalBillableInputTokens / 1_000_000) * profile.inputCostPerMillion;
  const baseOutputCost = (totalBillableOutputTokens / 1_000_000) * profile.outputCostPerMillion;
  const reasoningAdjustedOutputCost = baseOutputCost * profile.reasoningMultiplier;
  const totalRunCost = inputCost + reasoningAdjustedOutputCost;
  const retryCost = retryRate > 0
    ? totalRunCost - (((firstPassInputTokens / 1_000_000) * profile.inputCostPerMillion) + ((outputTokens / 1_000_000) * profile.outputCostPerMillion * profile.reasoningMultiplier))
    : 0;
  const contextRequiredTokens = firstPassInputTokens + outputTokens;
  const remainingContextTokens = profile.contextWindowTokens - contextRequiredTokens;
  const contextUsedPercent = profile.contextWindowTokens > 0
    ? (contextRequiredTokens / profile.contextWindowTokens) * 100
    : 100;
  const overflow = contextRequiredTokens > profile.contextWindowTokens;
  const outputRoomPressurePercent = profile.contextWindowTokens > 0
    ? (outputTokens / profile.contextWindowTokens) * 100
    : 0;
  const baseLatencySeconds = safeDivide(outputTokens, profile.outputTokensPerSecond) * Math.max(profile.reasoningMultiplier, 0.25);
  const retryLatencySeconds = baseLatencySeconds * retryRate;
  const agentLatencySeconds = agent.maxSteps * 1.2 + agent.reflectionCount * 0.4;
  const totalLatencySeconds = baseLatencySeconds + retryLatencySeconds + agentLatencySeconds;

  for (const section of promptSectionOrder) {
    promptSections[section].percentOfInput = firstPassInputTokens > 0
      ? (promptSections[section].tokens / firstPassInputTokens) * 100
      : 0;
  }

  const context = {
    contextWindowTokens: profile.contextWindowTokens,
    contextRequiredTokens,
    remainingContextTokens,
    remainingUsableContextTokens: Math.max(0, remainingContextTokens),
    contextUsedPercent,
    overflow,
    outputRoomPressurePercent,
    riskLabel: contextRiskLabel(contextUsedPercent, overflow),
    outputPressureLabel: outputPressureLabel(outputRoomPressurePercent, overflow)
  };

  const costs = {
    inputCost,
    baseOutputCost,
    reasoningAdjustedOutputCost,
    reasoningMultiplierImpactCost: Math.max(0, reasoningAdjustedOutputCost - baseOutputCost),
    retryCost,
    totalRunCost
  };

  const tokens = {
    promptTextTokens,
    sectionInputTokens,
    firstPassInputTokens,
    outputTokens,
    expectedRetryInputTokens,
    expectedRetryOutputTokens,
    totalBillableInputTokens,
    totalBillableOutputTokens,
    totalBillableTokens: totalBillableInputTokens + totalBillableOutputTokens,
    effectiveReasoningOutputTokens: Math.round(totalBillableOutputTokens * profile.reasoningMultiplier)
  };

  const scale = calculateScaleBudget(state.scale, totalRunCost, tokens.totalBillableTokens, totalLatencySeconds);
  const tankSegments = buildContextTankSegments(promptSections, outputTokens, context);

  return {
    state,
    profile,
    promptSections,
    rag,
    agent,
    context,
    costs,
    tokens,
    scale,
    latency: {
      baseLatencySeconds,
      retryLatencySeconds,
      agentLatencySeconds,
      totalLatencySeconds
    },
    tankSegments
  };
}

export function calculateRagLoad(inputRag = {}, contextWindowTokens = defaultModelProfiles.balanced.contextWindowTokens) {
  const rag = sanitizeTokenBudgetState({ rag: inputRag }).rag;
  const effectiveChunks = rag.topK > 0 ? Math.min(rag.chunkCount, rag.topK) : rag.chunkCount;
  const retrievalTokens = Math.round(effectiveChunks * (rag.averageChunkTokens + rag.citationOverheadTokens));
  const relevantTokens = Math.round(retrievalTokens * (rag.relevancePercent / 100));
  const noisyDuplicateTokens = Math.round(retrievalTokens * (rag.noisyDuplicatePercent / 100));
  const contextPercent = contextWindowTokens > 0 ? (retrievalTokens / contextWindowTokens) * 100 : 0;
  const signalToNoiseRatio = noisyDuplicateTokens > 0
    ? relevantTokens / noisyDuplicateTokens
    : relevantTokens > 0 ? relevantTokens : 0;

  return {
    ...rag,
    effectiveChunks,
    retrievalTokens,
    relevantTokens,
    noisyDuplicateTokens,
    contextPercent,
    signalToNoiseRatio,
    assessment: ragAssessment({
      retrievalTokens,
      contextPercent,
      relevancePercent: rag.relevancePercent,
      noisyDuplicatePercent: rag.noisyDuplicatePercent,
      signalToNoiseRatio,
      effectiveChunks
    })
  };
}

export function calculateAgentLoopBudget(inputAgent = {}, profile = defaultModelProfiles.balanced) {
  const agent = sanitizeTokenBudgetState({ agent: inputAgent }).agent;
  const maxSteps = Math.round(agent.maxSteps);
  const retryRate = agent.retryRatePercent / 100;
  const perStepOverheadTokens = profile.toolCallOverheadTokens + agent.toolCallPromptOverheadTokens;
  const toolCallOverheadTokens = Math.round(maxSteps * perStepOverheadTokens);
  const toolOutputTokens = Math.round(maxSteps * agent.averageToolOutputTokens);
  const reflectionCount = agent.reflectionFrequency > 0
    ? Math.floor(maxSteps / agent.reflectionFrequency)
    : 0;
  const reflectionTokens = Math.round(reflectionCount * agent.reflectionTokenCost);
  const loopTokens = toolCallOverheadTokens + toolOutputTokens + reflectionTokens;
  const riskLabel = agentRiskLabel({
    retryRate,
    maxSteps,
    loopTokens,
    averageToolOutputTokens: agent.averageToolOutputTokens,
    contextWindowTokens: profile.contextWindowTokens
  });

  return {
    ...agent,
    retryRate,
    maxSteps,
    expectedRetryMultiplier: 1 + retryRate,
    perStepOverheadTokens,
    toolCallOverheadTokens,
    toolOutputTokens,
    reflectionCount,
    reflectionTokens,
    loopTokens,
    riskLabel
  };
}

export function buildTokenBudgetExplanations(metrics, baselineMetrics = calculateTokenBudget(createDefaultTokenBudgetState())) {
  const candidates = [];
  const contextWindow = metrics.context.contextWindowTokens || 1;

  if (metrics.context.overflow) {
    candidates.push({
      score: 1_000_000,
      text: `This setup is too large because the input plus reserved answer room is ${formatWhole(Math.abs(metrics.context.remainingContextTokens))} tokens bigger than the selected AI working room.`
    });
  }

  const contributors = promptSectionOrder
    .map((key) => metrics.promptSections[key])
    .filter((section) => section.tokens > 0)
    .sort((a, b) => b.tokens - a.tokens);

  if (contributors[0]) {
    candidates.push({
      score: contributors[0].tokens * 100,
      text: `${contributors[0].label} uses the most room at about ${formatWhole(contributors[0].tokens)} tokens. Shortening that section will usually move the budget the most.`
    });
  }

  const retrievalDelta = metrics.rag.retrievalTokens - baselineMetrics.rag.retrievalTokens;
  if (metrics.rag.retrievalTokens > 0) {
    candidates.push({
      score: Math.max(metrics.rag.retrievalTokens, Math.abs(retrievalDelta)) * 90,
      text: `Source material added ${formatWhole(metrics.rag.retrievalTokens)} input tokens and used ${formatPercent(metrics.rag.contextPercent)} of the selected working room.`
    });
  }

  if (metrics.agent.loopTokens > 0) {
    candidates.push({
      score: metrics.agent.loopTokens * 95,
      text: `Tool steps and review loops added ${formatWhole(metrics.agent.loopTokens)} tokens before retries. Large tool results can crowd out the final answer.`
    });
  }

  if (metrics.costs.retryCost > 0) {
    const retryCostPercent = metrics.costs.totalRunCost > 0
      ? (metrics.costs.retryCost / metrics.costs.totalRunCost) * 100
      : 0;
    candidates.push({
      score: metrics.costs.retryCost * 10_000,
      text: `Rework assumptions account for about ${formatPercent(retryCostPercent)} of the estimated per-run cost.`
    });
  }

  const monthlyDelta = metrics.scale.monthlyCost - baselineMetrics.scale.monthlyCost;
  if (Math.abs(monthlyDelta) > 0.01) {
    const deltaPercent = baselineMetrics.scale.monthlyCost > 0
      ? (monthlyDelta / baselineMetrics.scale.monthlyCost) * 100
      : 0;
    candidates.push({
      score: Math.abs(monthlyDelta) * 10_000,
      text: `Repeating this workflow across the class or team changes estimated monthly cost by ${formatPercent(deltaPercent)} versus the clean prompt baseline.`
    });
  }

  if (metrics.profile.reasoningMultiplier > baselineMetrics.profile.reasoningMultiplier) {
    candidates.push({
      score: metrics.costs.reasoningMultiplierImpactCost * 10_000,
      text: `The ${metrics.profile.label} profile raises estimated answer cost because its extra reasoning assumption is ${formatDecimal(metrics.profile.reasoningMultiplier)}x.`
    });
  }

  if (metrics.tokens.outputTokens > 0) {
    candidates.push({
      score: metrics.tokens.outputTokens * 50,
      text: `The answer room reserve sets aside ${formatWhole(metrics.tokens.outputTokens)} tokens, so that space cannot be used for instructions or source material.`
    });
  }

  const unique = [];
  const seen = new Set();
  for (const item of candidates.sort((a, b) => b.score - a.score)) {
    if (seen.has(item.text)) continue;
    unique.push(item.text);
    seen.add(item.text);
    if (unique.length === 3) break;
  }

  return unique.length ? unique : ["This is a clean, low-pressure setup with no large source-material, rework, or scale driver."];
}

function sanitizeProfiles(inputProfiles = {}) {
  const profiles = {};
  for (const key of modelProfileOrder) {
    const fallback = defaultModelProfiles[key];
    const input = inputProfiles?.[key] || {};
    profiles[key] = {
      id: fallback.id,
      label: fallback.label,
      contextWindowTokens: cleanNumber(input.contextWindowTokens, 1000, 1_000_000, fallback.contextWindowTokens),
      inputCostPerMillion: cleanNumber(input.inputCostPerMillion, 0, 500, fallback.inputCostPerMillion),
      outputCostPerMillion: cleanNumber(input.outputCostPerMillion, 0, 500, fallback.outputCostPerMillion),
      outputTokensPerSecond: cleanNumber(input.outputTokensPerSecond, 1, 500, fallback.outputTokensPerSecond),
      reasoningMultiplier: cleanNumber(input.reasoningMultiplier, 0.25, 10, fallback.reasoningMultiplier),
      fixedRequestOverheadTokens: cleanNumber(input.fixedRequestOverheadTokens, 0, 50000, fallback.fixedRequestOverheadTokens),
      reservedOutputTokens: cleanNumber(input.reservedOutputTokens, 0, 200000, fallback.reservedOutputTokens),
      toolCallOverheadTokens: cleanNumber(input.toolCallOverheadTokens, 0, 50000, fallback.toolCallOverheadTokens)
    };
  }
  return profiles;
}

function calculateScaleBudget(scale, totalRunCost, totalBillableTokens, totalLatencySeconds) {
  const studentRunsPerSession = scale.users * scale.runsPerUser * scale.classes;
  const instructorRunsPerSession = scale.instructorDemoRuns * scale.classes;
  const runsPerSession = studentRunsPerSession + instructorRunsPerSession;
  const weeklyRuns = runsPerSession * scale.sessionsPerWeek;
  const monthlyRuns = weeklyRuns * scale.weeksPerMonth;

  return {
    ...scale,
    runsPerSession,
    weeklyRuns,
    monthlyRuns,
    perRunTokens: totalBillableTokens,
    perRunCost: totalRunCost,
    perRunLatencySeconds: totalLatencySeconds,
    perSessionTokens: Math.round(totalBillableTokens * runsPerSession),
    perSessionCost: totalRunCost * runsPerSession,
    weeklyTokens: Math.round(totalBillableTokens * weeklyRuns),
    weeklyCost: totalRunCost * weeklyRuns,
    monthlyTokens: Math.round(totalBillableTokens * monthlyRuns),
    monthlyCost: totalRunCost * monthlyRuns,
    monthlyLatencySeconds: totalLatencySeconds * monthlyRuns
  };
}

function buildContextTankSegments(promptSections, outputTokens, context) {
  const segmentColors = {
    systemInstructions: "#00d9ff",
    userPrompt: "#72ff66",
    fewShotExamples: "#ffd166",
    chatHistory: "#a78bfa",
    retrievedDocuments: "#ff7ad9",
    toolOutputs: "#ff9f43",
    reservedOutput: "#ffffff",
    remaining: "rgba(255,255,255,0.14)"
  };
  const segments = promptSectionOrder.map((key) => ({
    key,
    label: promptSectionLabels[key],
    tokens: promptSections[key].tokens,
    percentOfWindow: context.contextWindowTokens > 0 ? (promptSections[key].tokens / context.contextWindowTokens) * 100 : 0,
    color: segmentColors[key]
  }));
  segments.push({
    key: "reservedOutput",
    label: "Answer room",
    tokens: outputTokens,
    percentOfWindow: context.contextWindowTokens > 0 ? (outputTokens / context.contextWindowTokens) * 100 : 0,
    color: segmentColors.reservedOutput
  });
  segments.push({
    key: "remaining",
    label: "Room left",
    tokens: context.remainingUsableContextTokens,
    percentOfWindow: context.contextWindowTokens > 0 ? (context.remainingUsableContextTokens / context.contextWindowTokens) * 100 : 0,
    color: segmentColors.remaining
  });
  return segments;
}

function ragAssessment({ retrievalTokens, contextPercent, relevancePercent, noisyDuplicatePercent, signalToNoiseRatio, effectiveChunks }) {
  if (retrievalTokens === 0 || effectiveChunks === 0) return "No retrieval";
  if (relevancePercent >= 70 && noisyDuplicatePercent <= 25 && contextPercent <= 25 && effectiveChunks <= 12) {
    return "Likely helpful";
  }
  if (contextPercent >= 40 || noisyDuplicatePercent >= 50 || signalToNoiseRatio < 1 || effectiveChunks > 20) {
    return "Burying signal";
  }
  return "Marginal";
}

function agentRiskLabel({ retryRate, maxSteps, loopTokens, averageToolOutputTokens, contextWindowTokens }) {
  if (maxSteps === 0 && retryRate <= 0.05 && loopTokens === 0) return "Controlled";
  if ((retryRate >= 0.5 && maxSteps >= 8) || loopTokens >= contextWindowTokens * 0.55 || (averageToolOutputTokens >= 5000 && maxSteps >= 6)) {
    return "Runaway risk";
  }
  if (retryRate >= 0.2 || maxSteps >= 5 || loopTokens >= contextWindowTokens * 0.25) {
    return "Expensive";
  }
  return "Controlled";
}

function contextRiskLabel(contextUsedPercent, overflow) {
  if (overflow) return "Too much input";
  if (contextUsedPercent >= 90) return "Risk of cutoff";
  if (contextUsedPercent >= 75) return "Getting tight";
  if (contextUsedPercent >= 45) return "Watch the room";
  return "Plenty of room";
}

function outputPressureLabel(outputRoomPressurePercent, overflow) {
  if (overflow) return "Answer room squeezed";
  if (outputRoomPressurePercent >= 25) return "Large answer reserve";
  if (outputRoomPressurePercent >= 10) return "Moderate answer reserve";
  return "Low answer reserve";
}

function repeatedParagraph(text, count) {
  return Array.from({ length: count }, () => text).join(" ");
}

function cleanNumber(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function safeDivide(numerator, denominator) {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator <= 0) return 0;
  return numerator / denominator;
}

function structuredCloneFallback(value) {
  return JSON.parse(JSON.stringify(value));
}

function formatWhole(value) {
  return Math.round(value).toLocaleString("en-US");
}

function formatPercent(value) {
  return `${Math.round(value)}%`;
}

function formatDecimal(value) {
  return Number(value).toFixed(1).replace(/\.0$/, "");
}
