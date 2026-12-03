import { Router } from "express";
import { Deal } from "../models/Deal.js";
import { analyzeDealText } from "../services/aiService.js";

const router = Router();

// GET /api/deals - list saved deals sorted by highest score
router.get("/", async (req, res) => {
  try {
    const deals = await Deal.find().sort({ dealScore: -1, createdAt: -1 }).limit(50);
    res.json({ count: deals.length, deals });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/deals - save a deal manually
router.post("/", async (req, res) => {
  try {
    const deal = await Deal.create(req.body);
    res.status(201).json(deal);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST /api/deals/analyze - extract, validate, score, and save a startup deal using AI
router.post("/analyze", async (req, res) => {
  try {
    const { rawSourceText, sourceUrl = "", provider = "gemini" } = req.body;

    if (!rawSourceText || rawSourceText.trim().length < 20) {
      return res.status(400).json({
        error: "Please provide rawSourceText (at least 20 characters).",
      });
    }

    const analysis = await analyzeDealText(rawSourceText, provider);

    const savedDeal = await Deal.create({
      ...analysis,
      rawSourceText,
      sourceUrl,
      aiProvider: provider,
    });

    res.status(201).json(savedDeal);
  } catch (error) {
    console.error("Analyze error:", error);
    res.status(422).json({ error: error.message });
  }
});

export default router;