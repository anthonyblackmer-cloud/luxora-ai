/**
 * Generate per-locale catalog string maps for place/detail English content.
 *
 * Usage:
 *   node tool/generate_catalog_translations.mjs
 *   node tool/generate_catalog_translations.mjs --locales de,es,fr
 *
 * Then catalog_localizer.dart looks up by exact English source string.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('.');
const localesArg = process.argv.find((_, i, a) => a[i - 1] === '--locales');
const locales = (localesArg || 'de,es,fr,hi,it,ja,ko,pt,ru,tr,zh,zh_Hant')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const targets = [
  'lib/data/curated_places_catalog.dart',
  'lib/data/curated_places_attractions.dart',
  'lib/data/curated_places_major_attractions.dart',
  'lib/data/curated_places_dining.dart',
  'lib/data/curated_places_lodging.dart',
  'lib/data/curated_places_wellness.dart',
  'lib/data/feed_items.dart',
  'lib/data/gem_discoveries.dart',
  'lib/data/miami/miami_gem_discoveries.dart',
  'lib/data/saved_trips.dart',
  'lib/data/trip_plans.dart',
  'lib/services/attraction_detail_repository.dart',
  'lib/data/st_augustine/st_augustine_content.dart',
  'lib/data/naples/naples_content.dart',
  'lib/data/miami/miami_content.dart',
  'lib/data/florida_keys/florida_keys_content.dart',
  'lib/data/destin_30a/destin_30a_content.dart',
  'lib/data/tampa_bay/tampa_bay_content.dart',
  'lib/data/nyc/nyc_content.dart',
  'lib/data/vegas/vegas_content.dart',
  'lib/data/orlando/universal_orlando_content.dart',
  'lib/data/orlando/disney_world_content.dart',
];

const FIELD_PATTERNS = [
  /\btitle:\s*'((?:\\.|[^'\\])*)'/g,
  /\bsubtitle:\s*'((?:\\.|[^'\\])*)'/g,
  /\blocation:\s*'((?:\\.|[^'\\])*)'/g,
  /\bdescription:\s*'((?:\\.|[^'\\])*)'/g,
  /\bheadline:\s*'((?:\\.|[^'\\])*)'/g,
  /\bsocialProof:\s*'((?:\\.|[^'\\])*)'/g,
  /\bwhySpecial:\s*'((?:\\.|[^'\\])*)'/g,
  /\bbestTime:\s*'((?:\\.|[^'\\])*)'/g,
  /\bcrowdLevel:\s*'((?:\\.|[^'\\])*)'/g,
  /\binsiderTip:\s*'((?:\\.|[^'\\])*)'/g,
  /\blocalOnlyNote:\s*'((?:\\.|[^'\\])*)'/g,
  /\bemotionalHook:\s*'((?:\\.|[^'\\])*)'/g,
  /\bbestTimeToGo:\s*'((?:\\.|[^'\\])*)'/g,
  /\binsiderTips:\s*'((?:\\.|[^'\\])*)'/g,
  /\bcostRange:\s*'((?:\\.|[^'\\])*)'/g,
  /\bdateRange:\s*'((?:\\.|[^'\\])*)'/g,
  /\bweatherWindow:\s*'((?:\\.|[^'\\])*)'/g,
  /\bliveWeatherNote:\s*'((?:\\.|[^'\\])*)'/g,
  /\bnextExperience:\s*'((?:\\.|[^'\\])*)'/g,
  /\bsunsetWindow:\s*'((?:\\.|[^'\\])*)'/g,
  /\btimelineSnapshot:\s*'((?:\\.|[^'\\])*)'/g,
  /\btime:\s*'((?:\\.|[^'\\])*)'/g,
  /\bcategory:\s*'((?:\\.|[^'\\])*)'/g,
  /\bemotionalLine:\s*'((?:\\.|[^'\\])*)'/g,
];

const localeNames = {
  de: 'German',
  es: 'Spanish',
  fr: 'French',
  hi: 'Hindi',
  it: 'Italian',
  ja: 'Japanese',
  ko: 'Korean',
  pt: 'Portuguese',
  ru: 'Russian',
  tr: 'Turkish',
  zh: 'Simplified Chinese',
  zh_Hant: 'Traditional Chinese',
};

function loadJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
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

function extractCatalogStrings(source) {
  const out = new Set();
  for (const regex of FIELD_PATTERNS) {
    regex.lastIndex = 0;
    let match;
    while ((match = regex.exec(source)) !== null) {
      const raw = match[1]
        .replace(/\\n/g, '\n')
        .replace(/\\'/g, "'")
        .replace(/\\\\/g, '\\');
      const value = raw.trim();
      if (!value || value.length < 8) continue;
      if (!/[A-Za-z]{4}/.test(value)) continue;
      if (/^https?:\/\//i.test(value)) continue;
      // Skip obvious proper-name-only short titles later via length
      out.add(value);
    }
  }
  return out;
}

function dartEscape(s) {
  return s
    .replace(/\\/g, '\\\\')
    .replace(/\$/g, '\\\$')
    .replace(/'/g, "\\'");
}

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

async function translateBatch(apiKey, items, locale) {
  const payload = Object.fromEntries(items.map((t, i) => [`k${i}`, t]));
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini',
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `You are a premium travel-copy localizer for Luxora AI.
Translate catalog destination/restaurant narrative strings into ${localeNames[locale] || locale}.
Keep place proper names, park names, and brand Luxora unchanged when they appear as names.
Tone: polished concierge, natural ${localeNames[locale] || locale}, not literal machine tone.
Return JSON object with the same keys (k0, k1, …) mapping to translated strings only.`,
        },
        { role: 'user', content: JSON.stringify(payload) },
      ],
    }),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${await res.text()}`);
  }
  const data = await res.json();
  const content = data.choices?.[0]?.message?.content || '{}';
  try {
    return JSON.parse(content);
  } catch {
    // Model sometimes returns truncated JSON on long travel copy — retry once smaller.
    throw new Error(`bad_json:${content.slice(0, 120)}`);
  }
}

function writeLocaleFile(locale, map) {
  const fileName =
    locale === 'zh_Hant'
      ? 'catalog_translations_zh_Hant.dart'
      : `catalog_translations_${locale}.dart`;
  const constName =
    locale === 'zh_Hant'
      ? 'zhHantCatalogTranslations'
      : `${locale}CatalogTranslations`;
  const lines = [
    `// Auto-generated by tool/generate_catalog_translations.mjs — do not edit by hand.`,
    `const ${constName} = <String, String>{`,
  ];
  for (const [src, tr] of [...map.entries()].sort((a, b) =>
    a[0].localeCompare(b[0]),
  )) {
    lines.push(`  '${dartEscape(src)}': '${dartEscape(tr)}',`);
  }
  lines.push('};', '');
  fs.writeFileSync(path.join(root, 'lib/l10n', fileName), `${lines.join('\n')}\n`);
  return { fileName, constName, count: map.size };
}

async function main() {
  const apiKey = resolveApiKey();
  if (!apiKey) {
    console.error('OPENAI_API_KEY missing');
    process.exit(1);
  }

  const phrases = new Set();
  for (const rel of targets) {
    const abs = path.join(root, rel);
    if (!fs.existsSync(abs)) continue;
    for (const s of extractCatalogStrings(fs.readFileSync(abs, 'utf8'))) {
      phrases.add(s);
    }
  }
  const sorted = [...phrases].sort((a, b) => a.localeCompare(b));
  console.log(`catalog phrases=${sorted.length}`);

  async function translateSafe(batch, locale) {
    /** @type {Map<string, string>} */
    const out = new Map();
    try {
      const translated = await translateBatch(apiKey, batch, locale);
      batch.forEach((src, i) => {
        const raw = translated[`k${i}`];
        out.set(src, typeof raw === 'string' && raw.trim() ? raw.trim() : src);
      });
      return out;
    } catch (e) {
      if (batch.length <= 1) {
        console.warn(`${locale} leave EN: ${e.message?.slice(0, 80)}`);
        for (const src of batch) out.set(src, src);
        return out;
      }
      console.warn(`${locale} split ${batch.length}: ${e.message?.slice(0, 80)}`);
      const mid = Math.ceil(batch.length / 2);
      const a = await translateSafe(batch.slice(0, mid), locale);
      const b = await translateSafe(batch.slice(mid), locale);
      for (const [k, v] of a) out.set(k, v);
      for (const [k, v] of b) out.set(k, v);
      return out;
    }
  }

  for (const locale of locales) {
    const map = new Map();
    let done = 0;
    for (const batch of chunk(sorted, 10)) {
      const translated = await translateSafe(batch, locale);
      for (const [src, tr] of translated) map.set(src, tr);
      done += batch.length;
      console.log(`${locale}: ${done}/${sorted.length}`);
    }
    const written = writeLocaleFile(locale, map);
    console.log(`wrote ${written.fileName} (${written.count})`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
