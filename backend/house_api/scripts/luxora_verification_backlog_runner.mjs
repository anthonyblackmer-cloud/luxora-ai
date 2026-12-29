#!/usr/bin/env node
/**
 * Backlog-first verification runner (no new discovery). Uses existing source cache + standards.
 * Usage: node scripts/luxora_verification_backlog_runner.mjs [--rounds=12] [--sleepMs=45000] [--holdLock=true]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runVerificationPass } from "../src/luxora_intelligence/verification_pass.mjs";
import { globalVerificationBacklogMode } from "../src/luxora_intelligence/conversion_audit.mjs";
import { researchEligibleCityIds } from "../src/luxora_intelligence/destination_registry.mjs";
import { persistPlacesOverlayAsync } from "../src/luxora_intelligence/knowledge_bridge.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCK = path.resolve(
  __dirname,
  "../../../.local-luxora-server/intelligence/verification/backlog_runner.lock",
);

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const m = /^--([^=]+)=(.*)$/.exec(a);
    return m ? [m[1], m[2]] : [a.replace(/^--/, ""), true];
  }),
);
const rounds = Math.max(1, Math.min(48, Number(args.rounds) || 12));
const sleepMs = Math.max(5_000, Number(args.sleepMs) || 45_000);
const holdLock = args.holdLock !== false && args.holdLock !== "false";

function processAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function acquireLock() {
  if (!holdLock) return true;
  fs.mkdirSync(path.dirname(LOCK), { recursive: true });
  if (fs.existsSync(LOCK)) {
    try {
      const row = JSON.parse(fs.readFileSync(LOCK, "utf8"));
      if (row?.pid && processAlive(row.pid) && row.pid !== process.pid) return false;
    } catch {
      /* stale */
    }
  }
  fs.writeFileSync(
    LOCK,
    JSON.stringify({ pid: process.pid, atUtc: new Date().toISOString() }, null, 2),
  );
  return true;
}

function releaseLock() {
  if (!holdLock) return;
  try {
    fs.unlinkSync(LOCK);
  } catch {
    /* ok */
  }
}

if (!acquireLock()) {
  console.log(JSON.stringify({ ok: false, reason: "backlog_runner_lock_held" }));
  process.exit(0);
}
process.on("exit", releaseLock);

const started = new Date().toISOString();
const summary = { started, rounds, passes: [], verified: 0, attempted: 0 };

for (let r = 0; r < rounds; r += 1) {
  const cities = researchEligibleCityIds();
  for (const cityId of cities) {
    const result = await runVerificationPass({ cityId, researchBusy: false });
    summary.passes.push({
      round: r + 1,
      cityId,
      attempted: result.attempted || 0,
      verified: result.verified || 0,
      ok: result.ok,
      reason: result.reason || null,
    });
    summary.verified += Number(result.verified) || 0;
    summary.attempted += Number(result.attempted) || 0;
  }
  if (r < rounds - 1) await new Promise((resolve) => setTimeout(resolve, sleepMs));
}

let overlay = null;
try {
  overlay = await persistPlacesOverlayAsync({ force: true });
} catch {
  overlay = null;
}

summary.ended = new Date().toISOString();
summary.backlog = globalVerificationBacklogMode();
summary.overlay = {
  placeCount: overlay?.overlay?.placeCount ?? null,
  atUtc: overlay?.overlay?.atUtc ?? null,
};
console.log(JSON.stringify(summary, null, 2));