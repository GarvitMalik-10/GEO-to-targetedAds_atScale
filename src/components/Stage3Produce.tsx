"use client";

import { Brief, Asset } from "@/lib/types";
import { useEffect, useState } from "react";

interface Stage3Props {
  briefs: Brief[];
  assets: Record<string, Asset>;
  generating: boolean;
}

function aspectClass(format: Brief["format"]): string {
  switch (format) {
    case "9:16":
      return "aspect-[9/16]";
    case "1:1":
      return "aspect-square";
    case "16:9":
      return "aspect-video";
  }
}

function AssetCard({ brief, asset }: { brief: Brief; asset?: Asset }) {
  const [audioPlaying, setAudioPlaying] = useState(false);

  return (
    <div className="panel p-4 animate-fade-up">
      <div className="flex items-center justify-between mb-3">
        <span className="font-mono text-[10px] tracking-widest text-bone-200">
          {brief.channel.replace("_", " ").toUpperCase()} · {brief.format}
        </span>
        <span className="font-mono text-[10px] text-bone-200">{brief.locale}</span>
      </div>

      <div className={`${aspectClass(brief.format)} bg-ink-100 mb-3 overflow-hidden relative max-h-[420px] mx-auto`}>
        {asset?.image_status === "ready" && asset.image_url ? (
          <>
            <img
              src={asset.image_url}
              alt={brief.hook}
              className="w-full h-full object-cover"
            />
            {/* Brief overlay text */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-ink/80 flex items-end p-4">
              <p className="font-serif text-bone text-xl leading-tight tracking-tightest text-shadow">
                {brief.hook}
              </p>
            </div>
          </>
        ) : asset?.image_status === "generating" ? (
          <div className="w-full h-full flex items-center justify-center">
            <span className="dot-pulse animate-pulse-dot" />
            <span className="ml-2 font-mono text-xs text-bone-200">rendering image…</span>
          </div>
        ) : asset?.image_status === "error" ? (
          <div className="w-full h-full flex items-center justify-center text-warn font-mono text-xs">
            image gen failed
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-bone-200 font-mono text-xs">
            image queued
          </div>
        )}
      </div>

      <div className="space-y-2">
        <p className="font-display text-sm text-bone leading-tight">{brief.hook}</p>

        <div className="flex items-center gap-2">
          {asset?.voiceover_status === "ready" && asset.voiceover_url ? (
            <audio
              src={asset.voiceover_url}
              controls
              className="w-full h-8"
              onPlay={() => setAudioPlaying(true)}
              onPause={() => setAudioPlaying(false)}
            />
          ) : asset?.voiceover_status === "generating" ? (
            <div className="flex items-center gap-2 text-bone-200 text-xs font-mono">
              <span className="dot-pulse animate-pulse-dot" />
              synthesizing voice…
            </div>
          ) : asset?.voiceover_status === "error" ? (
            <span className="text-warn font-mono text-xs">voice failed</span>
          ) : (
            <span className="text-bone-200 font-mono text-xs">voice queued</span>
          )}
        </div>

        <div className="pt-2 border-t border-ink-200 flex items-center justify-between font-mono text-[10px] text-bone-200">
          <span>{brief.segment_label}</span>
          <span>{brief.country}</span>
        </div>
      </div>
    </div>
  );
}

export function Stage3Produce({ briefs, assets, generating }: Stage3Props) {
  if (briefs.length === 0) {
    return (
      <div className="panel p-6 text-center text-bone-200 text-sm font-mono">
        Briefs needed before production.
      </div>
    );
  }

  return (
    <div>
      {generating && (
        <div className="panel p-4 mb-3 flex items-center gap-3">
          <span className="dot-pulse animate-pulse-dot" />
          <span className="font-mono text-xs text-bone-200">
            Producing assets · image + voiceover per brief
          </span>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {briefs.map((b) => (
          <AssetCard key={b.brief_id} brief={b} asset={assets[b.brief_id]} />
        ))}
      </div>
    </div>
  );
}
