"use client";

import { MeasurementResult } from "@/lib/types";

interface Stage5Props {
  results: MeasurementResult[];
}

export function Stage5Measure({ results }: Stage5Props) {
  if (results.length === 0) {
    return (
      <div className="panel p-6 text-center text-bone-200 text-sm font-mono">
        Awaiting publish plan to project T+14 re-scan.
      </div>
    );
  }

  const totalLift = results.reduce((acc, r) => acc + r.projected_lift_pct, 0) / results.length;

  return (
    <div className="space-y-4">
      <div className="panel p-4 border-l-4 border-l-signal">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-signal mb-1">
              Closing the loop
            </p>
            <p className="font-display text-sm text-bone-100">
              On <span className="font-mono text-bone">T+14d</span> and{" "}
              <span className="font-mono text-bone">T+28d</span>, the workflow re-runs the same Peec
              MCP queries on the targeted topics + countries, then attributes lift to the briefs
              that drove it.
            </p>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-4xl text-signal leading-none">
              +{totalLift.toFixed(1)}%
            </span>
            <span className="font-mono text-xs text-bone-200 uppercase tracking-widest">
              avg projected lift
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {results.map((r, i) => (
          <div
            key={`${r.topic}-${r.country}`}
            className="panel p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center animate-slide-in"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="md:col-span-3">
              <p className="font-display text-sm text-bone leading-tight">{r.topic}</p>
              <p className="font-mono text-[10px] text-bone-200">{r.country}</p>
            </div>

            <div className="md:col-span-5 flex items-center gap-3">
              <div className="flex-1 h-2 bg-ink-200 relative overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 bg-bone-200/40"
                  style={{ width: `${r.baseline_visibility * 100}%` }}
                />
                <div
                  className="absolute inset-y-0 left-0 bg-signal"
                  style={{ width: `${r.projected_visibility_t14 * 100}%`, opacity: 0.6 }}
                />
              </div>
              <span className="font-mono text-[10px] text-bone-200 whitespace-nowrap">
                {(r.baseline_visibility * 100).toFixed(0)}% → {(r.projected_visibility_t14 * 100).toFixed(0)}%
              </span>
            </div>

            <div className="md:col-span-2 text-right">
              <span className="font-mono text-signal text-sm">
                +{r.projected_lift_pct.toFixed(1)}%
              </span>
            </div>

            <div className="md:col-span-2 text-right">
              <span className="font-mono text-[10px] text-bone-200 uppercase tracking-widest">
                {r.attribution_brief_ids.length} {r.attribution_brief_ids.length === 1 ? "brief" : "briefs"} · {r.confidence}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="panel p-4 bg-ink-50/50">
        <p className="font-mono text-[10px] uppercase tracking-widest text-bone-200 mb-2">
          Methodology
        </p>
        <p className="font-display text-xs text-bone-100 leading-relaxed">
          Projections derived from historical lift of comparable Peec actions in similar topic +
          country pairs. Real measurement runs at T+14 by re-calling{" "}
          <span className="font-mono text-signal">get_brand_report</span> and{" "}
          <span className="font-mono text-signal">get_url_report</span> via the Peec MCP for the
          same topic + country dimensions, then computing actual delta.
        </p>
      </div>
    </div>
  );
}
