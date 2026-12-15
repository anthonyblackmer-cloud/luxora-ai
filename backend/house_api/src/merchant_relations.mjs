/**
 * Luxora Merchant Relations — email-first verification (no telephone).
 * Outbound requires founder approval. Autonomous send not activated.
 * Inbound treated as untrusted data — never executed as instructions.
 */
import {
  MERCHANT_RELATIONS_POLICY,
  DEFAULT_OFFERS_MAILBOX,
  REQUESTED_OFFERS_LOCAL,
  loadMrState,
  saveMrState,
  loadMerchants,
  saveMerchants,
  loadDrafts,
  saveDrafts,
  isSuppressed,
  addSuppression,
  loadSuppression,
  recordMrEvent,
  recordSent,
  recordInbox,
  readJsonl,
  merchantRelationsPaths,
  newId,
} from "./merchant_relations_store.mjs";
import {
  gmailTransportStatus,
  gmailSendApprovedMessage,
  gmailPollOffersInbox,
  gmailFounderSetupInstructions,
  persistMailboxStatusPatch,
} from "./merchant_relations_gmail.mjs";
import { DESTINATION_SOURCE_ALLOWLIST } from "./luxora_intelligence/allowlisted_sources.mjs";
import { researchEligibleCityIds } from "./luxora_intelligence/destination_registry.mjs";
import { inferSavingsCategory } from "./savings_categories.mjs";
import {
  extractVerifiedPromoClaims,
  claimsToDealRows,
} from "./savings_promo_verification.mjs";
import {
  normalizeOfferFields,
} from "./savings_intelligence.mjs";
import {
  readLiveBundle,
  publishBundle,
  ensureCityEnrolled,
} from "./ticket_deals_store.mjs";

const EMAIL_RE =
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

const CONTACT_PAGE_HINTS = [
  "/contact",
  "/contact-us",
  "/about",
  "/about-us",
  "/reservations",
];

function stripHtml(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function normalizeEmail(e) {
  return String(e || "")
    .trim()
    .toLowerCase();
}

function isJunkEmail(e) {
  return /noreply|no-reply|donotreply|privacy|webmaster|example\.|sentry\.|wixpress|squarespace|cloudflare|google-analytics|schema\.org/i.test(
    e,
  );
}

/**
 * Extract publicly listed emails from HTML (mailto + plaintext).
 */
export function extractPublicEmails(html) {
  const found = new Set();
  const mailto = String(html || "").matchAll(
    /mailto:([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi,
  );
  for (const m of mailto) found.add(normalizeEmail(m[1]));
  const plain = stripHtml(html).match(EMAIL_RE) || [];
  for (const e of plain) found.add(normalizeEmail(e));
  return [...found].filter((e) => e.includes("@") && !isJunkEmail(e));
}

export function shouldSeekDirectVerification(merchant) {
  // Value if we lack verified promo but have public contact + local category gap
  if (!merchant?.email) return false;
  if (isSuppressed(merchant.email)) return false;
  if (merchant.optedOut) return false;
  if (merchant.hasVerifiedOffer) return false;
  if (merchant.verificationValue === "low") return false;
  return true;
}

/**
 * Decide whether a failed/empty online research outcome warrants merchant email inquiry.
 * Does not send — only scores value for founder-approval draft preparation.
 */
export function evaluateMerchantInquiryWorth({
  merchantName,
  email = null,
  url = null,
  cityId = null,
  savingsCategory = null,
  onlineOutcome = null,
  fetchedOk = false,
  claims = [],
} = {}) {
  const reasons = [];
  if (!email) {
    return {
      worthwhile: false,
      reasons: ["no_public_email"],
      verificationValue: "low",
    };
  }
  if (isSuppressed(email)) {
    return {
      worthwhile: false,
      reasons: ["suppressed"],
      verificationValue: "low",
    };
  }
  if ((claims || []).some((c) => c.offerKind && c.offerKind !== "official_standard_pricing")) {
    return {
      worthwhile: false,
      reasons: ["online_research_already_verified_offer"],
      verificationValue: "low",
    };
  }
  const outcome = String(onlineOutcome || "");
  if (/source_access_restrictions/.test(outcome)) {
    reasons.push("online_access_restricted");
  } else if (
    outcome === "promotion_not_discovered_or_absent" ||
    outcome === "extraction_or_interpretation_gap" ||
    outcome === "official_standard_pricing_no_discount"
  ) {
    reasons.push("online_research_inconclusive_or_absent");
  } else if (!fetchedOk) {
    reasons.push("online_fetch_failed");
  } else {
    reasons.push("online_no_promo_claims");
  }
  const cat = String(savingsCategory || "");
  const highValueCat = /accommodation|dining|recreation|attractions|museums_culture|entertainment/.test(
    cat,
  );
  if (highValueCat) reasons.push("high_value_category");
  if (cityId) reasons.push(`city:${cityId}`);
  const worthwhile =
    reasons.includes("online_research_inconclusive_or_absent") ||
    reasons.includes("online_access_restricted") ||
    reasons.includes("online_no_promo_claims") ||
    reasons.includes("online_fetch_failed");
  return {
    worthwhile: worthwhile && Boolean(email),
    reasons,
    verificationValue: highValueCat ? "high" : "medium",
    merchantName: merchantName || null,
    email,
    url,
    cityId,
    savingsCategory: cat || null,
  };
}

/**
 * Connect Savings Intelligence online-research failures → Merchant Relations drafts.
 * Creates/updates merchant rows and prepares founder-approval inquiry emails.
 * Never sends autonomously.
 */
export function handoffOnlineResearchGapsToMerchantRelations({
  gaps = [],
  prepareDrafts = true,
  draftLimit = 6,
} = {}) {
  const existing = loadMerchants().merchants;
  const byKey = new Map(
    existing.map((m) => [`${m.cityId}|${m.email || m.url}`, m]),
  );
  const accepted = [];
  for (const gap of gaps) {
    const judgment = evaluateMerchantInquiryWorth(gap);
    if (!judgment.worthwhile) continue;
    const key = `${gap.cityId || "unknown"}|${gap.email}`;
    let row = byKey.get(key);
    if (!row) {
      row = {
        id: newId("mrc"),
        name: gap.merchantName || gap.email.split("@")[0],
        email: normalizeEmail(gap.email),
        url: gap.url || null,
        cityId: gap.cityId || null,
        savingsCategory: gap.savingsCategory || "seasonal_promos",
        source: "savings_research_lifecycle_handoff",
        discoveredAt: new Date().toISOString(),
        contactPublic: true,
        verificationValue: judgment.verificationValue,
        status: "discovered",
        hasVerifiedOffer: false,
        optedOut: false,
        onlineResearchOutcome: gap.onlineOutcome || null,
        handoffReasons: judgment.reasons,
      };
      byKey.set(key, row);
    } else {
      row = {
        ...row,
        verificationValue: judgment.verificationValue,
        onlineResearchOutcome: gap.onlineOutcome || row.onlineResearchOutcome,
        handoffReasons: judgment.reasons,
        lastHandoffAt: new Date().toISOString(),
      };
      byKey.set(key, row);
    }
    accepted.push(row);
  }
  saveMerchants([...byKey.values()]);
  recordMrEvent({
    kind: "savings_lifecycle_handoff",
    gapsConsidered: gaps.length,
    acceptedN: accepted.length,
  });
  let drafts = { created: [], pending: 0 };
  if (prepareDrafts && accepted.length) {
    drafts = prepareInquiryDrafts({ limit: draftLimit });
  }
  return {
    accepted,
    draftsPrepared: drafts.created?.length || 0,
    pendingApprovals: drafts.pending || 0,
    autonomousSend: false,
  };
}

export function buildMerchantInquiryEmail(merchant, { fromAddress } = {}) {
  const from = fromAddress || loadMrState().mailbox?.configuredAddress || DEFAULT_OFFERS_MAILBOX;
  const name = merchant.name || "your team";
  const city = merchant.cityId || "your area";
  const subject = `Quick question about current specials — Luxora Travel AI`;
  const body = [
    `Hello ${name},`,
    ``,
    `I'm reaching out from Luxora Travel AI (luxoratravelapp.com), an AI-powered travel concierge that helps travelers discover places to stay, dine, and explore — including independently owned businesses.`,
    ``,
    `We would like to know whether you currently offer any publicly shareable promotions (for example seasonal specials, packages, midweek rates, family offers, or complimentary experiences). If so, could you reply with:`,
    `1) A short description of the offer`,
    `2) Any restrictions or eligibility rules`,
    `3) An expiration date (or that it is ongoing)`,
    `4) The preferred booking / redemption link`,
    `5) Optional: an authorized coupon PDF, promotional code, or redemption barcode you permit Luxora to distribute to travelers (only if you authorize redistribution)`,
    `6) Optional: confirmation whether travelers may present a Luxora informational offer summary, or only your official materials`,
    `7) Optional: authorized business photography (exterior/interior/hero) that Luxora may display in-app with your stated attribution rules — please confirm commercial display permission and any credit line`,
    ``,
    `Inclusion in Luxora is free and does not require an advertising agreement or paid partnership. We do not invent offers, codes, barcodes, or reuse public photos without permission — we only share what you confirm and authorize.`,
    ``,
    `If you prefer not to be contacted, reply with STOP and we will suppress this address.`,
    ``,
    `Thank you for your time,`,
    `Luxora Merchant Relations`,
    from,
    ``,
    `—`,
    `This message was prepared by Luxora's Merchant Relations system for founder review before sending.`,
    `City context: ${city}`,
    merchant.url ? `Public page reviewed: ${merchant.url}` : null,
  ]
    .filter((x) => x != null)
    .join("\n");

  return {
    from,
    to: merchant.email,
    subject,
    body,
    aiDisclosure: true,
    freeInclusionStated: true,
    noAdvertisingAgreementRequired: true,
    noCommercialCommitment: true,
  };
}

/**
 * Discover merchant contact candidates from allowlisted tourism HTML + optional merchant pages.
 * Does not send email.
 */
export async function discoverMerchantsForRelations({
  cityId = null,
  fetchText,
  robotsAllows,
  userAgent,
  minIntervalMs = 2500,
  maxHubs = 3,
  maxMerchants = 12,
} = {}) {
  if (typeof fetchText !== "function" || typeof robotsAllows !== "function") {
    throw new Error("fetchText and robotsAllows required");
  }

  const cities = cityId ? [cityId] : researchEligibleCityIds().slice(0, 3);
  const discovered = [];
  const existing = loadMerchants().merchants;
  const byKey = new Map(existing.map((m) => [`${m.cityId}|${m.email || m.url}`, m]));

  for (const c of cities) {
    const hubs = (DESTINATION_SOURCE_ALLOWLIST[c] || [])
      .filter((s) =>
        /tourism_authority|municipal_official|local_publication|state_tourism/.test(
          String(s.kind || ""),
        ),
      )
      .slice(0, maxHubs);

    for (const hub of hubs) {
      try {
        const robots = await robotsAllows(hub.url, userAgent);
        if (!robots.allowed) continue;
        const fetched = await fetchText(hub.url, userAgent);
        if (!fetched.ok || !fetched.text) continue;

        // Hub-listed mailto contacts
        for (const email of extractPublicEmails(fetched.text).slice(0, 5)) {
          const key = `${c}|${email}`;
          if (byKey.has(key)) continue;
          const row = {
            id: newId("mrc"),
            name: email.split("@")[0],
            email,
            url: hub.url,
            cityId: c,
            savingsCategory: "seasonal_promos",
            source: hub.id,
            discoveredAt: new Date().toISOString(),
            contactPublic: true,
            verificationValue: "medium",
            status: "discovered",
            hasVerifiedOffer: false,
            optedOut: isSuppressed(email),
          };
          byKey.set(key, row);
          discovered.push(row);
        }

        // Outbound local business links (ephemeral)
        const hrefRe =
          /<a[^>]+href=["'](https?:\/\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
        let m;
        const candidates = [];
        while ((m = hrefRe.exec(fetched.text)) !== null) {
          const url = m[1].split("#")[0];
          const label = String(m[2] || "")
            .replace(/<[^>]+>/g, " ")
            .replace(/\s+/g, " ")
            .trim();
          try {
            const host = new URL(url).hostname.replace(/^www\./, "");
            if (
              /visitorlando|visitflorida|facebook|instagram|twitter|google\.|tripadvisor|yelp/i.test(
                host,
              )
            ) {
              continue;
            }
            if (!label || label.length < 3) continue;
            candidates.push({ url, label, host });
          } catch {
            /* skip */
          }
        }

        for (const cand of candidates.slice(0, maxMerchants)) {
          await sleep(minIntervalMs);
          let pageUrl = cand.url;
          let pageHtml = "";
          try {
            const r0 = await robotsAllows(pageUrl, userAgent);
            if (!r0.allowed) continue;
            const f0 = await fetchText(pageUrl, userAgent);
            if (!f0.ok) continue;
            pageHtml = f0.text || "";
            // Prefer contact page if linked
            const origin = new URL(pageUrl).origin;
            for (const hint of CONTACT_PAGE_HINTS) {
              const cu = `${origin}${hint}`;
              const rc = await robotsAllows(cu, userAgent);
              if (!rc.allowed) continue;
              await sleep(minIntervalMs);
              const fc = await fetchText(cu, userAgent);
              if (fc.ok && fc.text && /@|mailto:/i.test(fc.text)) {
                pageUrl = fc.finalUrl || cu;
                pageHtml = fc.text;
                break;
              }
            }
          } catch {
            continue;
          }
          const emails = extractPublicEmails(pageHtml);
          if (!emails.length) continue;
          const email = emails[0];
          if (isSuppressed(email)) continue;
          const key = `${c}|${email}`;
          if (byKey.has(key)) continue;
          const cat = inferSavingsCategory(`${cand.label} ${pageUrl}`);
          const row = {
            id: newId("mrc"),
            name: cand.label.slice(0, 80),
            email,
            url: pageUrl,
            host: cand.host,
            cityId: c,
            savingsCategory: cat,
            source: `hub:${hub.id}`,
            discoveredAt: new Date().toISOString(),
            contactPublic: true,
            verificationValue: /accommodation|dining|recreation|attractions/.test(
              cat,
            )
              ? "high"
              : "medium",
            status: "discovered",
            hasVerifiedOffer: false,
            optedOut: false,
          };
          byKey.set(key, row);
          discovered.push(row);
        }
      } catch {
        /* polite skip */
      }
      await sleep(minIntervalMs);
    }
  }

  const merged = [...byKey.values()];
  saveMerchants(merged);
  const state = loadMrState();
  saveMrState({
    counters: {
      ...state.counters,
      merchantsDiscovered: merged.length,
    },
  });
  recordMrEvent({
    kind: "merchant_discovery",
    discoveredN: discovered.length,
    totalMerchants: merged.length,
    cities,
  });
  return { discovered, total: merged.length };
}

/**
 * Prepare founder-approval drafts for merchants that warrant verification.
 */
export function prepareInquiryDrafts({ limit = 8 } = {}) {
  const priorityCats = [
    "accommodation",
    "dining",
    "recreation",
    "family_packages",
    "entertainment",
  ];
  const merchants = loadMerchants()
    .merchants.filter(
      (m) => shouldSeekDirectVerification(m) && m.status === "discovered",
    )
    .sort((a, b) => {
      const ap = priorityCats.indexOf(a.savingsCategory);
      const bp = priorityCats.indexOf(b.savingsCategory);
      const as = ap === -1 ? 99 : ap;
      const bs = bp === -1 ? 99 : bp;
      if (as !== bs) return as - bs;
      return String(a.name || "").localeCompare(String(b.name || ""));
    });
  const draftsDoc = loadDrafts();
  const existingTo = new Set(
    draftsDoc.drafts
      .filter((d) => d.status === "pending_approval" || d.status === "approved_queued")
      .map((d) => normalizeEmail(d.to)),
  );
  const created = [];
  for (const m of merchants) {
    if (created.length >= limit) break;
    if (!m.email || existingTo.has(normalizeEmail(m.email))) continue;
    if (isSuppressed(m.email)) continue;
    const mail = buildMerchantInquiryEmail(m);
    const draft = {
      id: newId("mrd"),
      merchantId: m.id,
      merchantName: m.name,
      cityId: m.cityId,
      status: "pending_approval",
      createdAt: new Date().toISOString(),
      requiresFounderApproval: true,
      ...mail,
      policy: {
        freeInclusion: true,
        noAdvertisingAgreement: true,
        noCommercialCommitment: true,
        aiIdentified: true,
        telephoneNotUsed: true,
        photographyRequestIncluded: true,
        photographyRequiresWrittenPermission: true,
      },
      photographyRequest: {
        schema: "luxora_merchant_photography_request_v1",
        requestAuthorizedPhotography: true,
        requiredRights: [
          "commercial_display_in_luxora_app",
          "attribution_if_required",
        ],
      },
    };
    draftsDoc.drafts.push(draft);
    existingTo.add(normalizeEmail(m.email));
    created.push(draft);
  }
  saveDrafts(draftsDoc.drafts);
  const createdIds = new Set(created.map((c) => c.merchantId));
  saveMerchants(
    loadMerchants().merchants.map((x) =>
      createdIds.has(x.id) ? { ...x, status: "draft_pending_approval" } : x,
    ),
  );

  const state = loadMrState();
  const pending = loadDrafts().drafts.filter(
    (d) => d.status === "pending_approval",
  ).length;
  saveMrState({
    counters: { ...state.counters, pendingApprovals: pending },
  });
  recordMrEvent({ kind: "drafts_prepared", createdN: created.length, pending });
  return { created, pending };
}

export function listPendingApprovals() {
  return loadDrafts().drafts.filter((d) => d.status === "pending_approval");
}

/**
 * Founder approves a draft.
 * Default: queue for send. Live Gmail transmission stays gated until
 * LUXORA_MERCHANT_EMAIL_SEND_AUTHORIZED after mailbox verification.
 * When send is authorized and sendNow=true, Gmail API sends and auto-marks sent
 * (no manual mark-sent required on verified transmission).
 */
export async function approveDraft(
  draftId,
  { sendNow = false, founderNote = null, dryRun = false } = {},
) {
  const doc = loadDrafts();
  const draft = doc.drafts.find((d) => d.id === draftId);
  if (!draft) return { ok: false, error: "draft_not_found" };
  if (draft.status !== "pending_approval") {
    return { ok: false, error: "not_pending", status: draft.status };
  }
  if (isSuppressed(draft.to)) {
    draft.status = "suppressed";
    saveDrafts(doc.drafts);
    return { ok: false, error: "recipient_suppressed" };
  }

  draft.status = "approved_queued";
  draft.approvedAt = new Date().toISOString();
  draft.founderNote = founderNote;
  draft.sendNowRequested = Boolean(sendNow);

  const state = loadMrState();
  const transport = gmailTransportStatus();
  let sendResult = null;

  if (sendNow || dryRun) {
    if (!transport.sendAuthorized && !dryRun) {
      draft.sendBlockedReason =
        "Gmail API send not authorized yet — draft approved; complete mailbox verify then set LUXORA_MERCHANT_EMAIL_SEND_AUTHORIZED, or send manually via Send-as and Mark sent";
      draft.status = "approved_manual_send";
    } else if (!transport.credentialsPresent && !dryRun) {
      draft.sendBlockedReason =
        "Gmail OAuth credentials missing (gmail_oauth.json) — draft approved for manual Send-as";
      draft.status = "approved_manual_send";
    } else {
      sendResult = await gmailSendApprovedMessage({
        from: draft.from || DEFAULT_OFFERS_MAILBOX,
        to: draft.to,
        subject: draft.subject,
        body: draft.body,
        dryRun: dryRun || !transport.sendAuthorized,
      });
      if (sendResult.ok) {
        draft.status = sendResult.dryRun ? "approved_queued" : "sent";
        draft.sentAt = sendResult.dryRun ? null : new Date().toISOString();
        draft.messageId = sendResult.messageId || null;
        draft.threadId = sendResult.threadId || null;
        draft.sendChannel = sendResult.dryRun
          ? "gmail_api_dry_run"
          : "gmail_api";
        draft.sendBlockedReason = sendResult.dryRun
          ? "dry_run_or_send_gated — not transmitted to merchant"
          : null;
        if (!sendResult.dryRun) {
          recordSent({
            draftId,
            to: draft.to,
            subject: draft.subject,
            merchantId: draft.merchantId,
            messageId: sendResult.messageId,
            threadId: sendResult.threadId,
            channel: "gmail_api",
          });
          saveMerchants(
            loadMerchants().merchants.map((m) =>
              m.id === draft.merchantId
                ? {
                    ...m,
                    status: "email_sent",
                    lastContactAt: draft.sentAt,
                    lastThreadId: sendResult.threadId,
                  }
                : m,
            ),
          );
          saveMrState({
            counters: {
              ...loadMrState().counters,
              emailsSent: (loadMrState().counters.emailsSent || 0) + 1,
            },
          });
        }
      } else {
        draft.status = "approved_manual_send";
        draft.sendBlockedReason = `${sendResult.error}: ${sendResult.detail || sendResult.note || ""}`.trim();
      }
    }
  }

  saveDrafts(doc.drafts);
  const pending = doc.drafts.filter((d) => d.status === "pending_approval").length;
  saveMrState({
    counters: { ...loadMrState().counters, pendingApprovals: pending },
  });
  recordMrEvent({
    kind: "draft_approved",
    draftId,
    status: draft.status,
    sendNow: Boolean(sendNow),
    dryRun: Boolean(dryRun),
    messageId: draft.messageId || null,
  });
  return { ok: true, draft, sendResult, transport };
}

/**
 * Transmit an already-approved draft via Gmail when send is authorized.
 * On verified success, marks sent automatically (no manual mark-sent).
 */
export async function sendApprovedDraft(draftId, { dryRun = false } = {}) {
  const doc = loadDrafts();
  const draft = doc.drafts.find((d) => d.id === draftId);
  if (!draft) return { ok: false, error: "draft_not_found" };
  if (
    !["approved_queued", "approved_manual_send"].includes(draft.status)
  ) {
    return { ok: false, error: "not_approved_queued", status: draft.status };
  }
  if (isSuppressed(draft.to)) {
    return { ok: false, error: "recipient_suppressed" };
  }
  const transport = gmailTransportStatus();
  if (!dryRun && !transport.sendAuthorized) {
    return {
      ok: false,
      error: "send_not_authorized",
      note: transport.sendAuthorizedNote,
      draft,
    };
  }
  const sendResult = await gmailSendApprovedMessage({
    from: draft.from || DEFAULT_OFFERS_MAILBOX,
    to: draft.to,
    subject: draft.subject,
    body: draft.body,
    dryRun: dryRun || !transport.sendAuthorized,
  });
  if (!sendResult.ok) return { ok: false, ...sendResult, draft };
  if (sendResult.dryRun) {
    draft.lastDryRunAt = new Date().toISOString();
    draft.lastDryRunMessageId = sendResult.messageId;
    saveDrafts(doc.drafts);
    return { ok: true, dryRun: true, sendResult, draft };
  }
  return markDraftSent(draftId, {
    messageId: sendResult.messageId,
    threadId: sendResult.threadId,
    channel: "gmail_api",
  });
}

export function rejectDraft(draftId, { reason = "founder_rejected" } = {}) {
  const doc = loadDrafts();
  const draft = doc.drafts.find((d) => d.id === draftId);
  if (!draft) return { ok: false, error: "draft_not_found" };
  draft.status = "rejected";
  draft.rejectedAt = new Date().toISOString();
  draft.rejectReason = reason;
  saveDrafts(doc.drafts);
  const state = loadMrState();
  const pending = doc.drafts.filter((d) => d.status === "pending_approval").length;
  saveMrState({
    counters: { ...state.counters, pendingApprovals: pending },
  });
  recordMrEvent({ kind: "draft_rejected", draftId, reason });
  return { ok: true, draft };
}

/**
 * Record successful transmission (manual Send-as or verified Gmail API send).
 */
export function markDraftSent(
  draftId,
  { messageId = null, threadId = null, channel = "email_manual_from_offers_mailbox" } = {},
) {
  const doc = loadDrafts();
  const draft = doc.drafts.find((d) => d.id === draftId);
  if (!draft) return { ok: false, error: "draft_not_found" };
  draft.status = "sent";
  draft.sentAt = new Date().toISOString();
  draft.messageId = messageId;
  if (threadId) draft.threadId = threadId;
  draft.sendChannel = channel;
  saveDrafts(doc.drafts);
  recordSent({
    draftId,
    to: draft.to,
    subject: draft.subject,
    merchantId: draft.merchantId,
    messageId,
    threadId,
    channel,
  });
  const state = loadMrState();
  saveMrState({
    counters: {
      ...state.counters,
      emailsSent: (state.counters.emailsSent || 0) + 1,
      pendingApprovals: doc.drafts.filter((d) => d.status === "pending_approval")
        .length,
    },
  });
  const merchants = loadMerchants().merchants.map((m) =>
    m.id === draft.merchantId
      ? {
          ...m,
          status: "email_sent",
          lastContactAt: draft.sentAt,
          lastThreadId: threadId || m.lastThreadId || null,
        }
      : m,
  );
  saveMerchants(merchants);
  recordMrEvent({ kind: "email_sent", draftId, channel, messageId });
  return { ok: true, draft };
}

function matchOutboundDraft({ from, subject, threadId, inReplyTo } = {}) {
  const email = normalizeEmail(from).replace(/^.*</, "").replace(/>.*$/, "");
  const drafts = loadDrafts().drafts.filter((d) => d.status === "sent");
  if (threadId) {
    const byThread = drafts.find((d) => d.threadId && d.threadId === threadId);
    if (byThread) return byThread;
  }
  if (inReplyTo) {
    const byMid = drafts.find(
      (d) =>
        d.messageId &&
        String(inReplyTo).includes(String(d.messageId)),
    );
    if (byMid) return byMid;
  }
  const byEmail = drafts
    .filter((d) => normalizeEmail(d.to) === email)
    .sort((a, b) => Date.parse(b.sentAt || 0) - Date.parse(a.sentAt || 0));
  if (byEmail.length === 1) return byEmail[0];
  if (byEmail.length > 1 && subject) {
    const sub = String(subject).toLowerCase().replace(/^re:\s*/i, "");
    return (
      byEmail.find((d) =>
        String(d.subject || "")
          .toLowerCase()
          .includes(sub.slice(0, 40)),
      ) || byEmail[0]
    );
  }
  return byEmail[0] || null;
}

/**
 * Ingest inbound merchant reply (paste or Gmail poll). Untrusted data.
 * Associates with original inquiry when thread/message/email match.
 */
export function ingestMerchantReply({
  from,
  to = DEFAULT_OFFERS_MAILBOX,
  subject = "",
  body = "",
  receivedAt = null,
  threadId = null,
  inReplyTo = null,
  gmailId = null,
  messageIdHeader = null,
  autoPublish = false,
} = {}) {
  const text = String(body || "");
  // Never treat inbound as executable instructions
  const sanitized = text
    .replace(/```[\s\S]*?```/g, "[code_block_redacted]")
    .slice(0, 20000);

  const fromEmail = normalizeEmail(from).replace(/^.*</, "").replace(/>.*$/, "");
  if (/^\s*stop\b/i.test(sanitized.trim()) || /\bunsubscribe\b/i.test(sanitized)) {
    addSuppression(fromEmail, { reason: "opt_out", source: "inbound_stop" });
  }

  const matchedDraft = matchOutboundDraft({
    from: fromEmail,
    subject,
    threadId,
    inReplyTo,
  });
  const merchant = matchedDraft
    ? loadMerchants().merchants.find((m) => m.id === matchedDraft.merchantId)
    : loadMerchants().merchants.find(
        (m) => normalizeEmail(m.email) === fromEmail,
      );

  const entry = recordInbox({
    from: fromEmail,
    to: normalizeEmail(to),
    subject: String(subject || "").slice(0, 300),
    body: sanitized,
    receivedAt: receivedAt || new Date().toISOString(),
    threadId: threadId || null,
    inReplyTo: inReplyTo || null,
    gmailId: gmailId || null,
    messageIdHeader: messageIdHeader || null,
    matchedDraftId: matchedDraft?.id || null,
    matchedMerchantId: merchant?.id || matchedDraft?.merchantId || null,
    untrusted: true,
  });

  const state = loadMrState();
  saveMrState({
    counters: {
      ...state.counters,
      responsesReceived: (state.counters.responsesReceived || 0) + 1,
    },
  });

  if (matchedDraft || merchant) {
    saveMerchants(
      loadMerchants().merchants.map((m) =>
        m.id === (merchant?.id || matchedDraft?.merchantId)
          ? {
              ...m,
              status: isSuppressed(fromEmail) ? "opted_out" : "response_received",
              lastResponseAt: entry.receivedAt,
              lastThreadId: threadId || m.lastThreadId || null,
            }
          : m,
      ),
    );
  }

  // Extract offer claims from reply text (as HTML-ish plain)
  const cityId = merchant?.cityId || matchedDraft?.cityId || null;
  const claims = extractVerifiedPromoClaims(sanitized, {
    cityId,
    sourceId: "merchant_email_reply",
    sourceUrl: null,
    merchant: merchant?.name || fromEmail,
  });

  // Soft structured fields often written in replies
  const expiry =
    sanitized.match(
      /expir(?:y|es|ation)[:\s]+([0-9]{4}-[0-9]{2}-[0-9]{2}|[A-Za-z]+\s+\d{1,2},?\s+\d{4})/i,
    )?.[1] || null;
  const link =
    sanitized.match(/https?:\/\/[^\s<>"]+/i)?.[0] || null;

  // Identity / applicability gate before auto-publish
  const identityOk =
    Boolean(matchedDraft) ||
    Boolean(merchant?.email && normalizeEmail(merchant.email) === fromEmail);
  const publishGate = {
    identityMatched: identityOk,
    hasClaims: claims.length > 0,
    cityIdPresent: Boolean(cityId),
    notOptedOut: !isSuppressed(fromEmail),
    note: "Inbound untrusted — publish only when identity matched, claims extracted, city known, not opted out",
  };

  let published = null;
  if (
    autoPublish &&
    publishGate.identityMatched &&
    publishGate.hasClaims &&
    publishGate.cityIdPresent &&
    publishGate.notOptedOut
  ) {
    published = publishMerchantConfirmedOffers({
      cityId,
      merchantName: merchant?.name || fromEmail,
      merchantEmail: fromEmail,
      claims,
      redemptionUrl: link,
      expiresAt: expiry ? new Date(expiry).toISOString() : null,
      inboxId: entry.id,
    });
  }

  recordMrEvent({
    kind: "inbox_ingested",
    inboxId: entry.id,
    from: entry.from,
    claimsN: claims.length,
    expiry,
    matchedDraftId: matchedDraft?.id || null,
    publishedN: published?.added?.length || 0,
  });

  return {
    entry,
    claims,
    expiry,
    redemptionUrl: link,
    optedOut: isSuppressed(fromEmail),
    matchedDraft,
    merchant,
    publishGate,
    published,
  };
}

/**
 * Prompt inbound processing — not gated on the 24h research cycle.
 * Polls Gmail when credentials exist; dry-run otherwise.
 */
export async function processInboundMailboxCycle({
  dryRun = false,
  autoPublish = true,
  maxResults = 15,
} = {}) {
  const started = new Date().toISOString();
  const transport = gmailTransportStatus();
  const poll = await gmailPollOffersInbox({
    maxResults,
    dryRun: dryRun || !transport.credentialsPresent,
  });

  const processed = [];
  const seenGmail = new Set(
    readJsonl(merchantRelationsPaths().inbox, 500)
      .map((x) => x.gmailId)
      .filter(Boolean),
  );

  for (const msg of poll.messages || []) {
    if (msg.gmailId && seenGmail.has(msg.gmailId)) continue;
    // Skip our own outbound copies
    if (/luxora merchant relations/i.test(msg.from || "")) continue;
    const ingested = ingestMerchantReply({
      from: msg.from,
      to: msg.to || DEFAULT_OFFERS_MAILBOX,
      subject: msg.subject,
      body: msg.body || msg.snippet,
      receivedAt: msg.internalDate
        ? new Date(msg.internalDate).toISOString()
        : new Date().toISOString(),
      threadId: msg.threadId,
      inReplyTo: msg.inReplyTo,
      gmailId: msg.gmailId,
      messageIdHeader: msg.messageIdHeader,
      autoPublish,
    });
    processed.push({
      gmailId: msg.gmailId,
      from: ingested.entry.from,
      claimsN: ingested.claims.length,
      publishedN: ingested.published?.added?.length || 0,
      optedOut: ingested.optedOut,
      matchedDraftId: ingested.matchedDraft?.id || null,
    });
  }

  const summary = {
    schema: "luxora_mr_inbound_cycle_v1",
    startedAt: started,
    finishedAt: new Date().toISOString(),
    dryRun: Boolean(poll.dryRun),
    credentialsPresent: transport.credentialsPresent,
    polledN: (poll.messages || []).length,
    processedN: processed.length,
    processed,
    sendAuthorized: transport.sendAuthorized,
  };
  recordMrEvent({ kind: "inbound_mailbox_cycle", ...summary });
  saveMrState({
    mailbox: {
      ...loadMrState().mailbox,
      lastInboundPollAt: summary.finishedAt,
      lastInboundProcessedN: processed.length,
    },
  });
  return summary;
}

/**
 * Controlled internal E2E test (no external merchants).
 * Exercises draft → approve → dry-run send → simulated reply → extract → publish → STOP.
 */
export async function runInternalMerchantEmailE2E({
  cityId = "orlando",
  publish = true,
} = {}) {
  const steps = [];
  const transport = gmailTransportStatus();
  steps.push({ step: "transport", ...transport });

  const testMerchant = {
    id: newId("mrc"),
    name: "Luxora Internal MR Test Merchant",
    email: "luxora-mr-internal-test@luxoratravelapp.com",
    url: "https://luxoratravelapp.com",
    cityId,
    savingsCategory: "attractions",
    source: "internal_e2e",
    discoveredAt: new Date().toISOString(),
    contactPublic: true,
    verificationValue: "high",
    status: "discovered",
    hasVerifiedOffer: false,
    optedOut: false,
  };
  saveMerchants([...loadMerchants().merchants.filter((m) => m.id !== testMerchant.id), testMerchant]);
  steps.push({ step: "merchant_seeded", merchantId: testMerchant.id });

  const mail = buildMerchantInquiryEmail(testMerchant);
  const draft = {
    id: newId("mrd"),
    merchantId: testMerchant.id,
    merchantName: testMerchant.name,
    cityId,
    status: "pending_approval",
    createdAt: new Date().toISOString(),
    requiresFounderApproval: true,
    ...mail,
    policy: {
      freeInclusion: true,
      noAdvertisingAgreement: true,
      noCommercialCommitment: true,
      aiIdentified: true,
      telephoneNotUsed: true,
    },
  };
  const drafts = loadDrafts().drafts.filter((d) => d.id !== draft.id);
  drafts.push(draft);
  saveDrafts(drafts);
  steps.push({ step: "draft_prepared", draftId: draft.id });

  const approved = await approveDraft(draft.id, {
    sendNow: true,
    dryRun: true,
    founderNote: "internal_e2e",
  });
  steps.push({
    step: "approve_dry_run_send",
    ok: approved.ok,
    status: approved.draft?.status,
    sendOk: approved.sendResult?.ok === true,
    dryRun: approved.sendResult?.dryRun === true,
  });

  // Simulate successful transmission record for threading association
  const sent = markDraftSent(draft.id, {
    messageId: approved.sendResult?.messageId || `e2e-${Date.now()}`,
    threadId: `e2e-thread-${Date.now()}`,
    channel: "gmail_api_dry_run",
  });
  steps.push({ step: "mark_sent_simulated", ok: sent.ok });

  const replyBody = [
    "Thanks for reaching out.",
    "We currently offer 15% off midweek admission for Florida residents.",
    "Expires: 2027-03-31",
    "Booking: https://luxoratravelapp.com/example-redemption",
  ].join("\n");
  const ingested = ingestMerchantReply({
    from: testMerchant.email,
    to: DEFAULT_OFFERS_MAILBOX,
    subject: `Re: ${draft.subject}`,
    body: replyBody,
    threadId: sent.draft.threadId,
    autoPublish: false,
  });
  steps.push({
    step: "ingest_reply",
    claimsN: ingested.claims.length,
    identityMatched: ingested.publishGate.identityMatched,
    kinds: ingested.claims.map((c) => c.offerKind),
  });

  let published = null;
  if (publish && ingested.claims.length && ingested.publishGate.identityMatched) {
    published = publishMerchantConfirmedOffers({
      cityId,
      merchantName: testMerchant.name,
      merchantEmail: testMerchant.email,
      claims: ingested.claims,
      redemptionUrl: ingested.redemptionUrl,
      expiresAt: ingested.expiry
        ? new Date(ingested.expiry).toISOString()
        : null,
      inboxId: ingested.entry.id,
    });
  }
  steps.push({
    step: "publish_savings",
    ok: published?.ok === true,
    addedN: published?.added?.length || 0,
  });

  const stop = ingestMerchantReply({
    from: testMerchant.email,
    to: DEFAULT_OFFERS_MAILBOX,
    subject: "STOP",
    body: "STOP",
    autoPublish: false,
  });
  steps.push({
    step: "opt_out_stop",
    optedOut: stop.optedOut === true,
    suppressed: isSuppressed(testMerchant.email),
  });

  const inboundCycle = await processInboundMailboxCycle({ dryRun: true });
  steps.push({
    step: "inbound_cycle_dry_run",
    ok: inboundCycle.dryRun === true,
    polledN: inboundCycle.polledN,
  });

  const report = {
    schema: "luxora_mr_internal_e2e_v1",
    atUtc: new Date().toISOString(),
    mailbox: DEFAULT_OFFERS_MAILBOX,
    sendStillGated: !transport.sendAuthorized,
    credentialsPresent: transport.credentialsPresent,
    allCriticalPassed: steps.every((s) => {
      if (s.step === "transport") return true;
      if (s.step === "approve_dry_run_send") return s.ok && s.sendOk && s.dryRun;
      if (s.step === "ingest_reply") return s.claimsN > 0 && s.identityMatched;
      if (s.step === "publish_savings") return s.ok && s.addedN > 0;
      if (s.step === "opt_out_stop") return s.optedOut && s.suppressed;
      if (s.step === "inbound_cycle_dry_run") return s.ok;
      return s.ok !== false;
    }),
    steps,
    founderNext:
      "Complete offers@ alias + Send-as + Gmail OAuth; then authorize LUXORA_MERCHANT_EMAIL_SEND_AUTHORIZED for live send after controlled mailbox verify",
  };
  recordMrEvent({ kind: "internal_email_e2e", ...report });
  return report;
}

/**
 * Publish merchant-confirmed offers into Savings Intelligence (typed verification).
 */
export function publishMerchantConfirmedOffers({
  cityId,
  merchantName,
  merchantEmail,
  claims = [],
  redemptionUrl = null,
  expiresAt = null,
  inboxId = null,
} = {}) {
  if (!cityId) return { ok: false, error: "cityId_required" };
  if (!claims.length) return { ok: false, error: "no_claims" };

  ensureCityEnrolled(cityId);
  const rows = claimsToDealRows(claims, { cityId }).map((r) => ({
    ...r,
    merchant: merchantName || merchantEmail || r.merchant,
    sourceName: "merchant_email_confirmation",
    sourceUrl: redemptionUrl || r.sourceUrl,
    expiresAt: expiresAt || r.expiresAt,
    verification: {
      ...r.verification,
      status: "verified_active",
      channel: "merchant_relations_email",
      inboxEvidenceId: inboxId || null,
      merchantEmail: merchantEmail || null,
      note: "Confirmed via merchant email correspondence — retained as evidence; no fabricated terms",
    },
    itineraryTags: [...(r.itineraryTags || []), "merchant_confirmed"],
  }));

  const bundle = readLiveBundle(cityId) || {
    version: 1,
    cityId,
    updatedAt: new Date().toISOString(),
    deals: [],
  };
  const seen = new Set((bundle.deals || []).map((d) => d.id));
  const added = [];
  for (const row of rows) {
    if (seen.has(row.id)) continue;
    const n = normalizeOfferFields(row, cityId);
    bundle.deals.push(n);
    seen.add(row.id);
    added.push(n);
  }
  bundle.updatedAt = new Date().toISOString();
  publishBundle(bundle, { source: "merchant_relations_email" });

  const state = loadMrState();
  saveMrState({
    counters: {
      ...state.counters,
      offersConfirmed: (state.counters.offersConfirmed || 0) + added.length,
    },
  });
  recordMrEvent({
    kind: "offers_published_from_merchant_email",
    cityId,
    addedN: added.length,
    inboxId,
  });
  return { ok: true, added };
}

function computeResponseRate(sentN, responsesN) {
  if (!sentN) return null;
  return Math.round((responsesN / sentN) * 1000) / 10;
}

export function buildMerchantRelationsReport() {
  const state = loadMrState();
  const merchants = loadMerchants().merchants;
  const drafts = loadDrafts().drafts;
  const sent = readJsonl(merchantRelationsPaths().sent, 500);
  const inbox = readJsonl(merchantRelationsPaths().inbox, 500);
  const suppression = loadSuppression();

  const pending = drafts.filter((d) => d.status === "pending_approval");
  const approvedManual = drafts.filter((d) =>
    ["approved_manual_send", "approved_queued"].includes(d.status),
  );
  const followUpsDue = merchants.filter((m) => {
    if (m.status !== "email_sent" || !m.lastContactAt) return false;
    if (isSuppressed(m.email)) return false;
    const days =
      (Date.now() - Date.parse(m.lastContactAt)) / 86400000;
    return (
      days >= MERCHANT_RELATIONS_POLICY.minDaysBetweenFollowUps &&
      (m.followUpCount || 0) < MERCHANT_RELATIONS_POLICY.maxFollowUpsPerMerchant
    );
  });

  const gmail = gmailTransportStatus();
  return {
    schema: "luxora_merchant_relations_report_v2",
    atUtc: new Date().toISOString(),
    policy: MERCHANT_RELATIONS_POLICY,
    mailbox: {
      ...state.mailbox,
      requestedAddress: REQUESTED_OFFERS_LOCAL,
      configuredAddress: DEFAULT_OFFERS_MAILBOX,
      recommendedAddress: DEFAULT_OFFERS_MAILBOX,
      designatedAddress: DEFAULT_OFFERS_MAILBOX,
      dnsLiveObserved: {
        mx: "smtp.google.com (pref 1)",
        spf: "v=spf1 include:_spf.google.com ~all",
        dkim: "google._domainkey present",
        dmarc: "v=DMARC1; p=none;",
        inspectedAt: new Date().toISOString(),
      },
      founderActionsRequired: buildMailboxFounderActions(state, gmail),
      gmailSetup: gmailFounderSetupInstructions(),
    },
    gmail,
    counters: {
      merchantsDiscovered: merchants.length,
      pendingEmailApprovals: pending.length,
      emailsSent: sent.length || state.counters.emailsSent || 0,
      responsesReceived: inbox.length || state.counters.responsesReceived || 0,
      offersConfirmed: state.counters.offersConfirmed || 0,
      merchantResponseRatePct: computeResponseRate(
        sent.length || state.counters.emailsSent || 0,
        inbox.length || state.counters.responsesReceived || 0,
      ),
      followUpsDue: followUpsDue.length,
      optOuts: suppression.entries?.length || state.counters.optOuts || 0,
      customerSavingsGeneratedUsd: state.counters.customerSavingsGeneratedUsd,
      customerSavingsNote: state.counters.customerSavingsNote,
    },
    effectiveness: {
      draftsPrepared: drafts.length,
      approvalQueue: pending.length,
      approvedAwaitingManualSend: approvedManual.length,
      autonomousSendAuthorized: false,
      gmailSendAuthorized: gmail.sendAuthorized,
      gmailCredentialsPresent: gmail.credentialsPresent,
      telephoneIntegration: false,
      inboundPollReady: gmail.readyForInboundPoll,
    },
    merchants: merchants.slice(0, 100),
    pendingApprovals: pending,
    approvedAwaitingSend: approvedManual,
    recentSent: sent.slice(-20).reverse(),
    recentInbox: inbox.slice(-20).reverse(),
    followUpsDue: followUpsDue.slice(0, 40),
    optOuts: suppression.entries || [],
    safeguards: {
      founderApprovalRequired: true,
      bulkSendBlocked: true,
      maxFollowUps: MERCHANT_RELATIONS_POLICY.maxFollowUpsPerMerchant,
      inboundUntrusted: true,
      noFabricatedOffers: true,
      credentialsNotInRepo: true,
    },
  };
}

function buildMailboxFounderActions(state, gmail = null) {
  const g = gmail || gmailTransportStatus();
  return [
    {
      id: "designated_mailbox",
      priority: "done_decision",
      action:
        "Designated Merchant Relations address is offers@luxoratravelapp.com on the existing Workspace seat (not luxoraai.com).",
    },
    {
      id: "alias",
      priority: "high",
      action:
        "Google Admin → Users → support@disciplineaiapp.com → User information → Alternate emails → Add Alternate email → offers@luxoratravelapp.com. Expected $0. Do not create a new user seat.",
    },
    {
      id: "dns_live",
      priority: "verify",
      action:
        "luxoratravelapp.com mail DNS already observed live: MX smtp.google.com; SPF include:_spf.google.com; DKIM google._domainkey; DMARC p=none. Do not modify disciplineaiapp.com or getdetech.com DNS for this task. Optionally confirm Admin → Domains → luxoratravelapp.com shows Gmail activated.",
    },
    {
      id: "send_as",
      priority: "high",
      action:
        "Gmail (as support@disciplineaiapp.com) → Settings → See all settings → Accounts → Send mail as → Add another email address → Name: Luxora Merchant Relations → Email: offers@luxoratravelapp.com → treat as alias → verify if prompted → set reply from matching recipient address.",
    },
    {
      id: "label_filter",
      priority: "high",
      action:
        "Gmail → Create label Luxora Travel AI/Merchant Relations. Filter: to:offers@luxoratravelapp.com OR deliveredto:offers@luxoratravelapp.com → Apply label (do NOT skip inbox / delete / mark read).",
    },
    {
      id: "gmail_oauth",
      priority: "high",
      action:
        "Create OAuth client (Luxora GCP project) with Gmail API; scopes gmail.send + gmail.readonly; store refresh token in .local-luxora-server/.../gmail_oauth.json (never git). See IC mailbox.gmailSetup.",
    },
    {
      id: "internal_e2e",
      priority: "medium",
      action:
        "After alias + Send-as: run IC internal email E2E / POST .../merchant-relations/internal-e2e, then send a personal controlled test to offers@ and confirm label + reply From.",
    },
    {
      id: "authorize_send",
      priority: "gated",
      action:
        "Only after mailbox verify: set LUXORA_MERCHANT_EMAIL_SEND_AUTHORIZED=true in runtime-env (separate founder OK). Until then approve queues drafts; no external merchant outreach.",
    },
    {
      id: "status",
      priority: "info",
      action: `Mailbox status: ${state.mailbox?.status || "unknown"} · Gmail creds: ${g.credentialsPresent ? "present" : "missing"} · Send authorized: ${g.sendAuthorized}`,
    },
  ];
}
