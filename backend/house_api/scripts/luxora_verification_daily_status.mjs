#!/usr/bin/env node
/**
 * Customer-ready knowledge status for founder glance (not attempt counts).
 * Writes docs/engineering-memory/luxora-verification-daily-status.json
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { listExperiences } from "../src/luxora_intelligence/knowledge_store.mjs";
import { researchEligibleCityIds } from "../src/luxora_intelligence/destination_registry.mjs";
import { globalVerificationBacklogMode } from "../src/luxora_intelligence/conversion_audit.mjs";
import { hasRecoverableNewEvidence } from "../src/luxora_intelligence/verification_policy.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(__dirname, "../../..");
const INTELLIGENCE_ROOT = path.join(repo, ".local-luxora-server/intelligence");
const THROUGHPUT = path.join(INTELLIGENCE_ROOT, "verification/throughput.jsonl");
const OVERNIGHT = path.join(INTELLIGENCE_ROOT, "verification/overnight_status.json");
const outPath = path.join(repo, "docs/engineering-memory/luxora-verification-daily-status.json");

function readJsonlTail(file, maxLines = 4000) {
  if (!fs.existsSync(file)) return [];
  const lines = fs.readFileSync(file, "utf8").trim().split("\n").filter(Boolean);
  return lines.slice(-maxLines).map((l) => {
    try {
      return JSON.parse(l);
    } catch {
      return null;
    }
  }).filter(Boolean);
}

function countExperiences() {
  let itineraryReady = 0;
  let awaiting = 0;
  let isolated = 0;
  let isolatedRecoverable = 0;
  let rejected = 0;
  for (const cityId of researchEligibleCityIds()) {
    for (const e of listExperiences(cityId)) {
      if (e.rejected || e.status === "rejected") {
        rejected += 1;
        continue;
      }
      if (e.itineraryReady || e.operationalFactsVerified) {
        itineraryReady += 1;
        continue;
      }
      if (e.verificationIsolated) {
        isolated += 1;
        if (hasRecoverableNewEvidence(e)) isolatedRecoverable += 1;
        continue;
      }
      awaiting += 1;
    }
  }
  return { itineraryReady, awaiting, isolated, isolatedRecoverable, rejected };
}

const now = Date.now();
const dayAgo = now - 24 * 3600 * 1000;
const ledger = readJsonlTail(THROUGHPUT);
const verified24h = ledger
  .filter((r) => Date.parse(r.atUtc) >= dayAgo)
  .reduce((s, r) => s + (Number(r.verified) || 0), 0);

spawnSync(process.execPath, [path.join(__dirname, "luxora_research_inventory_audit.mjs")], {
  cwd: path.join(__dirname, ".."),
  stdio: "ignore",
});

const inventoryPath = path.join(repo, "docs/engineering-memory/luxora-research-inventory-latest.json");
const inventory = fs.existsSync(inventoryPath)
  ? JSON.parse(fs.readFileSync(inventoryPath, "utf8"))
  : null;

const experienceCounts = countExperiences();
const overnight = fs.existsSync(OVERNIGHT)
  ? JSON.parse(fs.readFileSync(OVERNIGHT, "utf8"))
  : null;

const status = {
  schema: "luxora_verification_daily_status_v1",
  atUtc: new Date().toISOString(),
  customerReady: {
    itineraryReady: inventory?.knowledgeTotals?.itineraryReady ?? experienceCounts.itineraryReady,
    verifiedLast24h: verified24h,
    awaitingCorroboration:
      inventory?.knowledgeTotals?.awaitingCorroboration ?? experienceCounts.awaiting,
  },
  backlog: globalVerificationBacklogMode(),
  isolatedRecords: {
    count: experienceCounts.isolated,
    recoverableWithNewEvidence: experienceCounts.isolatedRecoverable,
  },
  experienceRollup: experienceCounts,
  overnight: overnight
    ? {
        startedAtUtc: overnight.startedAtUtc,
        lastBatch: overnight.lastBatch ?? null,
        batchCount: (overnight.batches || []).length,
      }
    : null,
  operationalFailures: [],
};

const latestPassPath = path.join(INTELLIGENCE_ROOT, "verification/throughput_latest.json");
if (fs.existsSync(latestPassPath)) {
  const latest = JSON.parse(fs.readFileSync(latestPassPath, "utf8"));
  if (latest.ok === false) status.operationalFailures.push({ kind: "pass_failed", latest });
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, `${JSON.stringify(status, null, 2)}\n`);
console.log(JSON.stringify(status, null, 2));