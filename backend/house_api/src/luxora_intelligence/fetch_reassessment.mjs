/**
 * Intelligent reassessment for repeated research fetch failures.
 * Cool down URLs / hosts that never succeed — preserve discovery of new URLs.
 * Does not invent evidence; does not bypass robots or access policy.
 */
import fs from "node:fs";
import path from "node:path";
import { intelligenceRoot } from "./knowledge_store.mjs";

const STATE_PATH = () =>
  path.join(intelligenceRoot(), "fetch_reassessment_state.json");
const EVENTS_PATH = () =>
  path.join(intelligenceRoot(), "fetch_reassessment_events.jsonl");

/** Consecutive hard failures before URL cooldown. */
const URL_FAIL_THRESHOLD = 3;
/** Host-level cooldown when many distinct URLs on that host always fail. */
const HOST_ALWAYS_FAIL_URLS = 8;
const URL_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;
const HOST_COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000;

const HARD_FAIL =
  /robots_|access_denied_or_challenge|http_404|http_410|http_401|http_403|unsupported_content_type|dns_failed|unusable_or_hijacked_page|rate_limited/i;

let mem = { at: 0, state: null };

function emptyState() {
  return {
    schema: "luxora_fetch_reassessment_state_v1",
    updatedAtUtc: null,
    urls: {},
    hosts: {},
  };
}

function readState() {
  if (mem.state && Date.now() - mem.at < 30_000) return mem.state;
  try {
    if (fs.existsSync(STATE_PATH())) {
      mem = {
        at: Date.now(),
        state: JSON.parse(fs.readFileSync(STATE_PATH(), "utf8")),
      };
      return mem.state;
    }
  } catch {
    /* rebuild */
  }
  mem = { at: Date.now(), state: emptyState() };
  return mem.state;
}

function writeState(state) {
  state.updatedAtUtc = new Date().toISOString();
  fs.mkdirSync(path.dirname(STATE_PATH()), { recursive: true });
  fs.writeFileSync(STATE_PATH(), JSON.stringify(state, null, 2));
  mem = { at: Date.now(), state };
}

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

function appendEvent(row) {
  try {
    fs.mkdirSync(path.dirname(EVENTS_PATH()), { recursive: true });
    fs.appendFileSync(
      EVENTS_PATH(),
      JSON.stringify({ atUtc: new Date().toISOString(), ...row }) + "\n",
    );
  } catch {
    /* optional */
  }
}

function isHardFail(fetched = {}) {
  if (fetched?.ok === true) return false;
  if (fetched?.robotsDenied === true) return true;
  return HARD_FAIL.test(String(fetched?.reason || fetched?.status || ""));
}

/**
 * Should this URL be skipped for research right now?
 * New URLs are never blocked by absence of history.
 */
export function shouldSkipFetchUrl(url, { nowMs = Date.now() } = {}) {
  const state = readState();
  const key = String(url || "").replace(/\/$/, "").toLowerCase();
  if (!key) return { skip: false };
  const u = state.urls[key];
  if (u?.cooldownUntilUtc) {
    const until = Date.parse(u.cooldownUntilUtc);
    if (Number.isFinite(until) && until > nowMs) {
      return {
        skip: true,
        reason: "url_failure_cooldown",
        untilUtc: u.cooldownUntilUtc,
        consecutiveFails: u.consecutiveFails || 0,
        lastReason: u.lastReason || null,
      };
    }
  }
  const host = hostOf(url);
  const h = host ? state.hosts[host] : null;
  if (h?.cooldownUntilUtc) {
    const until = Date.parse(h.cooldownUntilUtc);
    if (Number.isFinite(until) && until > nowMs) {
      return {
        skip: true,
        reason: "host_failure_cooldown",
        untilUtc: h.cooldownUntilUtc,
        host,
        alwaysFailUrls: h.alwaysFailUrls || 0,
      };
    }
  }
  return { skip: false };
}

/**
 * Record outcome after a fetch attempt. Call for real network attempts
 * (not successful cache hits used as freshness verification).
 */
export function recordFetchOutcome(url, fetched = {}, { cityId = null } = {}) {
  const key = String(url || "").replace(/\/$/, "").toLowerCase();
  if (!key) return null;
  const state = readState();
  const host = hostOf(url);
  const now = new Date().toISOString();
  let row = state.urls[key] || {
    consecutiveFails: 0,
    totalFails: 0,
    totalOk: 0,
    lastReason: null,
    lastAtUtc: null,
    cooldownUntilUtc: null,
    cityId: null,
  };

  if (fetched?.ok === true) {
    row.consecutiveFails = 0;
    row.totalOk = (row.totalOk || 0) + 1;
    row.lastReason = fetched.cacheHit ? "ok_cache" : "ok";
    row.lastAtUtc = now;
    row.cooldownUntilUtc = null;
    state.urls[key] = row;
    writeState(state);
    return { reassessment: false, cleared: true };
  }

  if (!isHardFail(fetched)) {
    row.lastReason = String(fetched?.reason || "soft_fail");
    row.lastAtUtc = now;
    state.urls[key] = row;
    writeState(state);
    return { reassessment: false };
  }

  row.consecutiveFails = (row.consecutiveFails || 0) + 1;
  row.totalFails = (row.totalFails || 0) + 1;
  row.lastReason = String(fetched.reason || fetched.status || "hard_fail");
  row.lastAtUtc = now;
  if (cityId) row.cityId = cityId;

  let reassessment = false;
  if (
    row.consecutiveFails >= URL_FAIL_THRESHOLD &&
    (!row.cooldownUntilUtc || Date.parse(row.cooldownUntilUtc) <= Date.now())
  ) {
    row.cooldownUntilUtc = new Date(Date.now() + URL_COOLDOWN_MS).toISOString();
    reassessment = true;
    appendEvent({
      kind: "url_cooldown",
      url: key,
      host,
      cityId,
      consecutiveFails: row.consecutiveFails,
      lastReason: row.lastReason,
      cooldownUntilUtc: row.cooldownUntilUtc,
      action: "switch_away_from_repeated_failure_preserve_new_url_discovery",
    });
  }
  state.urls[key] = row;

  if (host) {
    const h = state.hosts[host] || {
      alwaysFailUrls: 0,
      cooldownUntilUtc: null,
      lastAtUtc: null,
    };
    // Count URLs on this host with zero successes and cooldown set.
    let alwaysFail = 0;
    for (const [uKey, uRow] of Object.entries(state.urls)) {
      try {
        if (hostOf(uKey) !== host) continue;
      } catch {
        continue;
      }
      if ((uRow.totalOk || 0) === 0 && (uRow.totalFails || 0) > 0) alwaysFail += 1;
    }
    h.alwaysFailUrls = alwaysFail;
    h.lastAtUtc = now;
    if (
      alwaysFail >= HOST_ALWAYS_FAIL_URLS &&
      (!h.cooldownUntilUtc || Date.parse(h.cooldownUntilUtc) <= Date.now())
    ) {
      h.cooldownUntilUtc = new Date(Date.now() + HOST_COOLDOWN_MS).toISOString();
      reassessment = true;
      appendEvent({
        kind: "host_cooldown",
        host,
        cityId,
        alwaysFailUrls: alwaysFail,
        cooldownUntilUtc: h.cooldownUntilUtc,
        action: "prefer_alternate_authorized_sources_for_host",
      });
    }
    state.hosts[host] = h;
  }

  writeState(state);
  return {
    reassessment,
    consecutiveFails: row.consecutiveFails,
    cooldownUntilUtc: row.cooldownUntilUtc,
  };
}

/**
 * Bootstrap cooldowns from fetch_ledger history (idempotent merge).
 * Safe to run without restart; state file used on next worker process load.
 */
export function bootstrapReassessmentFromLedger({
  maxLines = 40_000,
  urlFailThreshold = URL_FAIL_THRESHOLD,
} = {}) {
  const ledger = path.join(intelligenceRoot(), "fetch_ledger.jsonl");
  if (!fs.existsSync(ledger)) {
    return { ok: false, reason: "no_ledger" };
  }
  const lines = fs.readFileSync(ledger, "utf8").split(/\r?\n/).filter(Boolean);
  const slice = lines.slice(-maxLines);
  const byUrl = new Map();
  for (const line of slice) {
    let e;
    try {
      e = JSON.parse(line);
    } catch {
      continue;
    }
    const url = String(e.url || "").replace(/\/$/, "").toLowerCase();
    if (!url) continue;
    const row = byUrl.get(url) || { ok: 0, fail: 0, lastReason: null, cityId: null };
    if (e.ok) row.ok += 1;
    else {
      row.fail += 1;
      row.lastReason = String(e.reason || e.status || "fail");
      if (e.cityId) row.cityId = e.cityId;
    }
    byUrl.set(url, row);
  }

  const state = emptyState();
  let urlCooldowns = 0;
  const hostFailCounts = new Map();
  for (const [url, row] of byUrl) {
    const host = hostOf(url);
    state.urls[url] = {
      consecutiveFails: row.ok ? 0 : row.fail,
      totalFails: row.fail,
      totalOk: row.ok,
      lastReason: row.lastReason,
      lastAtUtc: new Date().toISOString(),
      cooldownUntilUtc: null,
      cityId: row.cityId,
    };
    if (row.ok === 0 && row.fail >= urlFailThreshold) {
      state.urls[url].cooldownUntilUtc = new Date(
        Date.now() + URL_COOLDOWN_MS,
      ).toISOString();
      urlCooldowns += 1;
      if (host) hostFailCounts.set(host, (hostFailCounts.get(host) || 0) + 1);
    }
  }
  let hostCooldowns = 0;
  for (const [host, n] of hostFailCounts) {
    state.hosts[host] = {
      alwaysFailUrls: n,
      cooldownUntilUtc:
        n >= HOST_ALWAYS_FAIL_URLS
          ? new Date(Date.now() + HOST_COOLDOWN_MS).toISOString()
          : null,
      lastAtUtc: new Date().toISOString(),
    };
    if (state.hosts[host].cooldownUntilUtc) hostCooldowns += 1;
  }
  writeState(state);
  appendEvent({
    kind: "bootstrap_from_ledger",
    ledgerLines: slice.length,
    uniqueUrls: byUrl.size,
    urlCooldowns,
    hostCooldowns,
  });
  return {
    ok: true,
    ledgerLines: slice.length,
    uniqueUrls: byUrl.size,
    urlCooldowns,
    hostCooldowns,
  };
}

export function fetchReassessmentSnapshot() {
  const state = readState();
  const now = Date.now();
  let urlsOnCooldown = 0;
  let hostsOnCooldown = 0;
  for (const u of Object.values(state.urls || {})) {
    if (u.cooldownUntilUtc && Date.parse(u.cooldownUntilUtc) > now) urlsOnCooldown += 1;
  }
  for (const h of Object.values(state.hosts || {})) {
    if (h.cooldownUntilUtc && Date.parse(h.cooldownUntilUtc) > now) hostsOnCooldown += 1;
  }
  return {
    schema: "luxora_fetch_reassessment_snapshot_v1",
    updatedAtUtc: state.updatedAtUtc,
    trackedUrls: Object.keys(state.urls || {}).length,
    trackedHosts: Object.keys(state.hosts || {}).length,
    urlsOnCooldown,
    hostsOnCooldown,
    urlFailThreshold: URL_FAIL_THRESHOLD,
    urlCooldownDays: URL_COOLDOWN_MS / 86400000,
    hostCooldownDays: HOST_COOLDOWN_MS / 86400000,
    note: "Cooldowns skip repeated hard-fail URLs/hosts. New URLs remain eligible. Does not bypass robots or invent access.",
  };
}
