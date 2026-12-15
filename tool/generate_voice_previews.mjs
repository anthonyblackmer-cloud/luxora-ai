/**
 * One-shot: generate bundled Concierge voice preview MP3s via house TTS.
 * Usage (house running with OPENAI_API_KEY):
 *   node tool/generate_voice_previews.mjs
 * Does not enable premium voices unless house already allows them.
 */
import { mkdirSync, writeFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "assets", "voice_previews");
mkdirSync(outDir, { recursive: true });

const base =
  process.env.LUXORA_HOUSE_API_BASE || "http://127.0.0.1:8091";
const token = process.env.LUXORA_HOUSE_API_TOKEN || "";
const sample =
  process.env.LUXORA_VOICE_PREVIEW_TEXT ||
  "Hi, I'm Luxora — your AI travel concierge. Here's how I sound.";

const voices = ["nova", "coral", "ash", "marin", "cedar"];

async function synth(voice) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${base.replace(/\/$/, "")}/v1/concierge/tts`, {
    method: "POST",
    headers,
    body: JSON.stringify({ text: sample, voice, speed: 1 }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`${voice}: HTTP ${res.status} ${err.slice(0, 200)}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

for (const voice of voices) {
  const dest = join(outDir, `${voice}.mp3`);
  if (existsSync(dest) && !process.env.FORCE_REGENERATE) {
    console.log("skip existing", voice);
    continue;
  }
  try {
    const buf = await synth(voice);
    writeFileSync(dest, buf);
    console.log("wrote", dest, buf.length, "bytes");
  } catch (e) {
    console.warn("failed", voice, String(e.message || e));
  }
}
