import { z } from "zod";

export const SignalZodSchema = z.object({
  signalType: z.string().min(1),
  description: z.string().min(5),
  impact: z.enum(["positive", "neutral", "risk"]),
  confidence: z.number().min(0).max(1),
  evidenceQuote: z.string().min(3),
});

export const DealAnalysisZodSchema = z.object({
  companyName: z.string().min(1),
  sector: z.string().min(1),
  fundingStage: z.enum([
    "Pre-Seed",
    "Seed",
    "Series A",
    "Series B",
    "Growth",
    "Private Equity",
    "Unknown",
  ]),
  summary: z.string().min(10).max(600),
  dealScore: z.number().int().min(0).max(100),
  signals: z.array(SignalZodSchema).min(1).max(8),
});