/**
 * Bounded JSONL growth: rotate verbose ledgers without deleting research knowledge.
 * Archives trimmed lines to sibling `.archive.jsonl` (append-only).
 */
import fs from "node:fs";
import path from "node:path";

export function appendJsonlWithRetention(
  fp,
  row,
  { maxLines = 40_000, archiveMaxLines = 200_000 } = {},
) {
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  const line = `${JSON.stringify(row)}\n`;
  fs.appendFileSync(fp, line);
  if (!fs.existsSync(fp)) return row;
  const lines = fs.readFileSync(fp, "utf8").split(/\r?\n/).filter(Boolean);
  if (lines.length <= maxLines) return row;

  const overflow = lines.slice(0, lines.length - maxLines);
  const keep = lines.slice(-maxLines);
  fs.writeFileSync(fp, `${keep.join("\n")}\n`);

  const archive = `${fp}.archive.jsonl`;
  if (overflow.length) {
    let archiveBody = overflow.map((l) => `${l}\n`).join("");
    if (fs.existsSync(archive)) {
      const existing = fs.readFileSync(archive, "utf8").split(/\r?\n/).filter(Boolean);
      const merged = existing.concat(overflow);
      if (merged.length > archiveMaxLines) {
        const trim = merged.slice(-archiveMaxLines);
        archiveBody = `${trim.join("\n")}\n`;
      } else {
        archiveBody = `${merged.join("\n")}\n`;
      }
    }
    fs.writeFileSync(archive, archiveBody);
  }
  return row;
}