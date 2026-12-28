/**
 * Per-image commercial-license gate for Luxora photography.
 * Uncertain, NC, ND, merchant, and third-party restricted files are rejected.
 */

const ALLOWED = new Set([
  "cc0",
  "pdm",
  "pd",
  "publicdomain",
  "public domain",
  "cc-zero",
  "cc zero",
  "by",
  "cc-by",
  "cc by",
  "by-sa",
  "cc-by-sa",
  "cc by-sa",
  "unsplash_api",
  "pexels_api",
  "nps_public_domain",
  "smithsonian_cc0",
]);

const REJECT_TOKENS = [
  "nc",
  "nd",
  "noncommercial",
  "non-commercial",
  "noderiv",
  "no derivatives",
  "all rights reserved",
  "copyrighted",
  "fair use",
  "permission required",
  "unknown",
];

function norm(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[_/]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeLicenseId(raw) {
  const s = norm(raw)
    .replace(/^creative commons\s+/, "")
    .replace(/^cc\s+/, "cc-");
  if (!s) return "";
  if (s.includes("cc0") || s.includes("cc-zero") || s === "zero") return "cc0";
  if (s.includes("pdm") || s === "pd" || s.includes("public domain")) return "pdm";
  if (s.includes("by-nc") || s.includes("by nc") || /\bnc\b/.test(s)) return "nc";
  if (s.includes("by-nd") || s.includes("by nd") || /\bnd\b/.test(s)) return "nd";
  if (s.includes("by-sa") || s.includes("by sa")) return "by-sa";
  if (/\bby\b/.test(s) && !s.includes("by-sa")) return "by";
  if (s.includes("unsplash")) return "unsplash_api";
  if (s.includes("pexels")) return "pexels_api";
  if (s.includes("nps") || s.includes("u.s. government") || s.includes("us government")) {
    return "nps_public_domain";
  }
  if (s.includes("smithsonian") && s.includes("cc0")) return "smithsonian_cc0";
  return s;
}

export function licenseDecision({
  license,
  licenseUrl = "",
  copyrighted = null,
  restrictions = "",
  source = "",
} = {}) {
  const blob = `${license || ""} ${licenseUrl || ""} ${restrictions || ""} ${source || ""}`;
  const id = normalizeLicenseId(license || licenseUrl);
  const lower = norm(blob);

  if (/\bnc\b|noncommercial|non-commercial|by-nc/.test(lower)) {
    return { ok: false, reason: "rejected_license_nc", licenseId: id || null };
  }
  if (/\bnd\b|noderiv|no derivatives|by-nd/.test(lower)) {
    return { ok: false, reason: "rejected_license_nd", licenseId: id || null };
  }

  if (copyrighted === true && !["cc0", "pdm", "nps_public_domain", "smithsonian_cc0"].includes(id)) {
    if (!ALLOWED.has(id)) {
      return { ok: false, reason: "copyrighted_without_commercial_license", licenseId: id || null };
    }
  }

  for (const tok of REJECT_TOKENS) {
    if (tok === "nc" || tok === "nd") {
      const re = tok === "nc" ? /\bnc\b|noncommercial|non-commercial/ : /\bnd\b|noderiv/;
      if (re.test(lower) && !ALLOWED.has(id)) {
        return { ok: false, reason: `rejected_license_${tok}`, licenseId: id || null };
      }
      continue;
    }
    if (lower.includes(tok) && !ALLOWED.has(id) && id !== "by" && id !== "by-sa") {
      return { ok: false, reason: `rejected_license_${tok.replace(/\s+/g, "_")}`, licenseId: id || null };
    }
  }

  if (ALLOWED.has(id) || ALLOWED.has(norm(license))) {
    const shareAlike = id === "by-sa";
    const attributionRequired = !["cc0", "pdm", "smithsonian_cc0"].includes(id);
    return {
      ok: true,
      licenseId: id,
      commercialUse: true,
      attributionRequired: id === "nps_public_domain" ? true : attributionRequired,
      shareAlike,
      redistribution: shareAlike ? "allowed_with_sharealike_and_attribution" : "allowed_with_license_terms",
    };
  }

  return { ok: false, reason: "uncertain_or_unsupported_license", licenseId: id || null };
}

export function npsAssetDecision(asset = {}) {
  const constraint = String(
    asset.ConstraintsInformation?.Constraint || asset.constraint || asset.copyright || "",
  );
  const granting = String(
    asset.ConstraintsInformation?.GrantingRights || asset.grantingRights || "",
  );
  const copyright = String(asset.Copyright || asset.copyright || asset.credit || "");
  const blob = `${constraint} ${granting} ${copyright}`.toLowerCase();
  if (/permission must be secured|all rights reserved|copyrighted/.test(blob) && !/public domain/.test(blob)) {
    return { ok: false, reason: "nps_third_party_or_restricted" };
  }
  if (/public domain|nps photo|national park service|courtesy/.test(blob) || /full/i.test(granting)) {
    return licenseDecision({
      license: "nps_public_domain",
      restrictions: blob,
      source: "nps",
    });
  }
  return { ok: false, reason: "nps_license_uncertain" };
}
