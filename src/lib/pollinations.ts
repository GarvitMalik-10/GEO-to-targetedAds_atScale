import { Brief } from "./types";

// Pollinations.ai is a free, keyless image generation service.
// We compose a prompt from the brief's visual_direction + hook + brand context.

export function pollinationsUrlForBrief(brief: Brief, brandName: string): string {
  const dimensions = brief.format === "9:16" ? { w: 720, h: 1280 } : brief.format === "1:1" ? { w: 1024, h: 1024 } : { w: 1280, h: 720 };

  // Compose a prompt that's bold but brand-safe
  const prompt = [
    brief.visual_direction,
    `editorial advertising photography for ${brandName}`,
    "high contrast, cinematic lighting, premium B2B aesthetic, no text overlay, no logos",
    "shot on Hasselblad, 35mm, color graded",
  ]
    .filter(Boolean)
    .join(", ");

  const encoded = encodeURIComponent(prompt);
  // seed makes it deterministic for the same brief
  const seed = brief.brief_id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return `https://image.pollinations.ai/prompt/${encoded}?width=${dimensions.w}&height=${dimensions.h}&nologo=true&seed=${seed}&model=flux`;
}
