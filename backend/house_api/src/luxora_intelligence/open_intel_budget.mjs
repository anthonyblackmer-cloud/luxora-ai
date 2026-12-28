/**
 * Hard usage ceilings for open intelligence providers.
 * Exceeding a ceiling stops the call. No automatic overage path exists.
 */
import fs from "node:fs";
import path from "node:path";
import { INTELLIGENCE_ROOT, writeJson } from "./knowledge_store.mjs";
import { OPEN_INTEL_PROVIDERS } from "./open_intel_registry.mjs";

const LEDGER_PATH = path.join(INTELLIGENCE_ROOT, "open_data", "usage_ledger.json");

function todayUtc() {
  return new Date().toISOString().slice(0, 10);
}

function monthUtc() {
  return new Date().toISOString().slice(0, 7);
}

function minuteUtc() {
  return new Date().toISOString().slice(0, 16);
}

function hourUtc() {
  return new Date().toISOString().slice(0, 13);
}

function emptyLedger() {
  return {
    schema: "luxora_open_intel_usage_ledger_v1",
    days: {},
    months: {},
    minutes: {},
    hours: {},
    cities: {},
  };
}

export function loadUsageLedger() {
  try {
    if (!fs.existsSync(LEDGER_PATH)) return emptyLedger();
    return { ...emptyLedger(), ...JSON.parse(fs.readFileSync(LEDGER_PATH, "utf8")) };
  } catch {
    return emptyLedger();
  }
}

function saveLedger(ledger) {
  fs.mkdirSync(path.dirname(LEDGER_PATH), { recursive: true });
  writeJson(LEDGER_PATH, ledger);
}

function count(map, key, id) {
  return Number(map?.[key]?.[id] || 0);
}

export function usageSnapshot() {
  const ledger = loadUsageLedger();
  const day = todayUtc();
  const month = monthUtc();
  const out = {};
  for (const p of Object.values(OPEN_INTEL_PROVIDERS)) {
    out[p.id] = {
      day: count(ledger.days, day, p.id),
      month: count(ledger.months, month, p.id),
      ceiling: p.ceiling,
    };
  }
  return out;
}

export function assertBudget(providerId, { cityId = null, cost = 1 } = {}) {
  const provider = OPEN_INTEL_PROVIDERS[providerId];
  if (!provider) return { ok: false, reason: "unknown_provider" };
  const ceiling = provider.ceiling || {};
  const ledger = loadUsageLedger();
  const day = todayUtc();
  const month = monthUtc();
  const minute = minuteUtc();
  const hour = hourUtc();
  const usedDay = count(ledger.days, day, providerId);
  if (ceiling.perDay != null && usedDay + cost > ceiling.perDay) {
    return { ok: false, reason: "hard_daily_ceiling", used: usedDay, ceiling: ceiling.perDay };
  }
  if (ceiling.perMonth != null) {
    const usedMonth = count(ledger.months, month, providerId);
    if (usedMonth + cost > ceiling.perMonth) {
      return {
        ok: false,
        reason: "hard_monthly_ceiling",
        used: usedMonth,
        ceiling: ceiling.perMonth,
      };
    }
  }
  if (ceiling.perMinute != null) {
    const usedMin = count(ledger.minutes, minute, providerId);
    if (usedMin + cost > ceiling.perMinute) {
      return { ok: false, reason: "hard_minute_ceiling", used: usedMin, ceiling: ceiling.perMinute };
    }
  }
  if (ceiling.perHour != null) {
    const usedHour = count(ledger.hours, hour, providerId);
    if (usedHour + cost > ceiling.perHour) {
      return { ok: false, reason: "hard_hour_ceiling", used: usedHour, ceiling: ceiling.perHour };
    }
  }
  if (cityId && ceiling.perCityPerDay != null) {
    const cityKey = `${day}|${cityId}|${providerId}`;
    const usedCity = Number(ledger.cities?.[cityKey] || 0);
    if (usedCity + cost > ceiling.perCityPerDay) {
      return {
        ok: false,
        reason: "hard_city_daily_ceiling",
        used: usedCity,
        ceiling: ceiling.perCityPerDay,
      };
    }
  }
  return { ok: true };
}

export function recordUsage(providerId, { cityId = null, cost = 1 } = {}) {
  const ledger = loadUsageLedger();
  const day = todayUtc();
  const month = monthUtc();
  const minute = minuteUtc();
  const hour = hourUtc();
  ledger.days[day] = ledger.days[day] || {};
  ledger.months[month] = ledger.months[month] || {};
  ledger.minutes[minute] = ledger.minutes[minute] || {};
  ledger.hours[hour] = ledger.hours[hour] || {};
  ledger.days[day][providerId] = count(ledger.days, day, providerId) + cost;
  ledger.months[month][providerId] = count(ledger.months, month, providerId) + cost;
  ledger.minutes[minute][providerId] = count(ledger.minutes, minute, providerId) + cost;
  ledger.hours[hour][providerId] = count(ledger.hours, hour, providerId) + cost;
  if (cityId) {
    const cityKey = `${day}|${cityId}|${providerId}`;
    ledger.cities[cityKey] = Number(ledger.cities[cityKey] || 0) + cost;
  }
  // Keep ledger small.
  for (const bucket of ["days", "months", "minutes", "hours"]) {
    const keys = Object.keys(ledger[bucket] || {}).sort();
    while (keys.length > 48) {
      delete ledger[bucket][keys.shift()];
    }
  }
  saveLedger(ledger);
  return usageSnapshot()[providerId];
}
