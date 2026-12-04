import { Router } from "express";
import { Deal } from "../models/Deal.js";
import { analyzeDealText } from "../services/aiService.js";
import { generateEmbedding, cosineSimilarity } from "../services/embeddingService.js";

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

// POST /api/deals/analyze - extract, validate, score, embed, and save a startup deal
router.post("/analyze", async (req, res) => {
    try {
        const { rawSourceText, sourceUrl = "", provider = "gemini" } = req.body;

        if (!rawSourceText || rawSourceText.trim().length < 20) {
            return res.status(400).json({
                error: "Please provide rawSourceText (at least 20 characters).",
            });
        }

        // 1. Run AI analysis + Zod validation
        const analysis = await analyzeDealText(rawSourceText, provider);

        // 2. Build rich text to embed (company + sector + summary + signals)
        const textToEmbed = [
            analysis.companyName,
            analysis.sector,
            analysis.fundingStage,
            analysis.summary,
            ...analysis.signals.map((s) => s.description),
        ].join(". ");

        const embedding = await generateEmbedding(textToEmbed, provider);

        // 3. Save everything in MongoDB
        const savedDeal = await Deal.create({
            ...analysis,
            rawSourceText,
            sourceUrl,
            aiProvider: provider,
            embedding,
        });

        // Remove the huge embedding array from the HTTP response
        const responseDeal = savedDeal.toObject();
        delete responseDeal.embedding;

        res.status(201).json(responseDeal);
    } catch (error) {
        console.error("Analyze error:", error);
        res.status(422).json({ error: error.message });
    }
});

// POST /api/deals/search - semantic vector search by meaning
router.post("/search", async (req, res) => {
    try {
        const { query, sector = "", limit = 5,minScore = 0.52, provider = "gemini" } = req.body;

        if (!query || !query.trim()) {
            return res.status(400).json({ error: "Please provide a search query." });
        }

        const embedStart = performance.now();
        const queryVector = await generateEmbedding(query, provider);
        const embeddingLatencyMs = Math.round(performance.now() - embedStart);

        const dbStart = performance.now();
        let results = [];
        let searchMode = "atlas_vector_search";

        try {
            const vectorStage = {
                index: "deal_vector_index",
                path: "embedding",
                queryVector,
                numCandidates: 50,
                limit: Number(limit),
            };
            if (sector) {
                vectorStage.filter = { sector };
            }

            results = await Deal.aggregate([
                { $vectorSearch: vectorStage },
                {
                    $project: {
                        companyName: 1,
                        sector: 1,
                        fundingStage: 1,
                        summary: 1,
                        dealScore: 1,
                        signals: 1,
                        sourceUrl: 1,
                        aiProvider: 1,
                        createdAt: 1,
                        similarityScore: { $meta: "vectorSearchScore" },
                    },
                },
            ]);
        } catch (atlasErr) {
            console.warn("Atlas $vectorSearch unavailable, using fallback:", atlasErr.message);
            results = [];
        }

        // If no Atlas Vector Index is set up, use free local cosine similarity!
        if (results.length === 0) {
            searchMode = "cosine_similarity_local";
            const filter = sector ? { sector } : {};
            const allDeals = await Deal.find(filter).select("+embedding").lean();

            results = allDeals
                .filter((d) => d.embedding && d.embedding.length === queryVector.length)
                .map((d) => {
                    const similarityScore = cosineSimilarity(queryVector, d.embedding);
                    const { embedding, ...rest } = d;
                    return { ...rest, similarityScore };
                })
                .filter((d) => d.similarityScore >= Number(minScore))
                .sort((a, b) => b.similarityScore - a.similarityScore)
                .slice(0, Number(limit));
        }
        const dbLatencyMs = Math.round(performance.now() - dbStart);

        res.json({
            query,
            searchMode,
            embeddingLatencyMs,
            dbLatencyMs,
            count: results.length,
            results,
        });
    } catch (error) {
        console.error("Search error:", error);
        res.status(500).json({ error: error.message });
    }
});

// GET /api/deals/:id - get one deal by ID
router.get("/:id", async (req, res) => {
    try {
        const deal = await Deal.findById(req.params.id);
        if (!deal) return res.status(404).json({ error: "Deal not found" });
        res.json(deal);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

export default router;