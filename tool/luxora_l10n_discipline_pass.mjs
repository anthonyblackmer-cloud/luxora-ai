/**
 * Discipline-style Luxora full-app localization pass.
 *
 * Audits + repairs:
 *   1) ARB English mirrors / broken placeholders / mojibake / known bad calques
 *   2) Catalog narrative maps (dining/lodging/wellness + city content)
 *
 * Usage:
 *   node tool/luxora_l10n_discipline_pass.mjs --audit-only
 *   node tool/luxora_l10n_discipline_pass.mjs
 *   node tool/luxora_l10n_discipline_pass.mjs --arb-only
 *   node tool/luxora_l10n_discipline_pass.mjs --catalog-only
 *   node tool/luxora_l10n_discipline_pass.mjs --locales de,es,zh,zh_Hant
 *   node tool/luxora_l10n_discipline_pass.mjs --dry-run
 *
 * Then:
 *   flutter gen-l10n && dart run tool/l10n_verify_ci.dart
 *
 * Requires OPENAI_API_KEY (env or .local-luxora-server/runtime-env.json).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const l10nDir = path.join(root, 'lib/l10n');
const progressPath = path.join(root, 'tool/l10n_discipline_progress.json');

const dryRun = process.argv.includes('--dry-run');
const auditOnly = process.argv.includes('--audit-only');
const arbOnly = process.argv.includes('--arb-only');
const catalogOnly = process.argv.includes('--catalog-only');
const localesArg = process.argv.find((_, i, a) => a[i - 1] === '--locales');
const locales = (localesArg || 'de,es,fr,hi,it,ja,ko,pt,ru,tr,zh,zh_Hant')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const model = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';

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

/** Surgical hard-fixes for known machine-translation failures. */
const hardFixes = {
  zh: {
    navTicketSavings: '优惠',
    ticketItineraryMatchTitle: '行程优惠核对',
  },
  zh_Hant: {
    navTicketSavings: '優惠',
    ticketItineraryMatchTitle: '行程優惠核對',
  },
  ja: {
    navTicketSavings: 'お得',
    ticketItineraryMatchTitle: '旅程のお得チェック',
  },
  ko: {
    navTicketSavings: '할인',
  },
  es: {
    ticketItineraryMatchTitle: 'Revisión de ahorros del itinerario',
  },
  fr: {
    ticketItineraryMatchTitle: "Vérification des économies d'itinéraire",
  },
  de: {
    ticketItineraryMatchTitle: 'Ersparnisprüfung für die Reiseroute',
  },
  tr: {
    ticketSortLabel: 'Sıralama',
  },
  pt: {
    navTicketSavings: 'Poupanças',
  },
};

const catalogTargets = [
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
  /\bblurb:\s*'((?:\\.|[^'\\])*)'/g,
  /\bsummary:\s*'((?:\\.|[^'\\])*)'/g,
  /\bbody:\s*'((?:\\.|[^'\\])*)'/g,
  /\btagline:\s*'((?:\\.|[^'\\])*)'/g,
  /\btip:\s*'((?:\\.|[^'\\])*)'/g,
  /\bnote:\s*'((?:\\.|[^'\\])*)'/g,
];

function loadJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function saveJson(p, obj) {
  fs.writeFileSync(p, `${JSON.stringify(obj, null, 2)}\n`, 'utf8');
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

function arbPath(loc) {
  return path.join(l10nDir, `app_${loc}.arb`);
}

function isBrandOrProperNameKey(key) {
  if (brandAllow.has(key)) return true;
  if (key.startsWith('theme')) return true;
  if (key.startsWith('mapSkin')) return true;
  if (key.startsWith('vibe')) return true;
  if (key.startsWith('feedMood')) return true;
  return false;
}

function placeholders(text) {
  return [...String(text).matchAll(/\{([^{}]+)\}/g)].map((m) => m[0]);
}

function placeholderNames(text) {
  return [...String(text).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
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

function hasMojibake(s) {
  return /â€™|â€œ|â€|â€“|â€”|â€¦|Ã¢â‚¬|ðŸ|Â©|Â®|Â£|Â·/.test(s);
}

function isBrokenPlaceholder(enVal, locVal) {
  if (String(enVal).includes('plural')) {
    return enVal.includes('{count') && !String(locVal).includes('{count');
  }
  if (placeholderNames(enVal).join(',') !== placeholderNames(locVal).join(',')) {
    return true;
  }
  if (String(locVal).includes('}') && !String(locVal).includes('{')) return true;
  return false;
}

/** Heuristic: bank-savings / cheque calques that scream machine translation. */
function looksSuspiciousCalque(key, enVal, locVal) {
  if (!locVal || locVal === enVal) return false;
  const k = key.toLowerCase();
  const v = String(locVal);
  if (
    (k.includes('savings') || k.includes('ticket') || k.includes('nav')) &&
    /(储蓄|儲蓄|貯蓄|저금|cheque|chèque|小切手)/i.test(v)
  ) {
    return true;
  }
  if (/savings check/i.test(enVal) && /(支票|小切手|cheque|chèque)/i.test(v)) {
    return true;
  }
  if (hasMojibake(v)) return true;
  return false;
}

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

async function translateBatch(apiKey, items, locale, kind) {
  const language = localeNames[locale] || locale;
  const system =
    kind === 'catalog'
      ? `You are a premium travel-copy localizer for Luxora AI.
Translate catalog destination/restaurant/attraction narrative strings into ${language}.
Keep place proper names, park names, and brand Luxora unchanged when they appear as names.
Tone: polished concierge, natural ${language}, not literal machine tone.
Return JSON object with the same keys mapping to translated strings only.`
      : `You are a professional mobile-app localizer for Luxora AI, a premium travel concierge.
Translate UI strings from English to ${language}.
Rules:
- Keep placeholders exactly as-is: {name}, {price}, {count}, ICU select/plural blocks, etc.
- "Savings" means travel discounts / deals / money saved — NEVER bank deposits, cheques, or piggy-bank wording.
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
      temperature: 0.15,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: JSON.stringify(payload) },
      ],
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`OpenAI HTTP ${res.status}: ${body.slice(0, 280)}`);
  }
  const data = await res.json();
  const content = data.choices?.[0]?.message?.content || '{}';
  return JSON.parse(content);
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
      if (/\$\{/.test(value)) continue; // skip broken template leftovers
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

function catalogFileMeta(locale) {
  if (locale === 'zh_Hant') {
    return {
      fileName: 'catalog_translations_zh_Hant.dart',
      constName: 'zhHantCatalogTranslations',
    };
  }
  return {
    fileName: `catalog_translations_${locale}.dart`,
    constName: `${locale}CatalogTranslations`,
  };
}

function loadExistingCatalogMap(locale) {
  const { fileName, constName } = catalogFileMeta(locale);
  const abs = path.join(l10nDir, fileName);
  if (!fs.existsSync(abs)) return new Map();
  const src = fs.readFileSync(abs, 'utf8');
  const map = new Map();
  // Match: 'key': 'value',
  const re = /'((?:\\.|[^'\\])*)'\s*:\s*'((?:\\.|[^'\\])*)'/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    const k = m[1].replace(/\\'/g, "'").replace(/\\\\/g, '\\');
    const v = m[2].replace(/\\'/g, "'").replace(/\\\\/g, '\\');
    map.set(k, v);
  }
  // Validate const name presence lightly
  if (!src.includes(constName)) {
    console.warn(`warn: ${fileName} missing ${constName}`);
  }
  return map;
}

function writeCatalogMap(locale, map) {
  const { fileName, constName } = catalogFileMeta(locale);
  const lines = [
    `// Auto-generated by tool/luxora_l10n_discipline_pass.mjs — do not edit by hand.`,
    `const ${constName} = <String, String>{`,
  ];
  for (const [src, tr] of [...map.entries()].sort((a, b) =>
    a[0].localeCompare(b[0]),
  )) {
    lines.push(`  '${dartEscape(src)}': '${dartEscape(tr)}',`);
  }
  lines.push('};', '');
  fs.writeFileSync(path.join(l10nDir, fileName), `${lines.join('\n')}\n`);
  return map.size;
}

function auditArbs() {
  const en = loadJson(arbPath('en'));
  const enKeys = Object.keys(en).filter((k) => !k.startsWith('@'));
  const report = {};
  for (const loc of locales) {
    if (loc === 'en') continue;
    const arb = loadJson(arbPath(loc));
    const mirrors = [];
    const broken = [];
    const suspicious = [];
    const missing = [];
    for (const key of enKeys) {
      if (isBrandOrProperNameKey(key)) continue;
      const enVal = String(en[key] ?? '');
      if (arb[key] == null) {
        missing.push(key);
        continue;
      }
      const locVal = String(arb[key]);
      if (looksEnglishMirror(enVal, locVal)) mirrors.push(key);
      if (isBrokenPlaceholder(enVal, locVal)) broken.push(key);
      if (looksSuspiciousCalque(key, enVal, locVal)) suspicious.push(key);
    }
    report[loc] = {
      mirrors: mirrors.length,
      broken: broken.length,
      suspicious: suspicious.length,
      missing: missing.length,
      sampleMirrors: mirrors.slice(0, 8),
      sampleSuspicious: suspicious.slice(0, 8),
    };
  }
  return report;
}

function collectCatalogPhrases() {
  const phrases = new Set();
  for (const rel of catalogTargets) {
    const abs = path.join(root, rel);
    if (!fs.existsSync(abs)) {
      console.warn(`catalog target missing: ${rel}`);
      continue;
    }
    for (const s of extractCatalogStrings(fs.readFileSync(abs, 'utf8'))) {
      phrases.add(s);
    }
  }
  return [...phrases].sort((a, b) => a.localeCompare(b));
}

async function translateSafe(apiKey, batch, locale, kind) {
  const items = batch.map((b, i) =>
    typeof b === 'string' ? { key: `k${i}`, text: b } : b,
  );
  try {
    const translated = await translateBatch(apiKey, items, locale, kind);
    return translated;
  } catch (e) {
    if (items.length <= 1) {
      console.warn(`${locale} leave EN: ${e.message?.slice(0, 100)}`);
      return Object.fromEntries(items.map((i) => [i.key, i.text]));
    }
    console.warn(`${locale} split ${items.length}: ${e.message?.slice(0, 100)}`);
    const mid = Math.ceil(items.length / 2);
    const a = await translateSafe(apiKey, items.slice(0, mid), locale, kind);
    const b = await translateSafe(apiKey, items.slice(mid), locale, kind);
    return { ...a, ...b };
  }
}

async function passArbs(apiKey, progress) {
  const en = loadJson(arbPath('en'));
  const enKeys = Object.keys(en).filter((k) => !k.startsWith('@'));
  let total = 0;

  for (const loc of locales) {
    if (loc === 'en') continue;
    if (!fs.existsSync(arbPath(loc))) {
      console.warn(`skip missing arb ${loc}`);
      continue;
    }
    const arb = loadJson(arbPath(loc));
    const fixes = hardFixes[loc] || {};
    for (const [k, v] of Object.entries(fixes)) {
      if (arb[k] !== v) {
        arb[k] = v;
        console.log(`${loc}: hard-fix ${k}`);
      }
    }

    const todo = [];
    for (const key of enKeys) {
      if (isBrandOrProperNameKey(key)) continue;
      const enVal = String(en[key] ?? '');
      const locVal = arb[key] != null ? String(arb[key]) : '';
      const needs =
        !locVal ||
        looksEnglishMirror(enVal, locVal) ||
        isBrokenPlaceholder(enVal, locVal) ||
        looksSuspiciousCalque(key, enVal, locVal);
      if (!needs) continue;
      const doneKey = `arb:${loc}:${key}`;
      if (progress.done?.[doneKey] && locVal && !looksEnglishMirror(enVal, locVal)) {
        continue;
      }
      todo.push({ key, text: enVal });
    }

    console.log(`${loc}: arb_todo=${todo.length}`);
    if (todo.length === 0) {
      saveJson(arbPath(loc), arb); // persist hard-fixes
      continue;
    }
    if (dryRun) {
      console.log(`  sample: ${todo.slice(0, 10).map((t) => t.key).join(', ')}`);
      continue;
    }

    let fixed = 0;
    for (const batch of chunk(todo, 35)) {
      const translated = await translateSafe(apiKey, batch, loc, 'arb');
      for (const { key, text } of batch) {
        const raw = translated[key];
        if (typeof raw !== 'string' || !raw.trim()) continue;
        arb[key] = restorePlaceholders(text, raw.trim());
        progress.done = progress.done || {};
        progress.done[`arb:${loc}:${key}`] = true;
        fixed += 1;
      }
      saveJson(progressPath, progress);
    }
    saveJson(arbPath(loc), arb);
    total += fixed;
    console.log(`${loc}: arb_translated=${fixed}`);
  }
  return total;
}

async function passCatalog(apiKey, progress) {
  const phrases = collectCatalogPhrases();
  console.log(`catalog phrases=${phrases.length}`);
  let total = 0;

  for (const locale of locales) {
    const map = loadExistingCatalogMap(locale);
    const todo = phrases.filter((p) => {
      const existing = map.get(p);
      if (!existing) return true;
      if (existing === p && /[A-Za-z]{4}/.test(p)) return true; // English mirror
      if (hasMojibake(existing)) return true;
      return false;
    });
    console.log(`${locale}: catalog_todo=${todo.length} (have=${map.size})`);
    if (todo.length === 0) continue;
    if (dryRun) {
      console.log(`  sample: ${todo.slice(0, 5).join(' | ')}`);
      continue;
    }

    let done = 0;
    for (const batch of chunk(todo, 8)) {
      const translated = await translateSafe(apiKey, batch, locale, 'catalog');
      batch.forEach((src, i) => {
        const raw = translated[`k${i}`];
        const tr =
          typeof raw === 'string' && raw.trim() ? raw.trim() : src;
        map.set(src, tr);
        progress.done = progress.done || {};
        progress.done[`cat:${locale}:${src.slice(0, 80)}`] = true;
      });
      done += batch.length;
      total += batch.length;
      console.log(`${locale}: catalog ${done}/${todo.length}`);
      saveJson(progressPath, progress);
      writeCatalogMap(locale, map);
    }
    const n = writeCatalogMap(locale, map);
    console.log(`${locale}: wrote catalog map (${n})`);
  }
  return total;
}

async function main() {
  console.log('Luxora Discipline-style l10n pass');
  console.log(`locales=${locales.join(',')}`);

  const arbReport = auditArbs();
  console.log('\n=== ARB audit ===');
  for (const [loc, r] of Object.entries(arbReport)) {
    console.log(
      `${loc}: mirrors=${r.mirrors} broken=${r.broken} suspicious=${r.suspicious} missing=${r.missing}`,
    );
    if (r.sampleSuspicious.length) {
      console.log(`  suspicious: ${r.sampleSuspicious.join(', ')}`);
    }
  }

  const phrases = collectCatalogPhrases();
  console.log(`\n=== Catalog audit ===\nphrases=${phrases.length}`);
  for (const locale of locales) {
    const map = loadExistingCatalogMap(locale);
    const missing = phrases.filter((p) => !map.has(p) || map.get(p) === p).length;
    console.log(`${locale}: catalog_gaps≈${missing} (map=${map.size})`);
  }

  if (auditOnly) {
    saveJson(path.join(root, 'tool/l10n_discipline_audit.json'), {
      at: new Date().toISOString(),
      arb: arbReport,
      catalogPhrases: phrases.length,
    });
    console.log('\naudit written to tool/l10n_discipline_audit.json');
    return;
  }

  const apiKey = resolveApiKey();
  if (!apiKey) {
    console.error('OPENAI_API_KEY missing');
    process.exit(1);
  }

  const progress = fs.existsSync(progressPath)
    ? loadJson(progressPath)
    : { done: {} };

  let arbFixed = 0;
  let catFixed = 0;
  if (!catalogOnly) {
    console.log('\n=== ARB translate ===');
    arbFixed = await passArbs(apiKey, progress);
  }
  if (!arbOnly) {
    console.log('\n=== Catalog translate ===');
    catFixed = await passCatalog(apiKey, progress);
  }

  console.log(
    dryRun
      ? '\ndry-run done'
      : `\ndone arb=${arbFixed} catalog_batches≈${catFixed}\nNext: flutter gen-l10n && dart run tool/l10n_verify_ci.dart`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
