/**
 * Renders static coverage-state demo PNGs via SVG→HTML print path is heavy;
 * instead write a self-contained HTML report the founder can open, plus SVG
 * phone frames for zero / limited / substantial.
 *
 *   node tool/render_savings_coverage_shots.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const root = path.resolve('.');
const outDir = path.join(
  root,
  'docs',
  'engineering-memory',
  'work',
  'savings-coverage-shots-2026-12-15',
);
fs.mkdirSync(outDir, { recursive: true });

execSync('node tool/audit_savings_cf_inventory.mjs', { cwd: root, stdio: 'inherit' });
const inventory = JSON.parse(
  fs.readFileSync(
    path.join(root, 'docs/engineering-memory/work/savings-cf-inventory-2026-12-15.json'),
    'utf8',
  ),
).destinations;

const labels = {
  orlando: 'Orlando',
  miami: 'Miami',
  'florida-keys': 'Florida Keys',
  'tampa-bay': 'Tampa Bay',
  'st-augustine': 'St. Augustine',
  naples: 'Naples',
  'destin-30a': 'Destin & 30A',
  vegas: 'Las Vegas',
  nyc: 'New York City',
};

function pick(coverage) {
  return Object.entries(inventory).find(([, v]) => v.coverage === coverage)?.[0];
}

const zeroId = pick('zero') || 'orlando';
const limitedId = pick('limited') || 'miami';
// No destination currently has substantial CF inventory — demo the target UI
// state with a synthetic “after inventory grows” frame labeled as projected.
const substantialId = 'projected-substantial';

function phoneSvg({ title, city, body, chips, cards, badge }) {
  const chipXml = (chips || [])
    .map(
      (c, i) =>
        `<rect x="${24 + i * 72}" y="168" width="64" height="22" rx="11" fill="${i === 0 ? '#C9A227' : '#292524'}"/><text x="${56 + i * 72}" y="183" text-anchor="middle" font-size="9" fill="${i === 0 ? '#0C0A09' : '#D6D3D1'}" font-family="Segoe UI,Arial">${c}</text>`,
    )
    .join('');
  const cardXml = (cards || [])
    .map((card, i) => {
      const y = 210 + i * 86;
      return `<rect x="20" y="${y}" width="250" height="76" rx="12" fill="#1C1917" stroke="#44403C"/>
      <text x="34" y="${y + 24}" font-size="12" fill="#FAFAF9" font-family="Segoe UI,Arial" font-weight="700">${card.title}</text>
      <text x="34" y="${y + 44}" font-size="10" fill="#A8A29E" font-family="Segoe UI,Arial">${card.sub}</text>
      <text x="34" y="${y + 62}" font-size="10" fill="#C9A227" font-family="Segoe UI,Arial">${card.tag}</text>`;
    })
    .join('');
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="320" height="640" viewBox="0 0 320 640">
  <rect width="320" height="640" rx="36" fill="#0C0A09"/>
  <rect x="12" y="12" width="296" height="616" rx="28" fill="#0C0A09" stroke="#292524"/>
  <text x="160" y="48" text-anchor="middle" font-size="14" fill="#FAFAF9" font-family="Segoe UI,Arial" font-weight="700">Savings</text>
  <text x="70" y="78" text-anchor="middle" font-size="12" fill="#C9A227" font-family="Segoe UI,Arial">Browse</text>
  <text x="200" y="78" text-anchor="middle" font-size="12" fill="#78716C" font-family="Segoe UI,Arial">My Savings</text>
  <rect x="40" y="86" width="60" height="2" fill="#C9A227"/>
  <text x="24" y="118" font-size="11" fill="#C9A227" font-family="Segoe UI,Arial" letter-spacing="2">${badge}</text>
  <text x="24" y="142" font-size="22" fill="#FAFAF9" font-family="Georgia,serif">${city}</text>
  <foreignObject x="24" y="150" width="272" height="70">
    <div xmlns="http://www.w3.org/1999/xhtml" style="color:#D6D3D1;font:12px Segoe UI,Arial;line-height:1.4">${body}</div>
  </foreignObject>
  ${chipXml}
  ${cardXml || `<text x="24" y="260" font-size="16" fill="#FAFAF9" font-family="Segoe UI,Arial" font-weight="700">Still hunting for savings</text>`}
  <text x="160" y="620" text-anchor="middle" font-size="10" fill="#57534E" font-family="Segoe UI,Arial">${title}</text>
</svg>`;
}

const frames = [
  {
    file: 'zero-orlando.svg',
    ...(() => {
      const row = inventory[zeroId];
      return {
        title: `Coverage: zero · ${labels[zeroId]} · CF=${row.customerFacing}`,
        city: labels[zeroId],
        badge: '',
        body: 'Luxora is still verifying real discounts for this destination. Your saved offers stay in My Savings.',
        chips: [],
        cards: [],
      };
    })(),
  },
  {
    file: 'limited-miami.svg',
    ...(() => {
      const row = inventory[limitedId];
      return {
        title: `Coverage: limited · ${labels[limitedId]} · CF=${row.customerFacing}`,
        city: labels[limitedId],
        badge: '',
        body: 'A few verified offers are available here. Empty categories stay hidden.',
        chips: ['All', 'Attractions', 'Free'].slice(0, Math.min(3, 1 + Object.keys(row.byCategory).length)),
        cards: (row.sampleTitles || []).slice(0, 2).map((t) => ({
          title: String(t).slice(0, 34),
          sub: 'Verified · customer-facing',
          tag: /free/i.test(t) ? 'Free / complimentary' : 'Verified offer',
        })),
      };
    })(),
  },
  {
    file: 'substantial-projected.svg',
    title: 'Coverage: substantial · projected when inventory ≥5 CF',
    city: 'Orlando',
    badge: 'SAVINGS CENTER',
    body: 'Verified promotions for this destination — confirm final price on the seller site before purchase.',
    chips: ['All', 'Attractions', 'Dining', 'Free', 'Family'],
    cards: [
      { title: 'Verified park package', sub: 'Official partner', tag: 'Save $48' },
      { title: 'Free museum hours', sub: 'City program', tag: 'Free / complimentary' },
      { title: 'Dining prix-fixe', sub: 'Merchant verified', tag: 'Save $22' },
    ],
  },
];

for (const f of frames) {
  const svg = phoneSvg(f);
  fs.writeFileSync(path.join(outDir, f.file), svg);
}

const rows = Object.entries(inventory)
  .map(
    ([id, v]) =>
      `<tr><td>${labels[id] || id}</td><td>${v.raw}</td><td><b>${v.customerFacing}</b></td><td>${v.freeOrAmenity}</td><td>${v.coverage}</td><td>${(v.sampleTitles || []).join('; ')}</td></tr>`,
  )
  .join('\n');

const html = `<!doctype html>
<html><head><meta charset="utf-8"/><title>Luxora Savings CF Audit</title>
<style>
body{font-family:Segoe UI,Arial,sans-serif;background:#111;color:#eee;margin:24px}
table{border-collapse:collapse;width:100%;margin:16px 0}
th,td{border:1px solid #333;padding:8px;text-align:left;font-size:13px}
th{background:#222}
.frames{display:flex;gap:16px;flex-wrap:wrap}
img,object{background:#000;border-radius:12px}
.note{color:#aaa;max-width:720px;line-height:1.45}
</style></head><body>
<h1>Savings Center — customer-facing inventory (bundled)</h1>
<p class="note">CF gate rejects estimated / historical / unverified priced lists. Autonomous research continues; presentation expands when verified inventory arrives.</p>
<table>
<thead><tr><th>Destination</th><th>Raw</th><th>Customer-facing</th><th>Free/amenity</th><th>Coverage</th><th>Sample CF titles</th></tr></thead>
<tbody>${rows}</tbody>
</table>
<h2>Coverage-state presentation demos</h2>
<div class="frames">
  <object data="zero-orlando.svg" type="image/svg+xml" width="320" height="640"></object>
  <object data="limited-miami.svg" type="image/svg+xml" width="320" height="640"></object>
  <object data="substantial-projected.svg" type="image/svg+xml" width="320" height="640"></object>
</div>
</body></html>`;

fs.writeFileSync(path.join(outDir, 'index.html'), html);
console.log(`wrote ${outDir}`);
