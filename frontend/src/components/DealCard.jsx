"use client";

export default function DealCard({ deal }) {
  const scoreColor =
    deal.dealScore >= 80
      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
      : deal.dealScore >= 60
      ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
      : "bg-rose-500/20 text-rose-300 border-rose-500/40";

  const impactStyles = {
    positive: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    risk: "border-rose-500/30 bg-rose-500/10 text-rose-300",
    neutral: "border-slate-600 bg-slate-800 text-slate-300",
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg transition hover:border-slate-700">
      {/* Top Row: Company Name + Score */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-white">{deal.companyName}</h3>
          <div className="mt-1.5 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-indigo-300 border border-indigo-500/30">
              {deal.sector}
            </span>
            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-slate-300 border border-slate-700">
              {deal.fundingStage}
            </span>
            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-slate-400 border border-slate-700 uppercase">
              {deal.aiProvider}
            </span>
            {typeof deal.similarityScore === "number" && (
              <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-cyan-300 border border-cyan-500/30">
                Match: {Math.round(deal.similarityScore * 100)}%
              </span>
            )}
          </div>
        </div>

        <div className={`shrink-0 rounded-xl border px-3 py-1.5 text-center ${scoreColor}`}>
          <div className="text-[10px] uppercase tracking-wider opacity-80">Score</div>
          <div className="text-xl font-extrabold">{deal.dealScore}</div>
        </div>
      </div>

      {/* Executive Summary */}
      <p className="mt-4 text-sm leading-relaxed text-slate-300">{deal.summary}</p>

      {/* Extracted Signals + Evidence Quotes */}
      {deal.signals?.length > 0 && (
        <div className="mt-4 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Verified Deal Signals
          </div>
          {deal.signals.map((signal, idx) => (
            <div
              key={idx}
              className={`rounded-lg border p-2.5 text-xs ${
                impactStyles[signal.impact] || impactStyles.neutral
              }`}
            >
              <div className="flex items-center justify-between font-semibold">
                <span>
                  {signal.signalType} • {signal.impact.toUpperCase()}
                </span>
                <span>Confidence: {Math.round((signal.confidence ?? 0.8) * 100)}%</span>
              </div>
              <p className="mt-1 text-slate-200">{signal.description}</p>
              {signal.evidenceQuote && (
                <p className="mt-1 italic text-slate-400">
                  Evidence: &ldquo;{signal.evidenceQuote}&rdquo;
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}