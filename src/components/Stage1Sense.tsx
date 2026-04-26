"use client";

import { PeecSignal } from "@/lib/types";

interface Stage1Props {
  signals: PeecSignal[];
}

const streamLabel: Record<PeecSignal["stream"], { label: string; tag: string }> = {
  competitor: { label: "Competitor campaign detected", tag: "COMP" },
  gap: { label: "Content gap", tag: "GAP" },
  geo: { label: "Geo under-index", tag: "GEO" },
  hook: { label: "Sub-query hook cluster", tag: "HOOK" },
};

const streamAccent: Record<PeecSignal["stream"], string> = {
  competitor: "border-l-warn",
  gap: "border-l-bone",
  geo: "border-l-signal",
  hook: "border-l-bone-200",
};

export function Stage1Sense({ signals }: Stage1Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {signals.map((s) => (
        <div
          key={s.id}
          className={`panel border-l-4 ${streamAccent[s.stream]} p-5 animate-fade-up`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono text-[10px] tracking-widest text-bone-200">
              {streamLabel[s.stream].tag} · {s.country}
            </span>
            <span className="font-mono text-[10px] text-bone-200">{s.id}</span>
          </div>
          <p className="font-serif text-lg text-bone leading-tight mb-2">
            {streamLabel[s.stream].label}
          </p>
          <p className="font-mono text-xs text-bone-100 mb-3">topic: {s.topic}</p>

          {s.stream === "competitor" && (
            <div className="space-y-2 text-sm">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-bone">{s.competitor_name}</span>
                <span className="font-mono text-signal text-xs">
                  +{(s.visibility_delta_wow * 100).toFixed(0)}% WoW
                </span>
              </div>
              <p className="text-bone-100 text-xs leading-relaxed">{s.url_content_excerpt}</p>
              <div className="space-y-1">
                {s.new_cited_urls.map((u) => (
                  <div key={u.url} className="font-mono text-[10px] text-bone-200 truncate">
                    + {u.title}
                  </div>
                ))}
              </div>
            </div>
          )}

          {s.stream === "gap" && (
            <div className="space-y-2 text-sm">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-xs text-bone-200">{s.url_classification}</span>
                <span className="font-mono text-xs text-signal">
                  opp {s.opportunity_score.toFixed(2)}
                </span>
                <span className="font-mono text-xs text-warn">
                  {"●".repeat(s.relative_score)}
                  <span className="text-ink-200">{"●".repeat(3 - s.relative_score)}</span>
                </span>
              </div>
              <p className="text-bone-100 text-xs leading-relaxed">{s.recommendation}</p>
            </div>
          )}

          {s.stream === "geo" && (
            <div className="space-y-2 text-sm">
              <div className="flex items-baseline gap-3 font-mono text-xs">
                <span className="text-bone">
                  brand {(s.brand_visibility * 100).toFixed(0)}%
                </span>
                <span className="text-bone-200">vs</span>
                <span className="text-bone">
                  cat avg {(s.category_avg_visibility * 100).toFixed(0)}%
                </span>
                <span className="text-warn">
                  {(s.underindex_pct * 100).toFixed(0)}%
                </span>
              </div>
              <p className="text-bone-100 text-xs leading-relaxed">{s.recommendation}</p>
            </div>
          )}

          {s.stream === "hook" && (
            <div className="space-y-2 text-sm">
              <div className="font-display text-bone">{s.cluster_label}</div>
              <p className="font-mono text-[10px] text-bone-200">via {s.model_id}</p>
              <ul className="space-y-1">
                {s.sub_queries.slice(0, 3).map((q) => (
                  <li key={q} className="text-bone-100 text-xs italic">
                    “{q}”
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
