import { Brief, PublishPlan, MeasurementResult, PeecSignal } from "./types";

// Stage 4: derive a publish plan per brief.
// Daily budget heuristic: short-form social = $50, long-form video = $150, LinkedIn = $200.
const channelBudget: Record<Brief["channel"], number> = {
  meta_reels: 50,
  youtube_shorts: 50,
  tiktok: 50,
  linkedin_video: 200,
  youtube_long: 150,
};

export function buildPublishPlans(briefs: Brief[]): PublishPlan[] {
  const now = new Date();
  return briefs.map((b) => {
    const scheduled = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    return {
      brief_id: b.brief_id,
      channel: b.channel,
      ad_account: "—",
      campaign_name: `${b.topic} · ${b.stream.toUpperCase()} · ${b.country}`,
      segment_label: b.segment_label,
      geo: b.country,
      daily_budget_usd: channelBudget[b.channel],
      status: "queued",
      scheduled_for: scheduled.toISOString(),
    };
  });
}

// Stage 5: project T+14 lift per topic+country bucket.
// Heuristic, transparent: more briefs targeting a bucket → more projected lift.
// Real implementation pulls actual deltas from Peec MCP at T+14d.
export function projectMeasurement(
  briefs: Brief[],
  signals: PeecSignal[]
): MeasurementResult[] {
  // Group briefs by topic+country
  const buckets = new Map<string, Brief[]>();
  for (const b of briefs) {
    const k = `${b.topic}::${b.country}`;
    if (!buckets.has(k)) buckets.set(k, []);
    buckets.get(k)!.push(b);
  }

  const results: MeasurementResult[] = [];
  buckets.forEach((bs, key) => {
    const [topic, country] = key.split("::");
    // Find a relevant geo or competitor signal to set baseline
    const sig = signals.find(
      (s) => s.topic === topic && s.country === country
    );

    let baseline = 0.18; // sensible default
    if (sig?.stream === "geo") baseline = sig.brand_visibility;

    // Projected lift: weighted by stream type — competitor counter-assets carry strongest signal
    const liftPerBrief = bs.reduce((acc, b) => {
      const w =
        b.stream === "competitor" ? 0.04 : b.stream === "geo" ? 0.035 : b.stream === "gap" ? 0.025 : 0.015;
      return acc + w;
    }, 0);

    const projected = Math.min(0.95, baseline + liftPerBrief);
    const liftPct = ((projected - baseline) / Math.max(baseline, 0.01)) * 100;

    results.push({
      topic,
      country,
      baseline_visibility: baseline,
      projected_visibility_t14: projected,
      projected_lift_pct: liftPct,
      attribution_brief_ids: bs.map((b) => b.brief_id),
      confidence: bs.length >= 2 ? "high" : bs.length === 1 ? "medium" : "low",
    });
  });

  // Sort by projected lift descending
  return results.sort((a, b) => b.projected_lift_pct - a.projected_lift_pct);
}
