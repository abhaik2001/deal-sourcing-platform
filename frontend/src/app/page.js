"use client";

import { useEffect, useState } from "react";
import DealCard from "@/components/DealCard";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const SUGGESTED_TOPICS = [
  "clean renewable energy hardware",
  "medical imaging AI",
  "cross-border B2B payments",
  "FinTech startups",
  "autonomous electric vehicles",
];

export default function HomePage() {
  const [deals, setDeals] = useState([]);
  const [health, setHealth] = useState("checking...");
  const [loadingDeals, setLoadingDeals] = useState(true);

  // Analyze form state
  const [rawSourceText, setRawSourceText] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [provider, setProvider] = useState("gemini");
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState("");

  // Semantic search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchMeta, setSearchMeta] = useState(null);

  async function loadDeals() {
    setLoadingDeals(true);
    setSearchMeta(null);
    try {
      const res = await fetch(`${API_BASE}/api/deals`);
      const data = await res.json();
      setDeals(data.deals || []);
    } catch (err) {
      console.error("Failed to fetch deals:", err);
    } finally {
      setLoadingDeals(false);
    }
  }

  async function checkHealth() {
    try {
      const res = await fetch(`${API_BASE}/api/health`);
      const data = await res.json();
      setHealth(data.dbState === "connected" ? "API & DB Online" : "DB Disconnected");
    } catch {
      setHealth("Backend Offline");
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function initDashboard() {
      try {
        const [healthRes, dealsRes] = await Promise.all([
          fetch(`${API_BASE}/api/health`),
          fetch(`${API_BASE}/api/deals`),
        ]);

        const healthData = await healthRes.json();
        const dealsData = await dealsRes.json();

        if (!cancelled) {
          setHealth(
            healthData.dbState === "connected" ? "API & DB Online" : "DB Disconnected"
          );
          setDeals(dealsData.deals || []);
        }
      } catch (err) {
        console.error("Dashboard init failed:", err);
        if (!cancelled) {
          setHealth("Backend Offline");
        }
      } finally {
        if (!cancelled) {
          setLoadingDeals(false);
        }
      }
    }

    initDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleAnalyze(e) {
    e.preventDefault();
    setAnalyzeError("");
    setAnalyzing(true);

    try {
      const res = await fetch(`${API_BASE}/api/deals/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawSourceText, sourceUrl, provider }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");

      setRawSourceText("");
      setSourceUrl("");
      setDeals((prev) => [data, ...prev]);
    } catch (err) {
      setAnalyzeError(err.message);
    } finally {
      setAnalyzing(false);
    }
  }

  async function runSearch(queryText) {
    const trimmed = queryText.trim();
    if (!trimmed) {
      loadDeals();
      return;
    }

    setSearchQuery(queryText);
    setSearching(true);
    try {
      const res = await fetch(`${API_BASE}/api/deals/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed, limit: 10, minScore: 0.52, provider }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Search failed");

      setDeals(data.results || []);
      setSearchMeta({
        query: trimmed,
        mode: data.searchMode,
        dbLatencyMs: data.dbLatencyMs,
        embeddingLatencyMs: data.embeddingLatencyMs,
      });
    } catch (err) {
      console.error("Search error:", err);
    } finally {
      setSearching(false);
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    runSearch(searchQuery);
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              DealPulse AI — Deal-Sourcing Intelligence
            </h1>
            <p className="text-xs text-slate-400">
              Next.js • Express • MongoDB Vector Embeddings • Gemini &amp; OpenAI
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium border ${health.includes("Online")
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
              : "border-rose-500/40 bg-rose-500/10 text-rose-300"
              }`}
          >
            {health}
          </span>
        </div>
      </header>

      {/* Main Grid */}
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-8 lg:grid-cols-12">
        {/* Left Column: Analyze Deal Signal */}
        <section className="lg:col-span-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-xl">
            <h2 className="text-lg font-semibold text-white">Analyze Startup Signal</h2>
            <p className="mt-1 text-xs text-slate-400">
              Paste a news snippet or pitch memo. AI extracts verified signals with zero hallucinations.
            </p>

            <form onSubmit={handleAnalyze} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300">
                  AI Provider
                </label>
                <select
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                >
                  <option value="gemini">Google Gemini</option>
                  <option value="openai">OpenAI (requires OPENAI_API_KEY)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Source URL (optional)
                </label>
                <input
                  type="url"
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://techcrunch.com/..."
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Startup News / Pitch Text
                </label>
                <textarea
                  rows={6}
                  required
                  value={rawSourceText}
                  onChange={(e) => setRawSourceText(e.target.value)}
                  placeholder="Paste startup funding news, traction metrics, and risks here..."
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {analyzeError && (
                <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-300">
                  {analyzeError}
                </div>
              )}

              <button
                type="submit"
                disabled={analyzing}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
              >
                {analyzing ? "Analyzing & Embedding..." : "Analyze & Score Deal"}
              </button>
            </form>
          </div>
        </section>

        {/* Right Column: Semantic Search + Deal Feed */}
        <section className="lg:col-span-8 space-y-6">
          <form onSubmit={handleSearch} className="flex flex-wrap gap-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Semantic search by meaning (e.g., 'clean renewable energy hardware')..."
              className="flex-1 min-w-[240px] rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={searching}
              className="rounded-xl bg-cyan-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-500 disabled:opacity-50"
            >
              {searching ? "Searching..." : "Semantic Search"}
            </button>
            {searchMeta && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  loadDeals();
                }}
                className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-slate-300 hover:bg-slate-800"
              >
                Reset
              </button>
            )}
          </form>

          {/* Suggested Topics */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400">Try searching:</span>
            {SUGGESTED_TOPICS.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => runSearch(topic)}
                className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300 transition hover:border-cyan-500/60 hover:bg-cyan-500/10 hover:text-cyan-200"
              >
                {topic}
              </button>
            ))}
          </div>

          {searchMeta && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-xs text-cyan-200">
              <span>Mode: <strong>{searchMeta.mode}</strong></span>
              <span>•</span>
              <span>DB Search Latency: <strong>{searchMeta.dbLatencyMs} ms</strong></span>
              <span>•</span>
              <span>Embedding Latency: <strong>{searchMeta.embeddingLatencyMs} ms</strong></span>
            </div>
          )}

          {loadingDeals ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-sm text-slate-400">
              Loading startup deals...
            </div>
          ) : deals.length === 0 ? (
            searchMeta ? (
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-8 text-center">
                <p className="text-base font-semibold text-amber-200">
                  No saved deals found for &ldquo;{searchMeta.query}&rdquo;
                </p>
                <p className="mt-2 text-xs text-slate-300">
                  No saved startups matched strongly enough. Try one of the suggested topics above,
                  or paste a startup about &ldquo;{searchMeta.query}&rdquo; on the left to analyze &amp; save it.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    loadDeals();
                  }}
                  className="mt-4 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
                >
                  Show All Saved Deals
                </button>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-sm text-slate-400">
                No deals found yet. Paste a startup snippet on the left to analyze your first deal!
              </div>
            )
          ) : (
            <div className="space-y-4">
              {deals.map((deal) => (
                <DealCard key={deal._id} deal={deal} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}