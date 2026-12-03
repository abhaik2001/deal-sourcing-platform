export function buildDealAnalysisPrompt(rawText) {
  return `You are a senior Private Equity & Venture Capital research analyst.
Analyze ONLY the provided source text below and extract structured deal intelligence.

STRICT ANTI-HALLUCINATION RULES:
1. Use ONLY facts explicitly stated in the SOURCE TEXT. NEVER invent numbers, investors, or metrics.
2. If funding stage is not clearly mentioned, set "fundingStage" to "Unknown".
3. Every item in "signals" MUST include "evidenceQuote" copied verbatim (exact words) from the SOURCE TEXT.
4. Return ONLY valid JSON (no markdown fences, no extra commentary) matching this exact structure:
{
  "companyName": "string",
  "sector": "string (e.g. FinTech, CleanTech, AI/ML, HealthTech, SaaS)",
  "fundingStage": "Pre-Seed" | "Seed" | "Series A" | "Series B" | "Growth" | "Private Equity" | "Unknown",
  "summary": "2-3 sentence factual executive summary",
  "dealScore": integer from 0 to 100 based strictly on traction, market, and risk signals in the text,
  "signals": [
    {
      "signalType": "Traction | Funding | Team | Risk | Market | Product",
      "description": "short factual takeaway",
      "impact": "positive" | "neutral" | "risk",
      "confidence": number between 0 and 1,
      "evidenceQuote": "exact short quote from SOURCE TEXT"
    }
  ]
}

SOURCE TEXT:
"""
${rawText}
"""`;
}