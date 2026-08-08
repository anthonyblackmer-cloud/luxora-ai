/**
 * Discipline-style Luxora l10n hygiene pass (surgical — preserves ARB key order):
 * - fix broken ICU placeholders by retranslating those keys only
 * - apply known hard-fixes
 * - sync tool/l10n_translations/*.json from ARBs
 *
 * Run: node tool/luxora_l10n_full_pass.mjs
 * Then: flutter gen-l10n && dart run tool/l10n_verify_ci.dart
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('.');
const l10nDir = path.join(root, 'lib/l10n');
const jsonDir = path.join(root, 'tool/l10n_translations');

const locales = [
  'es',
  'fr',
  'de',
  'zh',
  'ko',
  'ja',
  'ru',
  'it',
  'hi',
  'pt',
  'tr',
];

const localeToLang = {
  es: 'es',
  fr: 'fr',
  de: 'de',
  zh: 'zh-CN',
  ko: 'ko',
  ja: 'ja',
  ru: 'ru',
  it: 'it',
  hi: 'hi',
  pt: 'pt',
  tr: 'tr',
};

const hardFixes = {
  de: {
    mapParkingAtStop: 'Parken: {level}',
    detailParkingOutlook: 'Parken: {level}',
    miamiBeachParking: 'Parken: {level}',
  },
  hi: {
    keysMoodRouteStart: 'शुरू {time}',
    tripStoryBeatMoods: 'आप {moods} के लिए आए हैं।',
  },
};

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function loadArb(loc) {
  return JSON.parse(
    fs.readFileSync(path.join(l10nDir, `app_${loc}.arb`), 'utf8'),
  );
}

function saveArbPreservingOrder(loc, arb) {
  fs.writeFileSync(
    path.join(l10nDir, `app_${loc}.arb`),
    `${JSON.stringify(arb, null, 2)}\n`,
    'utf8',
  );
}

function placeholderNames(text) {
  return [...String(text).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
}

function placeholders(text) {
  return [...String(text).matchAll(/\{([^{}]+)\}/g)].map((m) => m[0]);
}

function restorePlaceholders(source, translated) {
  const src = placeholders(source);
  const tr = placeholders(translated);
  if (src.length === 0 || src.length !== tr.length) return source;
  let out = translated;
  for (let i = 0; i < src.length; i += 1) {
    out = out.replace(tr[i], src[i]);
  }
  return out;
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

/** True UTF-8-as-Windows-1252 garbage — not legitimate Ã/Ñ/Ç in real language. */
function hasMojibake(s) {
  return /â€™|â€œ|â€|â€“|â€”|â€¦|â€\x9d|Ã¢â‚¬|ðŸ|Â©|Â®|Â£/.test(s);
}

async function translateText(text, target) {
  const url = new URL('https://translate.googleapis.com/translate_a/single');
  url.searchParams.set('client', 'gtx');
  url.searchParams.set('sl', 'en');
  url.searchParams.set('tl', target);
  url.searchParams.set('dt', 't');
  url.searchParams.set('q', text);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return data[0].map((part) => part[0]).join('');
}

async function main() {
  const en = loadArb('en');
  const enKeys = Object.keys(en).filter((k) => !k.startsWith('@'));

  for (const loc of locales) {
    const arb = loadArb(loc);
    let fixed = 0;

    if (hardFixes[loc]) {
      for (const [k, v] of Object.entries(hardFixes[loc])) {
        if (arb[k] !== v) {
          arb[k] = v;
          fixed += 1;
        }
      }
    }

    for (const key of enKeys) {
      const enVal = String(en[key]);
      const val = arb[key] != null ? String(arb[key]) : '';
      if (!isBrokenPlaceholder(enVal, val) && !hasMojibake(val)) continue;
      try {
        const t = await translateText(enVal, localeToLang[loc]);
        arb[key] = restorePlaceholders(enVal, t);
        fixed += 1;
        await sleep(100);
      } catch (e) {
        console.warn(`${loc} ${key}: ${e.message}`);
        arb[key] = enVal;
        fixed += 1;
      }
    }

    if (fixed > 0) saveArbPreservingOrder(loc, arb);

    const jsonOut = {};
    for (const key of enKeys) jsonOut[key] = String(arb[key] ?? en[key]);
    fs.writeFileSync(
      path.join(jsonDir, `${loc}.json`),
      `${JSON.stringify(jsonOut, null, 2)}\n`,
      'utf8',
    );
    console.log(`${loc}: fixed=${fixed}`);
  }

  console.log('done — run: flutter gen-l10n && dart run tool/l10n_verify_ci.dart');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
