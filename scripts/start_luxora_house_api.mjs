/**
 * Start Luxora house API on :8091 (Discipline owns :8080).
 * Secrets: .local-luxora-server/runtime-env.json and/or process env OPENAI_API_KEY.
 *
 * Reliability: refuses to spawn a second instance when :8091 already serves a healthy
 * Luxora house API. Do not restart a healthy production service unnecessarily.
 */
import { spawn } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const localRoot = path.join(repoRoot, ".local-luxora-server");
const apiDir = path.join(repoRoot, "backend", "house_api");
const exampleEnv = path.join(localRoot, "runtime-env.json.example");
const runtimePath = path.join(localRoot, "runtime-env.json");
const pidPath = path.join(localRoot, "house_api.pid");
const PORT = Number(process.env.PORT || 8091);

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
env.PORT = env.PORT || String(PORT);

if (!String(env.OPENAI_API_KEY || "").trim()) {
  console.warn(
    "[luxora-house-api] WARNING: OPENAI_API_KEY empty — /health will work; Concierge returns 503 until set.",
  );
}

function probeHealth(port = Number(env.PORT || PORT)) {
  return new Promise((resolve) => {
    const req = http.get(
      { host: "127.0.0.1", port, path: "/health", timeout: 2500 },
      (res) => {
        let body = "";
        res.setEncoding("utf8");
        res.on("data", (c) => {
          body += c;
        });
        res.on("end", () => {
          try {
            const j = JSON.parse(body);
            resolve({
              ok: res.statusCode === 200 && j?.ok === true,
              service: j?.service || null,
              pid: j?.pid || null,
            });
          } catch {
            resolve({ ok: false, service: null, pid: null });
          }
        });
      },
    );
    req.on("error", () => resolve({ ok: false, service: null, pid: null }));
    req.on("timeout", () => {
      req.destroy();
      resolve({ ok: false, service: null, pid: null });
    });
  });
}

const force = process.argv.includes("--force");
const health = await probeHealth();
if (health.ok && health.service === "luxora-house-api" && !force) {
  console.log(
    `[luxora-house-api] already healthy on :${env.PORT} pid=${health.pid || "?"} — refusing duplicate start (pass --force to override)`,
  );
  process.exit(0);
}

const child = spawn(process.execPath, ["src/server.mjs"], {
  cwd: apiDir,
  env,
  stdio: "inherit",
});

try {
  writeFileSync(
    pidPath,
    JSON.stringify(
      {
        pid: child.pid,
        port: Number(env.PORT || PORT),
        startedAt: new Date().toISOString(),
      },
      null,
      2,
    ),
  );
} catch {
  /* non-fatal */
}

child.on("exit", (code) => {
  try {
    if (existsSync(pidPath)) {
      const cur = JSON.parse(readFileSync(pidPath, "utf8"));
      if (cur.pid === child.pid) writeFileSync(pidPath, "");
    }
  } catch {
    /* ignore */
  }
  process.exit(code ?? 1);
});
