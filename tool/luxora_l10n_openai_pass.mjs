/**
 * OpenAI pass for Luxora ARB English mirrors (customer-facing only).
 *
 * Loads OPENAI_API_KEY from:
 *   1) process.env.OPENAI_API_KEY
 *   2) .local-luxora-server/runtime-env.json
 *
 * Usage:
 *   node tool/luxora_l10n_openai_pass.mjs
 *   node tool/luxora_l10n_openai_pass.mjs --dry-run
 *   node tool/luxora_l10n_openai_pass.mjs --locales hi,ja,ko
 *
 * Then: flutter gen-l10n && dart run tool/l10n_verify_ci.dart
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('.');
const l10nDir = path.join(root, 'lib/l10n');
const dryRun = process.argv.includes('--dry-run');
const localesArg = process.argv.find((_, i, a) => a[i - 1] === '--locales');
const locales = (localesArg || 'de,es,fr,hi,it,ja,ko,pt,ru,tr,zh')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const model =
  process.env.OPENAI_MODEL?.trim() ||
  'gpt-4o-mini';

const brandAllow = new Set([
  'appTitle',
  'conciergeBrand',
  'navConcierge',
  'conciergeTitle',
  'detailGoogleMaps',
  'detailAppleMaps',
  'storySourceTikTok',
  'storySourceGoogleMaps',
  'hotelLuxoraScore',
]);

function isBrandOrProperNameKey(key) {
  if (brandAllow.has(key)) return true;
  if (key.startsWith('theme')) return true;
  if (key.startsWith('mapSkin')) return true;
  if (key.startsWith('vibe')) return true;
  if (key.startsWith('feedMood')) return true;
  return false;
}

function loadJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function saveArb(loc, arb) {
  fs.writeFileSync(
    path.join(l10nDir, `app_${loc}.arb`),
    `${JSON.stringify(arb, null, 2)}\n`,
    'utf8',
  );
}

function resolveApiKey() {
  const env = process.env.OPENAI_API_KEY?.trim();
  if (env) return env;
  const runtimePath = path.join(root, '.local-luxora-server', 'runtime-env.json');
  if (fs.existsSync(runtimePath)) {
    const j = loadJson(runtimePath);
    const k = String(j.OPENAI_API_KEY || '').trim();
    if (k) return k;
  }
  return '';
}

function placeholders(text) {
  return [...String(text).matchAll(/\{([^{}]+)\}/g)].map((m) => m[0]);
}

function restorePlaceholders(source, translated) {
  const src = placeholders(source);
  const tr = placeholders(translated);
  if (src.length === 0) return translated;
  if (src.length !== tr.length) return source;
  let out = translated;
  for (let i = 0; i < src.length; i += 1) {
    out = out.replace(tr[i], src[i]);
  }
  return out;
}

function looksEnglishMirror(enVal, locVal) {
  if (!enVal || enVal.length < 4) return false;
  if (locVal !== enVal) return false;
  if (!/[A-Za-z]{4}/.test(enVal)) return false;
  if (/^https?:/i.test(enVal)) return false;
  return true;
}

async function translateBatch(apiKey, items, locale) {
  // items: [{key, text}]
  const system = `You are a professional mobile-app localizer for Luxora AI, a premium travel concierge.
Translate UI strings from English to locale "${locale}".
Rules:
- Keep placeholders exactly as-is: {name}, {price}, {count}, ICU select/plural blocks, etc.
- Keep brand names Luxora, Disney, Universal, Orlando, Miami, Tampa Bay, etc. when natural.
- Do not add quotes around the whole string.
- Return strict JSON object: { "<key>": "<translation>", ... } with the same keys.`;

  const payload = Object.fromEntries(items.map((i) => [i.key, i.text]));
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: system },
        {
          role: 'user',
          content: JSON.stringify(payload),
        },
      ],
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`OpenAI HTTP ${res.status}: ${body.slice(0, 240)}`);
  }
  const data = await res.json();
  const content = data.choices?.[0]?.message?.content || '{}';
  return JSON.parse(content);
}

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

async function main() {
  const apiKey = resolveApiKey();
  if (!apiKey) {
    console.error(
      'OPENAI_API_KEY missing (env or .local-luxora-server/runtime-env.json)',
    );
    process.exit(1);
  }

  const en = loadJson(path.join(l10nDir, 'app_en.arb'));
  const enKeys = Object.keys(en).filter((k) => !k.startsWith('@'));

  let total = 0;
  for (const loc of locales) {
    const arb = loadJson(path.join(l10nDir, `app_${loc}.arb`));
    const todo = [];
    for (const key of enKeys) {
      if (isBrandOrProperNameKey(key)) continue;
      const enVal = String(en[key] ?? '');
      const locVal = arb[key] != null ? String(arb[key]) : '';
      if (looksEnglishMirror(enVal, locVal)) {
        todo.push({ key, text: enVal });
      }
    }
    console.log(`${loc}: english_mirrors=${todo.length}`);
    if (todo.length === 0) continue;
    if (dryRun) {
      console.log(
        `  sample: ${todo
          .slice(0, 12)
          .map((t) => t.key)
          .join(', ')}`,
      );
      continue;
    }

    let fixed = 0;
    for (const batch of chunk(todo, 40)) {
      const translated = await translateBatch(apiKey, batch, loc);
      for (const { key, text } of batch) {
        const raw = translated[key];
        if (typeof raw !== 'string' || !raw.trim()) continue;
        arb[key] = restorePlaceholders(text, raw.trim());
        fixed += 1;
      }
    }
    saveArb(loc, arb);
    total += fixed;
    console.log(`${loc}: translated=${fixed}`);
  }

  console.log(
    dryRun
      ? 'dry-run done'
      : `done total=${total} — run: flutter gen-l10n && dart run tool/l10n_verify_ci.dart`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
