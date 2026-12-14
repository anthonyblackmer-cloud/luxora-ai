/**
 * Start Luxora house API on :8091 (Discipline owns :8080).
 * Secrets: .local-luxora-server/runtime-env.json and/or process env OPENAI_API_KEY.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const localRoot = path.join(repoRoot, ".local-luxora-server");
const apiDir = path.join(repoRoot, "backend", "house_api");
const exampleEnv = path.join(localRoot, "runtime-env.json.example");
const runtimePath = path.join(localRoot, "runtime-env.json");

mkdirSync(localRoot, { recursive: true });

if (!existsSync(runtimePath)) {
  const template = {
    PORT: "8091",
    OPENAI_API_KEY: "",
    OPENAI_MODEL: "gpt-4o-mini",
    LUXORA_HOUSE_API_TOKEN: "",
  };
  writeFileSync(runtimePath, `${JSON.stringify(template, null, 2)}\n`);
  writeFileSync(exampleEnv, `${JSON.stringify(template, null, 2)}\n`);
  console.log(`Created ${runtimePath} — set OPENAI_API_KEY (or rely on process env).`);
}

const env = { ...process.env };
if (existsSync(runtimePath)) {
  const fileEnv = JSON.parse(readFileSync(runtimePath, "utf8"));
  for (const [k, v] of Object.entries(fileEnv)) {
    if (v == null || String(v).trim() === "") continue;
    if (!String(env[k] || "").trim()) env[k] = String(v);
  }
}
env.PORT = env.PORT || "8091";

if (!String(env.OPENAI_API_KEY || "").trim()) {
  console.warn(
    "[luxora-house-api] WARNING: OPENAI_API_KEY empty — /health will work; Concierge returns 503 until set.",
  );
}

const child = spawn(process.execPath, ["src/server.mjs"], {
  cwd: apiDir,
  env,
  stdio: "inherit",
});

child.on("exit", (code) => {
  process.exit(code ?? 1);
});
