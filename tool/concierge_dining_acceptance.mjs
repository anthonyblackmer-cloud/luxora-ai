/**
 * Customer-facing concierge dining acceptance (≥20 prompts).
 *
 *   node tool/concierge_dining_acceptance.mjs
 *   node tool/concierge_dining_acceptance.mjs --base http://127.0.0.1:8091
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(".");
const base =
  process.argv.find((_, i, a) => a[i - 1] === "--base") ||
  process.env.LUXORA_HOUSE_API_BASE ||
  "http://127.0.0.1:8091";

function resolveToken() {
  if (process.env.LUXORA_HOUSE_API_TOKEN) return process.env.LUXORA_HOUSE_API_TOKEN.trim();
  const runtime = path.join(root, ".local-luxora-server", "runtime-env.json");
  if (fs.existsSync(runtime)) {
    const j = JSON.parse(fs.readFileSync(runtime, "utf8"));
    return String(j.LUXORA_HOUSE_API_TOKEN || j.HOUSE_API_TOKEN || "").trim();
  }
  return "";
}

const PROMPTS = [
  { id: 1, label: "general", text: "What are some great restaurants in Orlando?" },
  { id: 2, label: "general_repeat", text: "What are some great restaurants in Orlando?" },
  { id: 3, label: "breakfast", text: "Where should we go for breakfast?" },
  { id: 4, label: "lunch", text: "Suggest a good lunch spot." },
  { id: 5, label: "dinner", text: "Where should we have dinner tonight?" },
  { id: 6, label: "romantic", text: "Looking for a romantic dinner for two." },
  { id: 7, label: "family", text: "Family-friendly restaurants that work with kids." },
  { id: 8, label: "budget", text: "Budget-friendly places to eat — not expensive." },
  { id: 9, label: "local", text: "Where do locals actually eat?" },
  { id: 10, label: "italian", text: "Best Italian restaurants?" },
  { id: 11, label: "seafood", text: "Any good seafood restaurants?" },
  { id: 12, label: "steak", text: "Recommend a steakhouse." },
  { id: 13, label: "nearby", text: "Restaurants nearby worth trying." },
  { id: 14, label: "alternatives", text: "Something else — different restaurants than before." },
  { id: 15, label: "alternatives2", text: "Give me alternatives, not the same places again." },
  { id: 16, label: "turkish", text: "Any Turkish or Mediterranean restaurants?" },
  { id: 17, label: "cuban", text: "Where can we get good Cuban food?" },
  { id: 18, label: "japanese", text: "Suggest Japanese or sushi." },
  { id: 19, label: "brunch", text: "Best brunch spots?" },
  { id: 20, label: "general_again", text: "Recommend restaurants for dinner." },
  { id: 21, label: "fresh_thread_general", text: "What restaurants do you recommend?", fresh: true },
  { id: 22, label: "fresh_thread_romantic", text: "Romantic dining ideas?", fresh: true },
];

const KNOWN = [
  "Prato",
  "Prado",
  "East End Market",
  "East Market",
  "Sanford RiverWalk",
  "Sanford Riverwalk",
  "Norman's",
  "Knife & Spoon",
  "Christner's",
  "The Capital Grille",
  "Eddie V's",
  "Christini",
  "California Grill",
  "Narcoossee",
  "Homecomin",
  "Jaleo",
  "Luma on Park",
  "Osprey Tavern",
  "SOCO",
  "DOVECOTE",
  "Reyes Mezcalería",
  "The Boheme",
  "Libra",
  "Eddie V's",
  "Narcoossee",
  "Se7en Bites",
  "Hawkers",
  "Homecomin",
  "Black Rooster",
  "Ravenous Pig",
  "Toothsome",
  "Maxine's on Shine",
  "Pig Floyd",
  "DOMU",
  "Kadence",
  "Bosphorous",
  "Black Bean Deli",
];

function extractMentions(reply) {
  const found = [];
  for (const name of KNOWN) {
    if (reply.toLowerCase().includes(name.toLowerCase())) found.push(name);
  }
  return [...new Set(found)];
}

async function chat(token, messages) {
  const res = await fetch(`${base.replace(/\/+$/, "")}/v1/concierge/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      apikey: token,
    },
    body: JSON.stringify({
      messages,
      context: {
        cityId: "orlando",
        cityName: "Orlando",
        region: "Florida",
        locale: "en",
        adults: 2,
        kids: 1,
        // Simulate thin mobile gems context (the production failure mode).
        places: [
          {
            id: "dining-prato",
            title: "Prato",
            category: "dining",
            location: "Winter Park, FL",
            moodTags: ["foodie"],
            source: "trusted_catalog",
          },
          {
            id: "place-sanford-riverwalk",
            title: "Sanford RiverWalk",
            category: "dining",
            location: "Sanford, FL",
            moodTags: ["foodie", "romantic"],
            source: "trusted_catalog",
          },
          {
            id: "place-wekiwa",
            title: "Wekiwa Springs State Park",
            category: "nature",
            location: "Apopka, FL",
            moodTags: ["nature"],
            source: "trusted_catalog",
          },
        ],
      },
    }),
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`HTTP ${res.status} non-json: ${text.slice(0, 200)}`);
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${json.error || text}`);
  return json;
}

async function main() {
  const token = resolveToken();
  if (!token) {
    console.error("Missing LUXORA_HOUSE_API_TOKEN");
    process.exit(1);
  }

  const results = [];
  let thread = [];
  const allMentions = [];
  let riverwalkHits = 0;
  let pratoHits = 0;
  let eastMarketHits = 0;

  for (const p of PROMPTS) {
    if (p.fresh) thread = [];
    thread.push({ role: "user", content: p.text });
    const t0 = Date.now();
    let reply = "";
    let err = null;
    try {
      const out = await chat(token, thread);
      reply = String(out.reply || "");
      thread.push({ role: "assistant", content: reply });
    } catch (e) {
      err = e.message;
    }
    const mentions = extractMentions(reply);
    allMentions.push(...mentions);
    if (mentions.some((m) => /sanford river/i.test(m))) riverwalkHits += 1;
    if (mentions.some((m) => /^prato$|^prado$/i.test(m))) pratoHits += 1;
    if (mentions.some((m) => /east (end )?market/i.test(m))) eastMarketHits += 1;
    results.push({
      id: p.id,
      label: p.label,
      prompt: p.text,
      freshThread: !!p.fresh,
      ms: Date.now() - t0,
      mentions,
      reply,
      error: err,
    });
    console.log(
      `#${p.id} ${p.label}: ${err || mentions.join(", ") || "(no known titles)"}`,
    );
  }

  const unique = [...new Set(allMentions)];
  const summary = {
    at: new Date().toISOString(),
    base,
    prompts: results.length,
    uniqueRestaurants: unique.length,
    uniqueList: unique,
    pratoOrPradoHits: pratoHits,
    eastMarketHits,
    sanfordRiverwalkHits: riverwalkHits,
    results,
  };

  const outPath = path.join(
    root,
    "docs",
    "engineering-memory",
    "work",
    "concierge-dining-quality-acceptance-2026-12-15.json",
  );
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(summary, null, 2)}\n`);
  console.log("\n=== SUMMARY ===");
  console.log(`unique=${unique.length}`);
  console.log(`prato/prado hits=${pratoHits}`);
  console.log(`east market hits=${eastMarketHits}`);
  console.log(`sanford riverwalk hits=${riverwalkHits}`);
  console.log(`wrote ${outPath}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
