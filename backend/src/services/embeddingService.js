import { GoogleGenAI } from "@google/genai";
import OpenAI from "openai";

const VECTOR_DIMENSIONS = 768;

export async function generateEmbedding(text, provider = "gemini") {
  if (!text || !text.trim()) {
    throw new Error("Cannot generate embedding for empty text.");
  }

  if (provider === "openai") {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error("OPENAI_API_KEY is missing in backend/.env");

    const client = new OpenAI({ apiKey });
    const response = await client.embeddings.create({
      model: "text-embedding-3-small",
      input: text,
      dimensions: VECTOR_DIMENSIONS,
    });

    return response.data[0].embedding;
  }

  // Default: Gemini embedding
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is missing in backend/.env");

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.embedContent({
    model: "gemini-embedding-001",
    contents: text,
    config: {
      outputDimensionality: VECTOR_DIMENSIONS,
    },
  });

  return response.embeddings[0].values;
}

// Helper for fallback similarity if Atlas Vector Index is still building
export function cosineSimilarity(vecA, vecB) {
  if (!vecA?.length || !vecB?.length || vecA.length !== vecB.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}