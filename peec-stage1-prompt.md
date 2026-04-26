# Stage 1 — Peec MCP scan prompt

Run this in **Claude Desktop** with the Peec MCP connected. Replace `{BRAND_NAME}` with your brand. Claude will execute Peec MCP tool calls and return a single JSON object you paste into the demo app.

---

## The prompt

```
Run a weekly GEO-to-Ads scan for schwarzkopf using the Peec MCP server. I need a structured JSON output for downstream automation.

Step 1 — Resolve project context:
- list_projects → pick the project for schwarzkopf
- list_brands, list_topics, list_models for that project

Step 2 — Pull the four signal streams (date range = last 7 days):

A) GAP signals
   - get_actions(scope="overview")
   - For top 2 high-opportunity rows, drill into the matching scope (owned/editorial/reference/ugc)
   - Capture topic, country, url_classification, opportunity_score, relative_score, recommendation text

B) HOOK signals
   - list_search_queries with dimensions [topic_id, country_code, model_id]
   - Cluster sub-queries semantically into 2–3 clusters per topic
   - For each cluster, capture cluster_label, 3 representative sub_queries, country, model_id

C) GEO signals
   - get_brand_report with dimensions ["topic_id", "country_code"]
   - For each topic, find country buckets where {BRAND_NAME} is under-indexed (brand_visibility < 0.7 × category_avg_visibility)
   - Capture topic, country, brand_visibility, category_avg_visibility, underindex_pct, recommendation

D) COMPETITOR signals (the novel one)
   - get_brand_report dimensions=["brand_id", "date", "topic_id", "country_code"], last 28 days
   - Compute week-over-week visibility delta per (competitor, topic, country)
   - For competitors with WoW delta >= +15%:
     * get_url_report filtered by mentioned_brand_id = competitor_id, last 7 days vs prior 7 days
     * Find URLs cited this week that were NOT cited the prior week
     * For up to 2 such URLs, call get_url_content and include a 2-3 sentence excerpt summarizing what the page is about
   - Capture topic, country, competitor_name, competitor_id, visibility_delta_wow, new_cited_urls (with title + classification), url_content_excerpt

Step 3 — Output ONE JSON object exactly matching this TypeScript type:

interface PeecImport {
  brand_name: string;
  project_id: string;
  scan_date: string;  // ISO date
  date_range: { start: string; end: string };
  signals: PeecSignal[];  // mixed array of the four signal types below
}

type PeecSignal =
  | { id: string; stream: "gap"; topic: string; country: string; url_classification: string; opportunity_score: number; relative_score: 1|2|3; recommendation: string }
  | { id: string; stream: "hook"; topic: string; country: string; cluster_label: string; sub_queries: string[]; model_id: string }
  | { id: string; stream: "geo"; topic: string; country: string; brand_visibility: number; category_avg_visibility: number; underindex_pct: number; recommendation: string }
  | { id: string; stream: "competitor"; topic: string; country: string; competitor_name: string; competitor_id: string; visibility_delta_wow: number; new_cited_urls: { url: string; title: string; classification: string }[]; url_content_excerpt: string };

Aim for 6–10 signals total, mixed across all four streams. Country codes are ISO 3166-1 alpha-2.

Output ONLY the JSON. No commentary, no markdown fences.
```

---

## What to do with the result

Paste the JSON Claude returns into `src/lib/sample-data.ts`, replacing the existing `samplePeecImport` export.

Then run `npm run dev` and the dashboard will use your real brand data end-to-end.
