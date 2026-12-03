import { Router } from "express";
import { Deal } from "../models/Deal.js";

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

// POST /api/deals - save a deal manually (before we wire AI in Step 4)
router.post("/", async (req, res) => {
  try {
    const deal = await Deal.create(req.body);
    res.status(201).json(deal);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;