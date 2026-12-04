import test from "node:test";
import assert from "node:assert/strict";
import { DealAnalysisZodSchema } from "../src/schemas/dealAnalysisSchema.js";
import { buildDealAnalysisPrompt } from "../src/prompts/dealPrompt.js";
import { cosineSimilarity } from "../src/services/embeddingService.js";

test("DealAnalysisZodSchema accepts valid AI deal output", () => {
  const validDeal = {
    companyName: "VoltGrid AI",
    sector: "CleanTech",
    fundingStage: "Series A",
    summary: "VoltGrid AI builds sodium-ion battery packs for solar microgrids with strong ARR growth.",
    dealScore: 82,
    signals: [
      {
        signalType: "Traction",
        description: "Grew ARR 3x year-over-year",
        impact: "positive",
        confidence: 0.95,
        evidenceQuote: "grew ARR 3x year-over-year",
      },
    ],
  };

  const parsed = DealAnalysisZodSchema.parse(validDeal);
  assert.equal(parsed.companyName, "VoltGrid AI");
  assert.equal(parsed.dealScore, 82);
});

test("DealAnalysisZodSchema rejects out-of-range score and missing evidenceQuote", () => {
  const badScoreDeal = {
    companyName: "FakeCorp",
    sector: "FinTech",
    fundingStage: "Seed",
    summary: "A startup with an impossible score that Zod must block.",
    dealScore: 150, // Invalid: must be 0..100
    signals: [
      {
        signalType: "Funding",
        description: "Raised Seed round",
        impact: "positive",
        confidence: 0.9,
        evidenceQuote: "Raised Seed round",
      },
    ],
  };

  assert.throws(() => DealAnalysisZodSchema.parse(badScoreDeal));

  const missingQuoteDeal = {
    ...badScoreDeal,
    dealScore: 75,
    signals: [
      {
        signalType: "Funding",
        description: "Raised Seed round",
        impact: "positive",
        confidence: 0.9,
        evidenceQuote: "", // Invalid: empty quote
      },
    ],
  };

  assert.throws(() => DealAnalysisZodSchema.parse(missingQuoteDeal));
});

test("buildDealAnalysisPrompt embeds anti-hallucination rules and source text", () => {
  const sampleText = "MediScan Labs signed 15 hospital pilots pending FDA clearance.";
  const prompt = buildDealAnalysisPrompt(sampleText);

  assert.ok(prompt.includes("STRICT ANTI-HALLUCINATION RULES"));
  assert.ok(prompt.includes("evidenceQuote"));
  assert.ok(prompt.includes(sampleText));
});

test("cosineSimilarity accurately ranks vector similarity", () => {
  assert.equal(cosineSimilarity([1, 0, 0], [1, 0, 0]), 1);
  assert.equal(cosineSimilarity([1, 0, 0], [0, 1, 0]), 0);
  assert.equal(cosineSimilarity([1, 2], [1, 2, 3]), 0); // mismatched lengths

  const query = [0.9, 0.1, 0.0];
  const closeMatch = [0.85, 0.15, 0.0];
  const farMatch = [0.1, 0.9, 0.0];

  assert.ok(cosineSimilarity(query, closeMatch) > cosineSimilarity(query, farMatch));
});