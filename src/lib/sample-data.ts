import { PeecImport } from "./types";

// This file mimics the JSON Claude Desktop produces after running the Peec MCP scan.
// Replace `signals` with the real output from your Stage 1 Claude conversation.

export const samplePeecImport: PeecImport = {
  brand_name: "Acme",
  project_id: "proj_demo_acme",
  scan_date: "2026-04-26",
  date_range: { start: "2026-04-19", end: "2026-04-26" },
  signals: [
    {
      id: "sig_001",
      stream: "competitor",
      topic: "AI marketing analytics",
      country: "DE",
      competitor_name: "Brandwatch",
      competitor_id: "br_brandwatch",
      visibility_delta_wow: 0.23,
      new_cited_urls: [
        {
          url: "https://www.brandwatch.com/blog/ai-search-optimization-2026/",
          title: "The Definitive Guide to AI Search Optimization in 2026",
          classification: "ARTICLE",
        },
        {
          url: "https://www.brandwatch.com/blog/llm-citation-strategy/",
          title: "How to Get Cited by LLMs: A 12-Step Strategy",
          classification: "HOW_TO_GUIDE",
        },
      ],
      url_content_excerpt:
        "Brandwatch shipped a coordinated content push this week targeting 'AI search optimization' and 'LLM citation strategy' — both pieces feature original research, expert quotes, and structured data markup. The 12-step guide is already cited in 3 ChatGPT responses on related prompts.",
    },
    {
      id: "sig_002",
      stream: "gap",
      topic: "AI marketing analytics",
      country: "FR",
      url_classification: "COMPARISON",
      opportunity_score: 0.78,
      relative_score: 3,
      recommendation:
        "Competitors win 4x more comparison-page citations in France for 'meilleur outil analytics IA'. No Acme comparison page indexed in fr-FR.",
    },
    {
      id: "sig_003",
      stream: "geo",
      topic: "social listening platforms",
      country: "ES",
      brand_visibility: 0.08,
      category_avg_visibility: 0.31,
      underindex_pct: -0.74,
      recommendation:
        "Acme is severely under-indexed in Spain on 'social listening platforms' (8% vs 31% category avg). Competitors Talkwalker and Sprinklr dominate ES citations.",
    },
    {
      id: "sig_004",
      stream: "hook",
      topic: "AI marketing analytics",
      country: "US",
      cluster_label: "Real-time competitor monitoring",
      sub_queries: [
        "best AI tool to monitor competitor campaigns in real time",
        "how to track when a competitor launches a new campaign",
        "AI alerts for competitor marketing moves",
      ],
      model_id: "perplexity-scraper",
    },
    {
      id: "sig_005",
      stream: "hook",
      topic: "AI marketing analytics",
      country: "DE",
      cluster_label: "Cross-channel attribution for AI search",
      sub_queries: [
        "wie messe ich AI search visibility",
        "attribution model for ChatGPT mentions",
        "GEO measurement tools 2026",
      ],
      model_id: "chatgpt-scraper",
    },
    {
      id: "sig_006",
      stream: "competitor",
      topic: "social listening platforms",
      country: "US",
      competitor_name: "Sprinklr",
      competitor_id: "br_sprinklr",
      visibility_delta_wow: 0.15,
      new_cited_urls: [
        {
          url: "https://www.sprinklr.com/insights/state-of-social-2026/",
          title: "The State of Social 2026: Original Research Report",
          classification: "ARTICLE",
        },
      ],
      url_content_excerpt:
        "Sprinklr published a 60-page original research report with proprietary data from 2,000 brands. Already cited as a primary source in Perplexity and Gemini responses about 'social media trends 2026'.",
    },
    {
      id: "sig_007",
      stream: "gap",
      topic: "AI marketing analytics",
      country: "GB",
      url_classification: "LISTICLE",
      opportunity_score: 0.62,
      relative_score: 2,
      recommendation:
        "Editorial listicles like 'Top 10 AI marketing tools' drive 40% of category citations in the UK. Acme appears in only 2 of 14 tracked listicles vs 9 for top competitor.",
    },
    {
      id: "sig_008",
      stream: "geo",
      topic: "AI marketing analytics",
      country: "JP",
      brand_visibility: 0.12,
      category_avg_visibility: 0.22,
      underindex_pct: -0.45,
      recommendation:
        "Acme under-indexed in Japan. Local competitor Plaid dominates citations. No Japanese-language assets currently in market.",
    },
  ],
};
