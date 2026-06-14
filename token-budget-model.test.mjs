import assert from "node:assert/strict";
import {
  applyTokenBudgetPreset,
  calculateAgentLoopBudget,
  calculateRagLoad,
  calculateTokenBudget,
  createDefaultTokenBudgetState,
  estimateTokens,
  modelProfileOrder,
  promptSectionOrder,
  sanitizeTokenBudgetState,
  tokenBudgetPresets
} from "./token-budget-model.js";

assert.equal(estimateTokens(""), 0);
assert.equal(estimateTokens("     "), 0);

const emptyState = createDefaultTokenBudgetState();
for (const section of promptSectionOrder) emptyState.promptSections[section] = "";
emptyState.rag.chunkCount = 0;
emptyState.rag.topK = 0;
emptyState.agent.maxSteps = 0;
emptyState.agent.retryRatePercent = 0;
const emptyMetrics = calculateTokenBudget(emptyState);
for (const section of promptSectionOrder) {
  assert.equal(emptyMetrics.promptSections[section].textTokens, 0);
}
assert.equal(emptyMetrics.tokens.sectionInputTokens, 0);
assert.equal(emptyMetrics.tokens.firstPassInputTokens, emptyMetrics.profile.fixedRequestOverheadTokens);

const summedState = createDefaultTokenBudgetState();
summedState.promptSections = {
  systemInstructions: "System",
  userPrompt: "User prompt",
  fewShotExamples: "Example one. Example two.",
  chatHistory: "History turn.",
  retrievedDocuments: "",
  toolOutputs: ""
};
summedState.rag.chunkCount = 2;
summedState.rag.topK = 2;
summedState.rag.averageChunkTokens = 500;
summedState.rag.citationOverheadTokens = 10;
summedState.agent.maxSteps = 1;
summedState.agent.averageToolOutputTokens = 250;
summedState.agent.toolCallPromptOverheadTokens = 50;
const summedMetrics = calculateTokenBudget(summedState);
const expectedSectionTotal = promptSectionOrder.reduce((sum, section) => sum + summedMetrics.promptSections[section].tokens, 0);
assert.equal(summedMetrics.tokens.sectionInputTokens, expectedSectionTotal);
assert.equal(summedMetrics.promptSections.retrievedDocuments.addedTokens, 1020);
assert.ok(summedMetrics.promptSections.toolOutputs.addedTokens > 0);

const overflowState = applyTokenBudgetPreset(createDefaultTokenBudgetState(), "contextOverflow");
const overflowMetrics = calculateTokenBudget(overflowState);
assert.equal(overflowMetrics.context.overflow, true);
assert.equal(overflowMetrics.context.riskLabel, "Too much input");

const reservedState = createDefaultTokenBudgetState();
reservedState.profiles.balanced.reservedOutputTokens = 1000;
const reservedBase = calculateTokenBudget(reservedState);
reservedState.profiles.balanced.reservedOutputTokens = 3000;
const reservedLarger = calculateTokenBudget(reservedState);
assert.equal(reservedLarger.context.remainingContextTokens, reservedBase.context.remainingContextTokens - 2000);

const ragMetrics = calculateRagLoad({
  chunkCount: 10,
  topK: 6,
  averageChunkTokens: 700,
  relevancePercent: 50,
  noisyDuplicatePercent: 20,
  citationOverheadTokens: 30
}, 20000);
assert.equal(ragMetrics.effectiveChunks, 6);
assert.equal(ragMetrics.retrievalTokens, 4380);
assert.equal(ragMetrics.relevantTokens, 2190);
assert.equal(ragMetrics.noisyDuplicateTokens, 876);

const lowRetryAgent = calculateAgentLoopBudget({
  retryRatePercent: 0,
  maxSteps: 2,
  averageToolOutputTokens: 100,
  reflectionFrequency: 0,
  reflectionTokenCost: 100,
  toolCallPromptOverheadTokens: 0,
  failureRetryPenaltyTokens: 0
});
const highRetryAgent = calculateAgentLoopBudget({
  retryRatePercent: 80,
  maxSteps: 10,
  averageToolOutputTokens: 1500,
  reflectionFrequency: 2,
  reflectionTokenCost: 400,
  toolCallPromptOverheadTokens: 150,
  failureRetryPenaltyTokens: 600
});
assert.ok(highRetryAgent.loopTokens > lowRetryAgent.loopTokens);
assert.equal(highRetryAgent.expectedRetryMultiplier, 1.8);
assert.match(highRetryAgent.riskLabel, /Runaway|Expensive/);

const costState = createDefaultTokenBudgetState();
costState.profiles.balanced.inputCostPerMillion = 10;
costState.profiles.balanced.outputCostPerMillion = 20;
costState.profiles.balanced.reasoningMultiplier = 2;
costState.agent.retryRatePercent = 0;
const costMetrics = calculateTokenBudget(costState);
const expectedInputCost = costMetrics.tokens.totalBillableInputTokens / 1_000_000 * 10;
const expectedOutputCost = costMetrics.tokens.totalBillableOutputTokens / 1_000_000 * 20 * 2;
assert.equal(costMetrics.costs.inputCost, expectedInputCost);
assert.equal(costMetrics.costs.reasoningAdjustedOutputCost, expectedOutputCost);

const scaleState = createDefaultTokenBudgetState();
scaleState.scale.users = 10;
scaleState.scale.runsPerUser = 3;
scaleState.scale.sessionsPerWeek = 2;
scaleState.scale.weeksPerMonth = 4;
scaleState.scale.classes = 2;
scaleState.scale.instructorDemoRuns = 1;
const scaleMetrics = calculateTokenBudget(scaleState);
assert.equal(scaleMetrics.scale.runsPerSession, 62);
assert.equal(scaleMetrics.scale.weeklyRuns, 124);
assert.equal(scaleMetrics.scale.monthlyRuns, 496);
assert.equal(scaleMetrics.scale.monthlyCost, scaleMetrics.costs.totalRunCost * 496);

const presetRisks = {};
for (const key of Object.keys(tokenBudgetPresets)) {
  const metrics = calculateTokenBudget(applyTokenBudgetPreset(createDefaultTokenBudgetState(), key));
  presetRisks[key] = {
    context: metrics.context.riskLabel,
    rag: metrics.rag.assessment,
    agent: metrics.agent.riskLabel,
    topToolTokens: metrics.promptSections.toolOutputs.tokens
  };
}
assert.equal(presetRisks.cleanPrompt.context, "Plenty of room");
assert.equal(presetRisks.ragOverload.rag, "Burying signal");
assert.equal(presetRisks.contextOverflow.context, "Too much input");
assert.equal(presetRisks.agentRetryLoop.agent, "Runaway risk");
assert.ok(presetRisks.toolOutputExplosion.topToolTokens > presetRisks.cleanPrompt.topToolTokens);

const invalid = sanitizeTokenBudgetState({
  selectedProfileId: "not-real",
  profiles: {
    balanced: {
      contextWindowTokens: -1,
      inputCostPerMillion: Number.NaN,
      outputCostPerMillion: Infinity,
      outputTokensPerSecond: 0,
      reasoningMultiplier: -4,
      fixedRequestOverheadTokens: -10,
      reservedOutputTokens: -100,
      toolCallOverheadTokens: -8
    }
  },
  rag: {
    chunkCount: -5,
    relevancePercent: 200,
    noisyDuplicatePercent: -20
  },
  agent: {
    retryRatePercent: -30,
    maxSteps: -4,
    reflectionFrequency: -1
  },
  scale: {
    users: -100,
    runsPerUser: 0,
    classes: -2
  }
});
assert.equal(invalid.selectedProfileId, "balanced");
for (const profileId of modelProfileOrder) {
  assert.ok(Number.isFinite(invalid.profiles[profileId].contextWindowTokens));
}
const invalidMetrics = calculateTokenBudget(invalid);
assert.ok(Number.isFinite(invalidMetrics.costs.totalRunCost));
assert.ok(Number.isFinite(invalidMetrics.context.contextUsedPercent));

console.log("AI token budget model checks passed.");
