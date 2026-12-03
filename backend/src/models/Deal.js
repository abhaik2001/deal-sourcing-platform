import mongoose from "mongoose";

const SignalSchema = new mongoose.Schema(
  {
    signalType: { type: String, required: true }, // e.g., "Revenue", "Team", "Market"
    description: { type: String, required: true },
    impact: {
      type: String,
      enum: ["positive", "neutral", "risk"],
      required: true,
    },
    confidence: { type: Number, min: 0, max: 1, default: 0.8 },
    evidenceQuote: { type: String, default: "" }, // Direct quote proving no hallucination
  },
  { _id: false }
);

const DealSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true, index: true },
    sector: { type: String, required: true, trim: true, index: true },
    fundingStage: {
      type: String,
      enum: ["Pre-Seed", "Seed", "Series A", "Series B", "Growth", "Private Equity", "Unknown"],
      default: "Unknown",
    },
    summary: { type: String, required: true },
    dealScore: { type: Number, required: true, min: 0, max: 100, index: true },
    signals: { type: [SignalSchema], default: [] },
    rawSourceText: { type: String, required: true },
    sourceUrl: { type: String, default: "" },
    aiProvider: {
      type: String,
      enum: ["gemini", "openai", "manual"],
      default: "manual",
    },
    // Vector embedding for semantic search (hidden by default so normal queries stay super fast!)
    embedding: {
      type: [Number],
      default: [],
      select: false,
    },
  },
  { timestamps: true }
);

// Compound index: makes "find top-scored deals in a sector" super fast
DealSchema.index({ sector: 1, dealScore: -1 });

export const Deal = mongoose.model("Deal", DealSchema);