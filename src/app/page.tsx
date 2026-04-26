"use client";

import { useState, useCallback, useMemo } from "react";
import { Header } from "@/components/Header";
import { StageHeader } from "@/components/StageHeader";
import { Stage1Sense } from "@/components/Stage1Sense";
import { Stage2Brief } from "@/components/Stage2Brief";
import { Stage3Produce } from "@/components/Stage3Produce";
import { Stage4Ship } from "@/components/Stage4Ship";
import { Stage5Measure } from "@/components/Stage5Measure";
import { samplePeecImport } from "@/lib/sample-data";
import { Brief, Asset, PublishPlan, MeasurementResult, PeecImport } from "@/lib/types";
import { pollinationsUrlForBrief } from "@/lib/pollinations";
import { buildPublishPlans, projectMeasurement } from "@/lib/derive";

type StageStatus = "idle" | "running" | "done" | "error";

export default function Dashboard() {
  // Pipeline state
  const [peecImport, setPeecImport] = useState<PeecImport | null>(null);
  const [briefs, setBriefs] = useState<Brief[]>([]);
  const [assets, setAssets] = useState<Record<string, Asset>>({});
  const [plans, setPlans] = useState<PublishPlan[]>([]);
  const [measurements, setMeasurements] = useState<MeasurementResult[]>([]);

  // Stage statuses
  const [s1, setS1] = useState<StageStatus>("idle");
  const [s2, setS2] = useState<StageStatus>("idle");
  const [s3, setS3] = useState<StageStatus>("idle");
  const [s4, setS4] = useState<StageStatus>("idle");
  const [s5, setS5] = useState<StageStatus>("idle");

  const [briefsRemaining, setBriefsRemaining] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const isRunning = useMemo(
    () => [s1, s2, s3, s4, s5].some((s) => s === "running"),
    [s1, s2, s3, s4, s5]
  );

  // STAGE 1 — Sense (import Peec data; in production this came from Claude Desktop + Peec MCP)
  const runStage1 = useCallback(async () => {
    setError(null);
    setS1("running");
    // Brief delay for visual effect — feels like it's actually fetching
    await new Promise((r) => setTimeout(r, 600));
    setPeecImport(samplePeecImport);
    setS1("done");
  }, []);

  // STAGE 2 — Brief (OpenRouter)
  const runStage2 = useCallback(async () => {
    if (!peecImport) return;
    setS2("running");
    setError(null);
    setBriefsRemaining(peecImport.signals.length);

    const generated: Brief[] = [];
    for (const signal of peecImport.signals) {
      try {
        const res = await fetch("/api/brief", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ signal, brand_name: peecImport.brand_name }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "brief generation failed");
        generated.push(data.brief);
        setBriefs([...generated]);
        setBriefsRemaining(peecImport.signals.length - generated.length);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "unknown error";
        setError(`Stage 2 error on ${signal.id}: ${msg}`);
        setS2("error");
        return;
      }
    }
    setS2("done");
    setBriefsRemaining(0);
  }, [peecImport]);

  // STAGE 3 — Produce (Pollinations + ElevenLabs)
  const runStage3 = useCallback(async () => {
    if (briefs.length === 0 || !peecImport) return;
    setS3("running");
    setError(null);

    // To stay within ElevenLabs free tier, we only voice the first 3 briefs
    // and image-generate all of them in parallel.
    const VOICED_LIMIT = 3;

    // Initialize asset records
    const init: Record<string, Asset> = {};
    for (const b of briefs) {
      init[b.brief_id] = {
        asset_id: `asset_${b.brief_id}`,
        brief_id: b.brief_id,
        image_url: null,
        voiceover_url: null,
        voiceover_status: "idle",
        image_status: "generating",
      };
    }
    setAssets(init);

    // Set image URLs immediately — Pollinations renders on-demand from URL
    const withImages: Record<string, Asset> = { ...init };
    for (const b of briefs) {
      withImages[b.brief_id] = {
        ...withImages[b.brief_id],
        image_url: pollinationsUrlForBrief(b, peecImport.brand_name),
        image_status: "ready",
      };
    }
    setAssets(withImages);

    // Voiceover: sequential to avoid free-tier rate limits
    for (let i = 0; i < Math.min(VOICED_LIMIT, briefs.length); i++) {
      const brief = briefs[i];
      setAssets((prev) => ({
        ...prev,
        [brief.brief_id]: { ...prev[brief.brief_id], voiceover_status: "generating" },
      }));
      try {
        const res = await fetch("/api/voiceover", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ script: brief.voice_script }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "voice failed");
        setAssets((prev) => ({
          ...prev,
          [brief.brief_id]: {
            ...prev[brief.brief_id],
            voiceover_url: data.audio_url,
            voiceover_status: "ready",
          },
        }));
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "unknown";
        setAssets((prev) => ({
          ...prev,
          [brief.brief_id]: { ...prev[brief.brief_id], voiceover_status: "error" },
        }));
        setError(`Voiceover failed on ${brief.brief_id}: ${msg}`);
      }
    }

    setS3("done");
  }, [briefs, peecImport]);

  // STAGE 4 — Ship (mocked routing)
  const runStage4 = useCallback(async () => {
    if (briefs.length === 0) return;
    setS4("running");
    await new Promise((r) => setTimeout(r, 500));
    setPlans(buildPublishPlans(briefs));
    setS4("done");
  }, [briefs]);

  // STAGE 5 — Measure (project T+14)
  const runStage5 = useCallback(async () => {
    if (briefs.length === 0 || !peecImport) return;
    setS5("running");
    await new Promise((r) => setTimeout(r, 500));
    setMeasurements(projectMeasurement(briefs, peecImport.signals));
    setS5("done");
  }, [briefs, peecImport]);

  // Run-all helper for the demo
  const runAll = useCallback(async () => {
    await runStage1();
    // Wait a beat for state to flush then continue. Each stage uses the latest committed state via its own deps.
    setTimeout(async () => {
      await runStage2();
    }, 200);
  }, [runStage1, runStage2]);

  // Auto-cascade: when a stage finishes, auto-run the next IF runAll triggered it
  // (We use simple manual buttons here for demo control — see "Run pipeline" below)

  const totalBriefs = briefs.length;
  const totalAssets = Object.values(assets).filter((a) => a.image_status === "ready").length;
  const brandName = peecImport?.brand_name ?? process.env.NEXT_PUBLIC_BRAND_NAME ?? "—";
  const scanDate = peecImport?.scan_date ?? "—";

  return (
    <div className="min-h-screen">
      <Header brandName={brandName} scanDate={scanDate} isRunning={isRunning} />

      {/* Hero / control bar */}
      <section className="max-w-[1400px] mx-auto px-8 pt-12 pb-8">
        <div className="flex items-end justify-between flex-wrap gap-6">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] uppercase tracking-widest text-signal mb-3">
              Powered by Peec MCP
            </p>
            <h1 className="font-serif text-6xl md:text-7xl text-bone leading-[0.95] tracking-tightest mb-4">
              From AI search gap
              <br />
              <span className="italic">to geo-targeted ad,</span>
              <br />
              in one weekly run.
            </h1>
            <p className="font-display text-bone-100 text-base leading-relaxed max-w-lg">
              Peec senses what AI engines are citing. The pipeline produces, ships, and measures
              whether visibility actually moved. Five stages, one closed loop.
            </p>
          </div>

          <div className="flex flex-col gap-3 min-w-[280px]">
            <button
              onClick={runStage1}
              disabled={s1 === "running"}
              className="bg-signal text-ink font-mono text-xs uppercase tracking-widest px-5 py-3 hover:bg-signal/80 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ① Import Peec scan →
            </button>
            <button
              onClick={runStage2}
              disabled={s1 !== "done" || s2 === "running"}
              className="border border-bone-200 text-bone font-mono text-xs uppercase tracking-widest px-5 py-3 hover:bg-ink-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              ② Generate briefs →
            </button>
            <button
              onClick={runStage3}
              disabled={s2 !== "done" || s3 === "running"}
              className="border border-bone-200 text-bone font-mono text-xs uppercase tracking-widest px-5 py-3 hover:bg-ink-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              ③ Produce assets →
            </button>
            <button
              onClick={runStage4}
              disabled={s3 !== "done" || s4 === "running"}
              className="border border-bone-200 text-bone font-mono text-xs uppercase tracking-widest px-5 py-3 hover:bg-ink-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              ④ Ship to ads →
            </button>
            <button
              onClick={runStage5}
              disabled={s4 !== "done" || s5 === "running"}
              className="border border-bone-200 text-bone font-mono text-xs uppercase tracking-widest px-5 py-3 hover:bg-ink-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              ⑤ Project measurement →
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-6 panel border-l-4 border-l-warn p-4">
            <p className="font-mono text-xs text-warn uppercase tracking-widest mb-1">Error</p>
            <p className="font-mono text-sm text-bone-100">{error}</p>
          </div>
        )}
      </section>

      {/* Stage 1 */}
      <section className="max-w-[1400px] mx-auto px-8 py-10">
        <StageHeader
          number="01"
          title="Sense"
          subtitle="Peec MCP signals: gap · hook · geo · competitor"
          status={s1}
          count={peecImport?.signals.length}
        />
        {peecImport ? (
          <Stage1Sense signals={peecImport.signals} />
        ) : (
          <div className="panel p-8 text-center">
            <p className="font-mono text-xs text-bone-200 uppercase tracking-widest">
              No scan imported yet
            </p>
            <p className="font-display text-bone-100 mt-2 text-sm">
              In production: Claude Desktop runs the Peec MCP scan and exports JSON. Here we use a
              representative weekly scan.
            </p>
          </div>
        )}
      </section>

      {/* Stage 2 */}
      <section className="max-w-[1400px] mx-auto px-8 py-10 border-t border-ink-200">
        <StageHeader
          number="02"
          title="Brief"
          subtitle="Claude translates each signal into a structured creative brief"
          status={s2}
          count={totalBriefs}
        />
        <Stage2Brief
          briefs={briefs}
          generating={s2 === "running"}
          pendingCount={briefsRemaining}
        />
      </section>

      {/* Stage 3 */}
      <section className="max-w-[1400px] mx-auto px-8 py-10 border-t border-ink-200">
        <StageHeader
          number="03"
          title="Produce"
          subtitle="Image (FLUX) · voiceover (ElevenLabs) · localized per market"
          status={s3}
          count={totalAssets}
        />
        <Stage3Produce briefs={briefs} assets={assets} generating={s3 === "running"} />
      </section>

      {/* Stage 4 */}
      <section className="max-w-[1400px] mx-auto px-8 py-10 border-t border-ink-200">
        <StageHeader
          number="04"
          title="Ship"
          subtitle="Routed to Meta · LinkedIn · Google Ads with segment + geo targeting"
          status={s4}
          count={plans.length}
        />
        <Stage4Ship briefs={briefs} plans={plans} />
      </section>

      {/* Stage 5 */}
      <section className="max-w-[1400px] mx-auto px-8 py-10 border-t border-ink-200">
        <StageHeader
          number="05"
          title="Measure"
          subtitle="T+14d Peec re-scan · attribute lift to briefs · prune & scale"
          status={s5}
          count={measurements.length}
        />
        <Stage5Measure results={measurements} />
      </section>

      <footer className="max-w-[1400px] mx-auto px-8 py-12 border-t border-ink-200 mt-12">
        <div className="flex items-center justify-between flex-wrap gap-4 font-mono text-[10px] text-bone-200 uppercase tracking-widest">
          <span>Built for Peec MCP showcase</span>
          <span>{new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}
