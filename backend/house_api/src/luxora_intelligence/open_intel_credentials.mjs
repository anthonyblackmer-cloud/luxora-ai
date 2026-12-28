/**
 * Server-side credential presence for open intelligence providers.
 * Never returns secret values to logs, dashboards, or concierge payloads.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { OPEN_INTEL_PROVIDERS } from "./open_intel_registry.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../../..");
const RUNTIME_ENV = path.join(REPO, ".local-luxora-server", "runtime-env.json");

function readRuntimeEnv() {
  try {
    if (!fs.existsSync(RUNTIME_ENV)) return {};
    return JSON.parse(fs.readFileSync(RUNTIME_ENV, "utf8"));
  } catch {
    return {};
  }
}

function readSecret(name) {
  const fromProc = String(process.env[name] || "").trim();
  if (fromProc) return fromProc;
  const fileEnv = readRuntimeEnv();
  return String(fileEnv[name] || "").trim();
}

export function credentialPresent(envName) {
  if (!envName) return false;
  return readSecret(envName).length > 0;
}

/** Internal adapter use only. Callers must never log the return value. */
export function readProviderSecret(envName) {
  return readSecret(envName);
}

export function braveBillingAuthorized() {
  const flag = readSecret("BRAVE_SEARCH_FOUNDER_AUTHORIZED").toLowerCase();
  return flag === "true" || flag === "1" || flag === "yes";
}

export function credentialStatus() {
  const providers = {};
  for (const p of Object.values(OPEN_INTEL_PROVIDERS)) {
    providers[p.id] = {
      keyless: p.keyless === true,
      credentialEnv: p.credentialEnv,
      credentialPresent: p.keyless ? true : credentialPresent(p.credentialEnv),
      creditCardRequired: p.creditCardRequired === true,
      active:
        p.id === "brave"
          ? credentialPresent(p.credentialEnv) && braveBillingAuthorized()
          : p.keyless
            ? true
            : credentialPresent(p.credentialEnv),
    };
  }
  return {
    schema: "luxora_open_intel_credentials_v1",
    secretsRedacted: true,
    providers,
  };
}
