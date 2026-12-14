#!/usr/bin/env node
/**
 * Luxora-local Implementation Fidelity gate (mirrors Discipline Sentinel CLI).
 *   node tool/verify_implementation_fidelity.mjs
 *   node tool/verify_implementation_fidelity.mjs --assert-claim "…"
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const REG_PATH = path.join(ROOT, "docs/engineering-memory/AUTHORIZED_OBJECTIVES.json");
const OUTSTANDING_PATH = path.join(ROOT, "docs/engineering-memory/OUTSTANDING_WORK.json");
const CONTRACT_PATH = path.join(
  ROOT,
  "docs/engineering-memory/contracts/implementation_fidelity_operational_truth_v1.json",
);
const REPORT_DIR = path.join(ROOT, "docs/engineering-memory/work/implementation-fidelity");

const ADVANCED = new Set([
  "COMPLETE",
  "OPERATIONAL",
  "VERIFIED",
  "DEPLOYED",
  "complete",
  "operational",
  "verified",
  "deployed",
]);

function readJson(fp, fb = null) {
  try {
    if (!fs.existsSync(fp)) return fb;
    return JSON.parse(fs.readFileSync(fp, "utf8"));
  } catch {
    return fb;
  }
}

function checkEvidence(ev) {
  if (ev.kind === "file_exists") {
    const ok = fs.existsSync(path.join(ROOT, ev.path));
    return { ok, detail: ok ? `exists:${ev.path}` : `MISSING:${ev.path}` };
  }
  if (ev.kind === "explicit_met_flag") {
    return {
      ok: true,
      met: ev.met === true,
      detail: ev.met === true ? `met:${ev.id}` : `UNMET:${ev.id}`,
    };
  }
  return { ok: false, detail: `unknown:${ev.kind}` };
}

function evaluateObjective(obj) {
  const findings = [];
  const status = String(obj.status || "");
  const advanced = ADVANCED.has(status);
  for (const ev of obj.evidenceRequired || []) {
    const r = checkEvidence(ev);
    if (ev.kind === "explicit_met_flag" && advanced && r.met !== true) {
      findings.push(`advanced_status_with_unmet_flag:${ev.id}:${status}`);
    } else if (ev.kind !== "explicit_met_flag" && !r.ok) {
      findings.push(`evidence_failed:${r.detail}`);
    }
  }
  if (
    (status === "COMPLETE" || status === "OPERATIONAL") &&
    obj.originalObjectiveFullySatisfied === false
  ) {
    findings.push("status_complete_but_objective_not_satisfied");
  }
  if (obj.priorFalseCompletion === true) {
    const s = status.toLowerCase();
    if (s === "complete" || s === "operational") {
      findings.push("false_completion_not_reopened");
    }
  }
  return { id: obj.id, status, ok: findings.length === 0, findings };
}

function assertClaim(text) {
  const findings = [];
  const t = String(text || "");
  if (
    /\b(complete|completed|done)\b/i.test(t) &&
    /\b(documented|documentation|source[- ]ready|committed only)\b/i.test(t) &&
    !/\bnot complete\b/i.test(t)
  ) {
    findings.push("unsupported_complete_claim_language");
  }
  if (
    /\b(dayflow|customer[- ]facing|production planner).{0,60}(complete|operational|live)\b/i.test(
      t,
    ) &&
    !/\b(prototype|not cut over|founder[- ]gated|not customer)\b/i.test(t)
  ) {
    findings.push("fidelity_prototype_for_customer_substitution");
  }
  return findings;
}

function selfTest() {
  const fake = evaluateObjective({
    id: "fake",
    status: "COMPLETE",
    evidenceRequired: [
      { kind: "file_exists", path: "DOES_NOT_EXIST_FIDELITY.json" },
    ],
  });
  const honest = evaluateObjective({
    id: "honest",
    status: "reopened",
    priorFalseCompletion: true,
    originalObjectiveFullySatisfied: false,
    evidenceRequired: [{ kind: "explicit_met_flag", id: "cutover", met: false }],
  });
  const claim = assertClaim(
    "Assignment complete — source ready and documented only",
  );
  return {
    allOk:
      fake.ok === false && honest.ok === true && claim.length > 0,
    results: [
      { id: "rejects_complete_without_evidence", ok: !fake.ok },
      { id: "allows_honest_reopened", ok: honest.ok },
      { id: "rejects_documented_complete_claim", ok: claim.length > 0 },
    ],
  };
}

const args = process.argv.slice(2);
if (args[0] === "--assert-claim") {
  const findings = assertClaim(args.slice(1).join(" "));
  const report = { ok: findings.length === 0, findings, claim: args.slice(1).join(" ") };
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.ok ? 0 : 1);
}

const register = readJson(REG_PATH, null);
const outstanding = readJson(OUTSTANDING_PATH, null);
const checks = [];
checks.push({ id: "contract", ok: fs.existsSync(CONTRACT_PATH) });
checks.push({ id: "register", ok: !!register?.objectives });
checks.push({ id: "outstanding", ok: !!outstanding?.entries });

const evals = (register?.objectives || []).map(evaluateObjective);
checks.push({
  id: "objectives",
  ok: evals.every((e) => e.ok),
  detail: evals.filter((e) => !e.ok).map((e) => e.id).join(",") || "all_ok",
});

const reopen = (register?.objectives || []).filter((o) => o.priorFalseCompletion);
for (const o of reopen) {
  const hit = (outstanding?.entries || []).some((e) => e.id === o.id);
  checks.push({ id: `outstanding_${o.id}`, ok: hit });
}

const self = selfTest();
checks.push({ id: "embedded_self_test", ok: self.allOk });

const allPassed = checks.every((c) => c.ok);
const report = {
  schema: "luxora_implementation_fidelity_verify_v1",
  atUtc: new Date().toISOString(),
  allPassed,
  checks,
  objectiveEvals: evals,
  selfTest: self,
};
fs.mkdirSync(REPORT_DIR, { recursive: true });
fs.writeFileSync(
  path.join(REPORT_DIR, "latest_verify.json"),
  JSON.stringify(report, null, 2),
);
console.log(JSON.stringify(report, null, 2));
console.log(allPassed ? "FIDELITY VERIFY OK" : "FIDELITY VERIFY FAILED");
process.exit(allPassed ? 0 : 1);
