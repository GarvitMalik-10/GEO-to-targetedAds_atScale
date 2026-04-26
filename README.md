# GEO-to-Ads Engine — Demo App

A 5-stage pipeline that turns Peec AI search visibility signals into geo-targeted paid-social campaigns and closes the loop by re-measuring on Peec.

Built for screen-recording a 2–3 minute walkthrough video.

---

## Stack

| Stage | Tech | Free? |
| --- | --- | --- |
| 1. Sense | Peec MCP via Claude Desktop → exported JSON | yes |
| 2. Brief | OpenRouter (Llama 3.3 70B free) | yes |
| 3. Produce — image | Pollinations.ai (FLUX) — keyless | yes |
| 3. Produce — voice | ElevenLabs Flash v2.5 (free tier) | yes |
| 4. Ship | Mocked routing UI (would plug into Meta / LinkedIn / Google Ads APIs) | n/a |
| 5. Measure | Projection logic; production calls Peec MCP again at T+14d | yes |

---

## One-time setup (5 minutes)

```bash
# 1. Install
cd geo-to-ads
npm install

# 2. Get free API keys
#    OpenRouter: https://openrouter.ai/keys  (no card needed)
#    ElevenLabs: https://elevenlabs.io       (free tier, no card needed)

# 3. Configure
cp .env.example .env.local
# Edit .env.local and paste your keys

# 4. Run
npm run dev
# → http://localhost:3000
```

---

## How to run the demo

The dashboard has 5 buttons mirroring the 5 pipeline stages. Click them in order while recording:

1. **① Import Peec scan** — instant. Loads the Peec MCP scan output as 8 signals across 4 streams (gap, hook, geo, competitor).
2. **② Generate briefs** — ~30 seconds. OpenRouter generates one structured brief per signal.
3. **③ Produce assets** — ~20 seconds. Image URLs render from Pollinations; voiceovers stream from ElevenLabs (first 3 only to stay in free tier).
4. **④ Ship to ads** — instant. Shows the mocked routing table: each brief mapped to its platform, segment, geo, budget.
5. **⑤ Project measurement** — instant. Closes the loop with projected T+14 visibility lift per topic+country.

Total runtime: ~1 minute end-to-end.

---

## Wiring real Peec data (when you're ready)

The current `src/lib/sample-data.ts` is structured to look like the JSON your Peec MCP scan would produce. To wire your real brand:

1. Open Claude Desktop with the Peec MCP connector active.
2. Paste the prompt from `peec-stage1-prompt.md` (see below).
3. Claude returns a JSON object matching the `PeecImport` shape.
4. Save it to `src/lib/sample-data.ts` (replace the existing export) or paste into the dashboard via a future "Import" button.

---

## Recording notes

- Run on a 1440p+ display, browser at full width
- Hide the dock; toggle Do-Not-Disturb
- Use `Cmd+Shift+5` (macOS) or OBS for screen capture
- Narrate each stage as you click — the loading transitions are timed for ~5–8 seconds of voiceover each
- Total recording length should land around 2:30–3:00

---

## Known limits

- ElevenLabs free tier voices the first 3 briefs only. The rest show "voice queued" — fine for a demo, swap voices for the second set if you have credits.
- OpenRouter free models occasionally rate-limit. If brief generation stalls, the error panel surfaces it clearly. Wait 30s and retry.
- Image generation is on-demand from Pollinations; first paint can take 5–10 seconds. The grid renders progressively.
