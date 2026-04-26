"use client";

import { Brief } from "@/lib/types";

interface Stage2Props {
  briefs: Brief[];
  generating: boolean;
  pendingCount: number;
}

const channelIcon: Record<Brief["channel"], string> = {
  meta_reels: "META",
  linkedin_video: "LNKD",
  youtube_shorts: "YT-S",
  youtube_long: "YT-L",
  tiktok: "TKTK",
};

export function Stage2Brief({ briefs, generating, pendingCount }: Stage2Props) {
  return (
    <div className="space-y-3">
      {generating && (
        <div className="panel p-4 flex items-center gap-3">
          <span className="dot-pulse animate-pulse-dot" />
          <span className="font-mono text-xs text-bone-200">
            Translating Peec signals into briefs · {pendingCount} remaining
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {briefs.map((b) => (
          <div key={b.brief_id} className="panel p-5 animate-fade-up">
            <div className="flex items-start justify-between mb-3 gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-[10px] bg-ink-200 px-2 py-1 text-bone-100 tracking-wider">
                  {channelIcon[b.channel]}
                </span>
                <span className="font-mono text-[10px] text-bone-200">{b.format}</span>
                <span className="font-mono text-[10px] text-bone-200">{b.duration_seconds}s</span>
                <span className="font-mono text-[10px] text-signal">{b.locale}</span>
              </div>
              <span className="font-mono text-[10px] text-bone-200">{b.country}</span>
            </div>

            <h3 className="font-serif text-xl text-bone leading-tight mb-2">{b.hook}</h3>
            <p className="text-sm text-bone-100 mb-4 italic">{b.angle}</p>

            <div className="space-y-3 text-xs font-mono">
              <div>
                <span className="text-bone-200 uppercase tracking-widest text-[10px] block mb-1">
                  Voice script
                </span>
                <p className="text-bone-100 italic font-display text-sm leading-snug">
                  &ldquo;{b.voice_script}&rdquo;
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-ink-200">
                <div>
                  <span className="text-bone-200 uppercase tracking-widest text-[10px] block mb-1">
                    Segment
                  </span>
                  <p className="text-bone text-xs">{b.segment_label}</p>
                </div>
                <div>
                  <span className="text-bone-200 uppercase tracking-widest text-[10px] block mb-1">
                    CTA
                  </span>
                  <p className="text-bone text-xs">{b.cta}</p>
                </div>
              </div>
              {b.competitor_reference && (
                <div className="pt-2 border-t border-ink-200">
                  <span className="text-warn uppercase tracking-widest text-[10px] block mb-1">
                    Counter-asset reference
                  </span>
                  <p className="text-bone-100 text-[11px] truncate">{b.competitor_reference}</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {briefs.length === 0 && !generating && (
        <div className="panel p-6 text-center text-bone-200 text-sm font-mono">
          No briefs yet. Generate after Stage 1 imports.
        </div>
      )}
    </div>
  );
}
