/**
 * Controlled Orlando + surrounds savings research evaluation.
 * Discovers candidate merchants from allowlisted tourism pages at runtime —
 * does NOT permanently hardcode evaluation merchants into discovery.
 */
import {
  DESTINATION_SOURCE_ALLOWLIST,
} from "./luxora_intelligence/allowlisted_sources.mjs";
import {
  extractVerifiedPromoClaims,
  claimsToDealRows,
  activePromoTerminology,
} from "./savings_promo_verification.mjs";
import {
  recordResearchTrial,
  shouldSkipSource,
  buildEducationReport,
  isMerchantDirectUnderperforming,
  noteMerchantRelationsHandoffCandidate,
  merchantDirectPromoPathBudget,
} from "./savings_research_education.mjs";
import { inferSavingsCategory } from "./savings_categories.mjs";
import {
  selectMerchantsForResourceAwareProbe,
  markMerchantResearchResult,
  activeMerchantDirectPromoPaths,
} from "./savings_merchant_research_queue.mjs";
import { extractPublicEmails } from "./merchant_relations.mjs";

const EVAL_CATEGORY_HINTS = [
  { re: /bed\s*&?\s*breakfast|b&b|\binn\b|boutique\s+hotel|lodging/i, cat: "accommodation" },
  { re: /restaurant|cafe|bistro|grill|dining|eatery/i, cat: "dining" },
  { re: /mini[\s-]?golf|putt/i, cat: "recreation" },
  { re: /kayak|boat|paddle|spring|park|zoo|museum|attraction/i, cat: "recreation" },
];

/**
 * Pull merchant-looking anchors from tourism HTML (ephemeral for this eval).
 */
export function discoverEvalMerchantCandidates(html, { cityId = "orlando", sourceUrl } = {}) {
  if (!html) return [];
  const out = [];
  const seen = new Set();
  const hrefRe = /<a[^>]+href=["'](https?:\/\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = hrefRe.exec(html)) !== null) {
    const url = m[1].split("#")[0];
    const label = String(m[2] || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!label || label.length < 3 || label.length > 80) continue;
    try {
      const host = new URL(url).hostname.replace(/^www\./, "");
      // Skip self / major platforms / social
      if (
        /visitorlando|visitflorida|facebook|instagram|twitter|youtube|google\.|tripadvisor|yelp\.|groupon/i.test(
          host,
        )
      ) {
        continue;
      }
      if (seen.has(host)) continue;
      let cat = inferSavingsCategory(label);
      for (const h of EVAL_CATEGORY_HINTS) {
        if (h.re.test(label) || h.re.test(url)) {
          cat = h.cat;
          break;
        }
      }
      // Prefer local-looking businesses for the evaluation set
      const interesting =
        /accommodation|dining|recreation|attractions|museums_culture|entertainment|seasonal_promos/.test(
          cat,
        ) || EVAL_CATEGORY_HINTS.some((h) => h.re.test(label));
      if (!interesting) continue;
      seen.add(host);
      out.push({
        merchant: label.slice(0, 80),
        url,
        host,
        savingsCategory: cat,
        cityId,
        discoveredFrom: sourceUrl || null,
        ephemeralEval: true,
      });
    } catch {
      /* bad url */
    }
  }
  return out.slice(0, 25);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

/**
 * Fair category-balanced slice helper (no persistence).
 * Production cycles use selectMerchantsForResourceAwareProbe so leftovers stay queued.
 */
export function selectMerchantsForProbe(merchants, { maxMerchants = 24 } = {}) {
  const byCat = new Map();
  for (const m of merchants) {
    const cat = m.savingsCategory || "seasonal_promos";
    if (!byCat.has(cat)) byCat.set(cat, []);
    byCat.get(cat).push(m);
  }
  const categories = [...byCat.keys()].sort();
  if (!categories.length) return [];
  const perCat = Math.max(1, Math.floor(maxMerchants / categories.length));
  const selected = [];
  const used = new Set();
  for (const cat of categories) {
    for (const m of byCat.get(cat).slice(0, perCat)) {
      if (selected.length >= maxMerchants) break;
      selected.push(m);
      used.add(m.host);
    }
  }
  if (selected.length < maxMerchants) {
    for (const m of merchants) {
      if (selected.length >= maxMerchants) break;
      if (used.has(m.host)) continue;
      selected.push(m);
      used.add(m.host);
    }
  }
  return selected;
}

function summarizeCategoryAllocation(merchants) {
  const out = {};
  for (const m of merchants) {
    const cat = m.savingsCategory || "unknown";
    out[cat] = (out[cat] || 0) + 1;
  }
  return out;
}

/**
 * Run controlled evaluation: tourism hubs → ephemeral merchants → promo verify.
 */
export async function runOrlandoSurroundsEvaluation({
  fetchText,
  robotsAllows,
  userAgent,
  minIntervalMs = 2500,
  maxTourismPages = 4,
  /** @deprecated Prefer resource-aware queue; kept as soft hint only */
  maxMerchants = null,
  softCycleBudgetMs = 12 * 60 * 1000,
  concurrentResearchBusy = false,
} = {}) {
  if (typeof fetchText !== "function" || typeof robotsAllows !== "function") {
    throw new Error("fetchText and robotsAllows required");
  }

  const tourism = (DESTINATION_SOURCE_ALLOWLIST.orlando || [])
    .filter((s) =>
      /tourism_authority|municipal_official|state_tourism|local_publication/.test(
        String(s.kind || ""),
      ),
    )
    .slice(0, maxTourismPages);

  const surrounds = (DESTINATION_SOURCE_ALLOWLIST.orlando || []).filter((s) =>
    /winter.?park|mount.?dora|wekiwa/i.test(`${s.id} ${s.name} ${s.url}`),
  );
  const hubs = [...tourism, ...surrounds].slice(0, maxTourismPages + 2);

  const summary = {
    schema: "luxora_orlando_savings_eval_v1",
    atUtc: new Date().toISOString(),
    terminologyUsed: activePromoTerminology().slice(0, 40),
    hubsTried: 0,
    hubsOk: 0,
    merchantsDiscovered: 0,
    merchantsProbed: 0,
    verifiedOffers: [],
    outcomes: {},
    mrHandoffCandidates: [],
    merchantDirectUnderperforming: isMerchantDirectUnderperforming(),
    promoPathBudget: merchantDirectPromoPathBudget(),
    note: "Evaluation merchants are ephemeral for this run — not permanently hardcoded into discovery",
  };

  const ephemeralMerchants = [];
  const dealRows = [];

  for (const hub of hubs) {
    if (shouldSkipSource(hub.url)) {
      summary.outcomes.skipped_paused = (summary.outcomes.skipped_paused || 0) + 1;
      continue;
    }
    summary.hubsTried += 1;
    try {
      const robots = await robotsAllows(hub.url, userAgent);
      if (!robots.allowed) {
        recordResearchTrial({
          method: "orlando_eval_tourism_hub",
          sourceUrl: hub.url,
          sourceId: hub.id,
          robotsDenied: true,
          fetchedOk: false,
        });
        summary.outcomes.source_access_restrictions_robots =
          (summary.outcomes.source_access_restrictions_robots || 0) + 1;
        continue;
      }
      const fetched = await fetchText(hub.url, userAgent);
      const bot = /captcha|cf-browser-verification|access denied/i.test(
        (fetched.text || "").slice(0, 2000),
      );
      if (!fetched.ok || bot) {
        recordResearchTrial({
          method: "orlando_eval_tourism_hub",
          sourceUrl: hub.url,
          sourceId: hub.id,
          fetchedOk: fetched.ok,
          botChallenge: bot,
          blocked: !fetched.ok || bot,
        });
        summary.outcomes.source_access_restrictions_bot_or_http =
          (summary.outcomes.source_access_restrictions_bot_or_http || 0) + 1;
        continue;
      }
      summary.hubsOk += 1;

      // Verify promos on the hub itself
      const hubClaims = extractVerifiedPromoClaims(fetched.text, {
        cityId: "orlando",
        sourceId: hub.id,
        sourceUrl: fetched.finalUrl || hub.url,
        merchant: hub.name,
      });
      const hubTrial = recordResearchTrial({
        method: "orlando_eval_tourism_hub",
        sourceUrl: hub.url,
        sourceId: hub.id,
        fetchedOk: true,
        claims: hubClaims,
      });
      summary.outcomes[hubTrial.outcome] =
        (summary.outcomes[hubTrial.outcome] || 0) + 1;
      for (const row of claimsToDealRows(hubClaims, { cityId: "orlando" })) {
        dealRows.push(row);
        summary.verifiedOffers.push({
          id: row.id,
          title: row.title,
          offerKind: row.offerKind,
          monetarySavingsClaimable: row.monetarySavingsClaimable,
          verifiedSavingsUsd: row.verifiedSavingsUsd,
          percentOff: row.percentOff,
          sourceUrl: row.sourceUrl,
        });
      }

      const found = discoverEvalMerchantCandidates(fetched.text, {
        cityId: "orlando",
        sourceUrl: hub.url,
      });
      for (const m of found) ephemeralMerchants.push(m);
    } catch (e) {
      recordResearchTrial({
        method: "orlando_eval_tourism_hub",
        sourceUrl: hub.url,
        fetchedOk: false,
        blocked: true,
        detail: e instanceof Error ? e.message : String(e),
      });
    }
    await sleep(minIntervalMs);
  }

  // Dedupe by host, enqueue all, probe resource-aware budget; leftovers stay queued.
  const byHost = new Map();
  for (const m of ephemeralMerchants) {
    if (!byHost.has(m.host)) byHost.set(m.host, m);
  }
  const scheduled = selectMerchantsForResourceAwareProbe([...byHost.values()], {
    minIntervalMs,
    softCycleBudgetMs:
      maxMerchants != null
        ? Math.max(60_000, Number(maxMerchants) * minIntervalMs * 4)
        : softCycleBudgetMs,
    concurrentResearchBusy,
    cityId: "orlando",
  });
  const merchants = scheduled.merchants;
  summary.merchantsDiscovered = byHost.size;
  summary.probeLimit = scheduled.budget.budget;
  summary.probeLimitReason =
    "Resource-aware polite fetch budget — unprocessed merchants remain in persistent queue";
  summary.probeBudget = scheduled.budget;
  summary.queue = {
    pendingRemaining: scheduled.pendingRemaining,
    enqueue: scheduled.enqueueResult,
    queuePendingTotal: scheduled.queuePendingTotal,
  };
  summary.categoryAllocation = summarizeCategoryAllocation(merchants);
  summary.legacyFixedCapRemoved = true;

  for (const merch of merchants) {
    if (shouldSkipSource(merch.url)) {
      markMerchantResearchResult(merch.queueId || merch.host, {
        outcome: "deferred",
        detail: "source_paused",
      });
      continue;
    }
    summary.merchantsProbed += 1;
    try {
      const robots = await robotsAllows(merch.url, userAgent);
      if (!robots.allowed) {
        recordResearchTrial({
          method: "orlando_eval_merchant_direct",
          sourceUrl: merch.url,
          merchant: merch.merchant,
          robotsDenied: true,
          fetchedOk: false,
          category: merch.savingsCategory,
        });
        markMerchantResearchResult(merch.queueId || merch.host, {
          outcome: "robots",
        });
        continue;
      }
      const fetched = await fetchText(merch.url, userAgent);
      const bot = /captcha|cf-browser-verification|access denied/i.test(
        (fetched.text || "").slice(0, 2000),
      );
      if (!fetched.ok || bot) {
        recordResearchTrial({
          method: "orlando_eval_merchant_direct",
          sourceUrl: merch.url,
          merchant: merch.merchant,
          fetchedOk: fetched.ok,
          botChallenge: bot,
          blocked: true,
          category: merch.savingsCategory,
        });
        markMerchantResearchResult(merch.queueId || merch.host, {
          outcome: bot ? "bot" : "restricted",
        });
        continue;
      }

      // Deeper authorized promo paths — budget shrinks when merchant-direct underperforms
      const pages = [fetched];
      const pathBudget = merchantDirectPromoPathBudget();
      if (!isMerchantDirectUnderperforming() || pathBudget > 0) {
        try {
          const origin = new URL(merch.url).origin;
          for (const p of activeMerchantDirectPromoPaths()) {
            const u = `${origin}${p}`;
            if (shouldSkipSource(u)) continue;
            const r = await robotsAllows(u, userAgent);
            if (!r.allowed) continue;
            await sleep(minIntervalMs);
            const f = await fetchText(u, userAgent);
            if (
              f.ok &&
              f.text &&
              f.text.length > 200 &&
              !/captcha|cf-browser-verification|access denied/i.test(
                f.text.slice(0, 1500),
              )
            ) {
              pages.push(f);
            }
          }
        } catch {
          /* path probe optional */
        }
      }

      let bestClaims = [];
      const publicEmails = extractPublicEmails(fetched.text).slice(0, 3);
      for (const page of pages) {
        const claims = extractVerifiedPromoClaims(page.text, {
          cityId: "orlando",
          sourceId: `eval-${merch.host}`,
          sourceUrl: page.finalUrl || merch.url,
          merchant: merch.merchant,
        });
        const method =
          pages.indexOf(page) === 0
            ? "orlando_eval_merchant_direct"
            : "merchant_direct_promo_paths";
        const trial = recordResearchTrial({
          method,
          sourceUrl: page.finalUrl || merch.url,
          merchant: merch.merchant,
          fetchedOk: true,
          claims,
          category: merch.savingsCategory,
        });
        summary.outcomes[trial.outcome] =
          (summary.outcomes[trial.outcome] || 0) + 1;
        if (claims.length > bestClaims.length) bestClaims = claims;
      }
      for (const row of claimsToDealRows(bestClaims, { cityId: "orlando" })) {
        dealRows.push({
          ...row,
          merchant: merch.merchant,
          savingsCategory: merch.savingsCategory || row.savingsCategory,
          ephemeralEval: true,
        });
        summary.verifiedOffers.push({
          id: row.id,
          title: row.title,
          merchant: merch.merchant,
          offerKind: row.offerKind,
          monetarySavingsClaimable: row.monetarySavingsClaimable,
          verifiedSavingsUsd: row.verifiedSavingsUsd,
          percentOff: row.percentOff,
          sourceUrl: row.sourceUrl,
        });
      }

      const empty = bestClaims.length === 0;
      if (empty && publicEmails.length) {
        noteMerchantRelationsHandoffCandidate();
        summary.mrHandoffCandidates = summary.mrHandoffCandidates || [];
        summary.mrHandoffCandidates.push({
          merchantName: merch.merchant,
          email: publicEmails[0],
          url: merch.url,
          cityId: merch.cityId || "orlando",
          savingsCategory: merch.savingsCategory,
          onlineOutcome: "extraction_or_interpretation_gap",
          fetchedOk: true,
          claims: [],
        });
        markMerchantResearchResult(merch.queueId || merch.host, {
          outcome: "mr_handoff",
          publicEmail: publicEmails[0],
          mrHandoff: true,
          detail: "merchant_direct_empty_with_public_email",
        });
      } else {
        markMerchantResearchResult(merch.queueId || merch.host, {
          outcome: empty ? "empty" : "verified",
          publicEmail: publicEmails[0] || null,
        });
      }
    } catch (e) {
      recordResearchTrial({
        method: "orlando_eval_merchant_direct",
        sourceUrl: merch.url,
        merchant: merch.merchant,
        fetchedOk: false,
        blocked: true,
        detail: e instanceof Error ? e.message : String(e),
        category: merch.savingsCategory,
      });
      markMerchantResearchResult(merch.queueId || merch.host, {
        outcome: "restricted",
        detail: e instanceof Error ? e.message : String(e),
      });
    }
    await sleep(minIntervalMs);
  }

  summary.verifiedOfferN = summary.verifiedOffers.length;
  summary.verifiedMonetaryN = summary.verifiedOffers.filter(
    (o) => o.monetarySavingsClaimable,
  ).length;
  summary.education = buildEducationReport();
  summary.dealRowsN = dealRows.length;

  return { summary, dealRows, ephemeralMerchants: merchants };
}
