import { NextRequest, NextResponse } from "next/server";

// ElevenLabs free tier — ~10k characters/month
// Using flash v2.5 for speed, default voice (Rachel) so no voice cloning needed for demo

const DEFAULT_VOICE_ID = "21m00Tcm4TlvDq8ikWAM"; // Rachel — public, no clone required

export async function POST(req: NextRequest) {
  try {
    const { script, voice_id } = (await req.json()) as {
      script: string;
      voice_id?: string;
    };

    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "ELEVENLABS_API_KEY not set in .env.local" },
        { status: 500 }
      );
    }

    if (!script || script.length === 0) {
      return NextResponse.json({ error: "Empty script" }, { status: 400 });
    }

    if (script.length > 2500) {
      return NextResponse.json(
        { error: "Script too long for free tier batch — keep under 2500 chars" },
        { status: 400 }
      );
    }

    const voiceId = voice_id ?? DEFAULT_VOICE_ID;

    const res = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text: script,
          model_id: "eleven_flash_v2_5",
          voice_settings: { stability: 0.5, similarity_boost: 0.75 },
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: `ElevenLabs error ${res.status}: ${errText}` },
        { status: 502 }
      );
    }

    const buf = await res.arrayBuffer();
    const base64 = Buffer.from(buf).toString("base64");
    const dataUrl = `data:audio/mpeg;base64,${base64}`;

    return NextResponse.json({ audio_url: dataUrl });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
