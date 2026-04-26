"use client";

import { Brief, PublishPlan } from "@/lib/types";

interface Stage4Props {
  briefs: Brief[];
  plans: PublishPlan[];
}

const platformMeta: Record<Brief["channel"], { label: string; ad_account: string; color: string }> = {
  meta_reels: { label: "Meta Ads · Reels", ad_account: "act_8842910022", color: "text-bone" },
  linkedin_video: { label: "LinkedIn · Sponsored Video", ad_account: "li_acct_5519", color: "text-bone" },
  youtube_shorts: { label: "Google Ads · YouTube Shorts", ad_account: "g_ads_734-221-0091", color: "text-bone" },
  youtube_long: { label: "Google Ads · YouTube In-Stream", ad_account: "g_ads_734-221-0091", color: "text-bone" },
  tiktok: { label: "TikTok Ads Manager", ad_account: "ttads_119033", color: "text-bone" },
};

export function Stage4Ship({ briefs, plans }: Stage4Props) {
  if (briefs.length === 0) {
    return (
      <div className="panel p-6 text-center text-bone-200 text-sm font-mono">
        Awaiting briefs.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="panel p-4 border-l-4 border-l-signal">
        <p className="font-mono text-[10px] uppercase tracking-widest text-signal mb-1">
          Routing logic
        </p>
        <p className="font-display text-sm text-bone-100">
          Channel, audience, and geo derived from each brief&apos;s Peec signal. Segments map to
          pre-saved audiences in Meta Ads Manager, LinkedIn Campaign Manager, and Google Ads.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full font-mono text-xs">
          <thead>
            <tr className="text-left text-bone-200 border-b border-ink-200">
              <th className="py-3 pr-4 font-mono text-[10px] uppercase tracking-widest">Platform</th>
              <th className="py-3 pr-4 font-mono text-[10px] uppercase tracking-widest">Campaign</th>
              <th className="py-3 pr-4 font-mono text-[10px] uppercase tracking-widest">Segment</th>
              <th className="py-3 pr-4 font-mono text-[10px] uppercase tracking-widest">Geo</th>
              <th className="py-3 pr-4 font-mono text-[10px] uppercase tracking-widest text-right">Daily $</th>
              <th className="py-3 pr-4 font-mono text-[10px] uppercase tracking-widest text-right">Status</th>
            </tr>
          </thead>
          <tbody>
            {plans.map((p, i) => {
              const meta = platformMeta[p.channel];
              const brief = briefs.find((b) => b.brief_id === p.brief_id);
              return (
                <tr
                  key={p.brief_id}
                  className="border-b border-ink-200 hover:bg-ink-100 transition-colors animate-slide-in"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <td className="py-3 pr-4">
                    <div className="flex flex-col">
                      <span className={`${meta.color}`}>{meta.label}</span>
                      <span className="text-[10px] text-bone-200">{meta.ad_account}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-bone max-w-[280px] truncate">
                    {p.campaign_name}
                  </td>
                  <td className="py-3 pr-4 text-bone-100">{p.segment_label}</td>
                  <td className="py-3 pr-4 text-signal">{p.geo}</td>
                  <td className="py-3 pr-4 text-right text-bone">${p.daily_budget_usd}</td>
                  <td className="py-3 pr-4 text-right">
                    <span className="bg-signal/20 text-signal px-2 py-0.5 text-[10px] tracking-widest uppercase">
                      {p.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
