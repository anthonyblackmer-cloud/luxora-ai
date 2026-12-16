/**
 * Customer-facing savings inventory audit for the nine launch destinations.
 * Mirrors lib/services/customer_facing_offer.dart rules (bundled assets).
 *
 *   node tool/audit_savings_cf_inventory.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('.');
const cities = [
  'orlando',
  'miami',
  'florida-keys',
  'tampa-bay',
  'st-augustine',
  'naples',
  'destin-30a',
  'vegas',
  'nyc',
];

const valueKinds = new Set([
  'verified_percent_discount',
  'verified_monetary_discount',
  'eligibility_restricted_offer',
  'permanent_free_amenity',
  'free_experience',
  'verified_package',
  'official_promo_package',
]);

function isTypedValue(d) {
  const kind = d.offerKind || '';
  if (valueKinds.has(kind)) return true;
  if (d.isPermanentAmenity) return true;
  if (
    kind.includes('verified_') ||
    kind.includes('eligibility_restricted') ||
    kind.includes('free_experience') ||
    kind.includes('permanent_free')
  ) {
    return true;
  }
  return false;
}

function isExpired(d) {
  if (d.expiresAt && Date.parse(d.expiresAt) < Date.now()) return true;
  if (d.expiresInDays != null && Number(d.expiresInDays) < 0) return true;
  return false;
}

function isCF(d) {
  const blob = `${d.merchant || ''} ${d.sourceName || ''} ${d.id || ''} ${d.offerDescription || ''}`;
  if (/luxora internal mr test|internal_e2e|luxora-mr-internal-test/i.test(blob)) {
    return false;
  }
  if (isExpired(d)) return false;
  const conf = String(d.confidence || '').toLowerCase();
  if (['estimated', 'historical', 'limited'].includes(conf)) return false;
  const st = String(d.verificationStatus || '').trim();
  if (
    st &&
    [
      'estimated_not_live_verified',
      'awaiting_verification',
      'official_verified_discount_unverified',
      'source_blocked_or_unavailable',
      'expired',
      'rejected',
    ].includes(st)
  ) {
    return false;
  }
  if (d.customerFacing === false && !isTypedValue(d)) return false;
  if (conf !== 'verified' && conf !== 'high' && st !== 'verified_active') {
    return false;
  }
  if (isTypedValue(d)) return true;
  if (
    conf === 'verified' &&
    Number(d.officialPriceUsd) > 0 &&
    Number(d.discountPriceUsd) > 0 &&
    Number(d.discountPriceUsd) < Number(d.officialPriceUsd)
  ) {
    return true;
  }
  if (
    conf === 'verified' &&
    ((Number(d.discountPercent) || 0) > 0 ||
      d.isPermanentAmenity ||
      String(d.benefitSummary || '').trim())
  ) {
    return true;
  }
  return false;
}

function isFree(d) {
  const cat = String(d.category || d.savingsCategory || '');
  return (
    cat.includes('free') ||
    d.isPermanentAmenity === true ||
    /free/i.test(d.title || '') ||
    String(d.offerKind || '').includes('free')
  );
}

function coverageTier(cf) {
  if (cf <= 0) return 'zero';
  if (cf <= 4) return 'limited';
  return 'substantial';
}

const report = {};
for (const c of cities) {
  const p = path.join(root, 'assets', 'deals', `deals_${c}.json`);
  const j = JSON.parse(fs.readFileSync(p, 'utf8'));
  const deals = Array.isArray(j) ? j : j.deals || [];
  const cf = deals.filter(isCF);
  const by = {};
  for (const d of cf) {
    const k = d.category || d.savingsCategory || 'unknown';
    by[k] = (by[k] || 0) + 1;
  }
  report[c] = {
    raw: deals.length,
    customerFacing: cf.length,
    freeOrAmenity: cf.filter(isFree).length,
    coverage: coverageTier(cf.length),
    byCategory: by,
    sampleTitles: cf.slice(0, 6).map((d) => d.title),
  };
}

const outPath = path.join(root, 'docs', 'engineering-memory', 'work', 'savings-cf-inventory-2026-12-15.json');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, `${JSON.stringify({ at: new Date().toISOString(), destinations: report }, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
console.log(`wrote ${outPath}`);
