import { GoogleGenAI } from "@google/genai";
import OpenAI from "openai";
import { buildDealAnalysisPrompt } from "../prompts/dealPrompt.js";
import { DealAnalysisZodSchema } from "../schemas/dealAnalysisSchema.js";

function cleanJsonText(text) {
  return text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
}

async function callGemini(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is missing in backend/.env");

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
    config: {
      temperature: 0.1, // Low temperature = high factual accuracy
      responseMimeType: "application/json",
    },
  });

  return response.text;
}

async function callOpenAI(prompt) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is missing in backend/.env");

  const client = new OpenAI({ apiKey });
  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.1,
    response_format: { type: "json_object" },
    messages: [{ role: "user", content: prompt }],
  });

  return response.choices[0]?.message?.content || "";
}

export async function analyzeDealText(rawText, provider = "gemini") {
  const prompt = buildDealAnalysisPrompt(rawText);

  const rawOutput =
    provider === "openai" ? await callOpenAI(prompt) : await callGemini(prompt);

  // Parse JSON and strictly validate with Zod
  const parsedJson = JSON.parse(cleanJsonText(rawOutput));
  const validated = DealAnalysisZodSchema.parse(parsedJson);

  return validated;
}