// Data contract for the GEO-to-Ads pipeline.
// Stage 1 inputs are imported from Claude Desktop (Peec MCP results).
// Subsequent stages consume them through these shapes.

export type Stream = "gap" | "hook" | "geo" | "competitor";

export interface PeecGapSignal {
  id: string;
  stream: "gap";
  topic: string;
  country: string;
  url_classification: string; // e.g. "LISTICLE", "COMPARISON"
  opportunity_score: number; // 0-1
  relative_score: 1 | 2 | 3;
  recommendation: string;
}

export interface PeecHookSignal {
  id: string;
  stream: "hook";
  topic: string;
  country: string;
  cluster_label: string;
  sub_queries: string[]; // representative sub-queries from list_search_queries
  model_id: string; // which AI engine surfaced these
}

export interface PeecGeoSignal {
  id: string;
  stream: "geo";
  topic: string;
  country: string;
  brand_visibility: number; // 0-1, your brand
  category_avg_visibility: number; // 0-1, average of competitors
  underindex_pct: number; // negative number, e.g. -0.31 = 31% under-indexed
  recommendation: string;
}

export interface PeecCompetitorSignal {
  id: string;
  stream: "competitor";
  topic: string;
  country: string;
  competitor_name: string;
  competitor_id: string;
  visibility_delta_wow: number; // e.g. 0.18 = +18% week-over-week
  new_cited_urls: Array<{ url: string; title: string; classification: string }>;
  url_content_excerpt: string; // markdown excerpt from get_url_content
}

export type PeecSignal =
  | PeecGapSignal
  | PeecHookSignal
  | PeecGeoSignal
  | PeecCompetitorSignal;

export interface PeecImport {
  brand_name: string;
  project_id: string;
  scan_date: string;
  date_range: { start: string; end: string };
  signals: PeecSignal[];
}

// Brief = Stage 2 output
export interface Brief {
  brief_id: string;
  source_signal_id: string;
  stream: Stream;
  hook: string;
  angle: string;
  key_points: string[];
  visual_direction: string;
  voice_direction: string;
  voice_script: string; // ready for TTS
  format: "9:16" | "1:1" | "16:9";
  duration_seconds: number;
  cta: string;
  channel: "meta_reels" | "linkedin_video" | "youtube_shorts" | "youtube_long" | "tiktok";
  segment_id: string;
  segment_label: string;
  locale: string;
  country: string;
  topic: string;
  competitor_reference?: string;
}

// Asset = Stage 3 output
export interface Asset {
  asset_id: string;
  brief_id: string;
  image_url: string | null;
  voiceover_url: string | null; // base64 data URL or remote URL
  voiceover_status: "idle" | "generating" | "ready" | "error";
  image_status: "idle" | "generating" | "ready" | "error";
}

// Routing = Stage 4 output (mocked)
export interface PublishPlan {
  brief_id: string;
  channel: Brief["channel"];
  ad_account: string; // mocked
  campaign_name: string;
  segment_label: string;
  geo: string;
  daily_budget_usd: number;
  status: "queued" | "live" | "paused";
  scheduled_for: string;
}

// Measurement = Stage 5 (simulated)
export interface MeasurementResult {
  topic: string;
  country: string;
  baseline_visibility: number;
  projected_visibility_t14: number;
  projected_lift_pct: number;
  attribution_brief_ids: string[];
  confidence: "low" | "medium" | "high";
}
