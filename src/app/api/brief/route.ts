import { NextRequest, NextResponse } from "next/server";
import { PeecSignal, Brief } from "@/lib/types";

// Generates a structured Brief from a Peec signal using OpenRouter free-tier models.
// We deliberately ask for strict JSON to keep parsing robust.

const SYSTEM_PROMPT = `You are the briefing layer of an enterprise marketing pipeline that converts AI search visibility signals (from Peec AI) into paid-social creative briefs.

You receive ONE Peec signal at a time. You output ONE creative brief as strict JSON, nothing else — no markdown fences, no commentary.

The brief must be channel-appropriate and segment-targeted. Use these rules:

CHANNEL ROUTING:
- stream "competitor" → match where the competitor is winning. Default: linkedin_video for B2B topics, meta_reels for consumer.
- stream "gap" → if url_classification is LISTICLE/COMPARISON, use linkedin_video or youtube_long. If HOW_TO_GUIDE, use youtube_shorts.
- stream "geo" → meta_reels + youtube_shorts mix (pick one)
- stream "hook" → meta_reels or youtube_shorts (short-form social)

FORMAT BY CHANNEL:
- meta_reels, youtube_shorts, tiktok → "9:16", duration 15-30s
- linkedin_video → "1:1", duration 30-60s
- youtube_long → "16:9", duration 60s

SEGMENT MAPPING (B2B SaaS / enterprise marketing personas):
- "vp_marketing_global_enterprise" — VP Marketing, 1000+ employees
- "head_of_growth_b2b_smb" — Head of Growth, 50-500 employees
- "marketing_ops_enterprise" — Marketing Ops/Analytics, enterprise
- "agency_strategist" — Agency strategists/account directors
- "cmo_enterprise" — CMO, 5000+ employees

LOCALE: derive from country (DE → de-DE, FR → fr-FR, ES → es-ES, JP → ja-JP, GB → en-GB, US → en-US).

VOICE SCRIPT: must be ready-to-TTS, plain text, no stage directions, fits within duration_seconds × ~2.5 words/second.

Output schema (strict JSON):
{
  "hook": "single line, max 12 words, no questions if possible",
  "angle": "1 sentence strategic angle",
  "key_points": ["3-5 short bullets"],
  "visual_direction": "1-2 sentences, concrete imagery",
  "voice_direction": "tone, pace, energy",
  "voice_script": "the actual words to be spoken",
  "format": "9:16 | 1:1 | 16:9",
  "duration_seconds": number,
  "cta": "short call to action",
  "channel": "meta_reels | linkedin_video | youtube_shorts | youtube_long | tiktok",
  "segment_id": "one from the segment list above",
  "segment_label": "human-readable version",
  "locale": "xx-XX",
  "competitor_reference": "optional, only if signal.stream is 'competitor'"
}`;

export async function POST(req: NextRequest) {
  try {
    const { signal, brand_name } = (await req.json()) as {
      signal: PeecSignal;
      brand_name: string;
    };

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENROUTER_API_KEY not set in .env.local" },
        { status: 500 }
      );
    }

    const userMsg = `BRAND: ${brand_name}\n\nPEEC SIGNAL:\n${JSON.stringify(signal, null, 2)}\n\nReturn ONLY the JSON brief.`;

    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "GEO-to-Ads Engine",
      },
      body: JSON.stringify({
        // Free-tier model on OpenRouter — strong at structured output
        model: "openrouter/free",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userMsg },
        ],
        temperature: 0.6,
        response_format: { type: "json_object" },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: `OpenRouter error ${res.status}: ${errText}` },
        { status: 502 }
      );
    }

    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      return NextResponse.json({ error: "Empty response from model" }, { status: 502 });
    }

    let parsed;
    try {
      // Some free models occasionally wrap in ```json — strip if needed
      const cleaned = content.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim();
      parsed = JSON.parse(cleaned);
    } catch {
      return NextResponse.json(
        { error: "Model did not return valid JSON", raw: content },
        { status: 502 }
      );
    }

    const brief: Brief = {
      brief_id: `brief_${signal.id}_${Date.now().toString(36)}`,
      source_signal_id: signal.id,
      stream: signal.stream,
      topic: signal.topic,
      country: signal.country,
      ...parsed,
    };

    return NextResponse.json({ brief });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
