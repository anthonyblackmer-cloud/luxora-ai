#!/usr/bin/env node
/**
 * Chains verification backlog batches overnight (no discovery). Waits for an in-flight
 * batch PID if --waitPid=NNNN, then runs continuous batches with a single lock.
 */
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const INTELLIGENCE_ROOT = path.resolve(
  path.join(__dirname, "../../../.local-luxora-server/intelligence"),
);
const LOCK = path.join(INTELLIGENCE_ROOT, "verification", "backlog_runner.lock");
const STATUS = path.join(INTELLIGENCE_ROOT, "verification", "overnight_status.json");

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const m = /^--([^=]+)=(.*)$/.exec(a);
    return m ? [m[1], m[2]] : [a.replace(/^--/, ""), true];
  }),
);
const rounds = Math.max(1, Math.min(24, Number(args.rounds) || 8));
const sleepMs = Math.max(8_000, Number(args.sleepMs) || 45_000);
const batchPauseMs = Math.max(15_000, Number(args.batchPauseMs) || 120_000);
const waitPid = Number(args.waitPid) || 0;

function processAlive(pid) {
  if (!pid) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

async function sleep(ms) {
  await new Promise((r) => setTimeout(r, ms));
}

function writeStatus(patch) {
  const prev = fs.existsSync(STATUS)
    ? JSON.parse(fs.readFileSync(STATUS, "utf8"))
    : { schema: "luxora_verification_overnight_v1", batches: [] };
  const next = {
    ...prev,
    ...patch,
    updatedAtUtc: new Date().toISOString(),
  };
  fs.mkdirSync(path.dirname(STATUS), { recursive: true });
  fs.writeFileSync(STATUS, `${JSON.stringify(next, null, 2)}\n`);
}

function acquireLock() {
  fs.mkdirSync(path.dirname(LOCK), { recursive: true });
  if (fs.existsSync(LOCK)) {
    try {
      const row = JSON.parse(fs.readFileSync(LOCK, "utf8"));
      if (row?.pid && processAlive(row.pid)) return false;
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
  try {
    fs.unlinkSync(LOCK);
  } catch {
    /* ok */
  }
}

async function runOneBatch() {
  return new Promise((resolve, reject) => {
    const runner = path.join(__dirname, "luxora_verification_backlog_runner.mjs");
    const child = spawn(
      process.execPath,
      [runner, `--rounds=${rounds}`, `--sleepMs=${sleepMs}`, "--holdLock=false"],
      { cwd: path.join(__dirname, ".."), stdio: ["ignore", "pipe", "pipe"] },
    );
    let out = "";
    child.stdout.on("data", (c) => {
      out += c;
    });
    child.stderr.on("data", (c) => {
      out += c;
    });
    child.on("close", (code) => {
      try {
        const summary = JSON.parse(out.trim().split("\n").pop());
        resolve({ code, summary });
      } catch {
        resolve({ code, summary: null, rawTail: out.slice(-2000) });
      }
    });
    child.on("error", reject);
  });
}

writeStatus({ startedAtUtc: new Date().toISOString(), waitPid, rounds, sleepMs, batchPauseMs });

if (waitPid && processAlive(waitPid)) {
  while (processAlive(waitPid)) {
    await sleep(30_000);
  }
}

process.on("exit", releaseLock);
process.on("SIGINT", () => {
  releaseLock();
  process.exit(0);
});

let batchN = 0;
while (true) {
  if (!acquireLock()) {
    await sleep(60_000);
    continue;
  }
  batchN += 1;
  const { code, summary } = await runOneBatch();
  releaseLock();
  writeStatus({
    lastBatch: {
      n: batchN,
      endedAtUtc: new Date().toISOString(),
      exitCode: code,
      verified: summary?.verified ?? null,
      attempted: summary?.attempted ?? null,
      backlog: summary?.backlog ?? null,
    },
    batches: undefined,
  });
  const prev = JSON.parse(fs.readFileSync(STATUS, "utf8"));
  prev.batches = [...(prev.batches || []).slice(-48), prev.lastBatch];
  fs.writeFileSync(STATUS, `${JSON.stringify(prev, null, 2)}\n`);
  await sleep(batchPauseMs);
}