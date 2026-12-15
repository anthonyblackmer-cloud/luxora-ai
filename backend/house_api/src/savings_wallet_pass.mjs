/**
 * Luxora Savings — Apple Wallet / Google Wallet offer pass scaffolding.
 * Informational passes only unless merchantAuthorizedCoupon === true AND founder
 * Pass Type ID / Google issuer credentials are configured.
 * Never fabricates barcodes or implies merchant acceptance of Luxora passes.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { isCustomerFacingOffer, normalizeOfferFields } from "./savings_intelligence.mjs";
import { readLiveBundle } from "./ticket_deals_store.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../..");
const WALLET_ROOT = path.join(
  REPO,
  ".local-luxora-server",
  "intelligence",
  "savings",
  "wallet",
);

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

function readJson(fp, fallback) {
  try {
    if (!fs.existsSync(fp)) return fallback;
    return JSON.parse(fs.readFileSync(fp, "utf8"));
  } catch {
    return fallback;
  }
}

export function walletPassConfig() {
  const cfg = readJson(path.join(WALLET_ROOT, "config.json"), {});
  return {
    schema: "luxora_savings_wallet_config_v1",
    apple: {
      passTypeIdentifier: cfg.apple?.passTypeIdentifier || null,
      teamIdentifier: cfg.apple?.teamIdentifier || null,
      organizationName: cfg.apple?.organizationName || "Luxora Travel AI",
      signingCertConfigured: Boolean(
        cfg.apple?.signerCertPath && fs.existsSync(cfg.apple.signerCertPath),
      ),
      wwdrConfigured: Boolean(
        cfg.apple?.wwdrPath && fs.existsSync(cfg.apple.wwdrPath),
      ),
      generationEnabled: Boolean(cfg.apple?.generationEnabled),
      note: "Requires Apple Developer Pass Type ID + signing cert under existing Luxora membership — founder config",
    },
    google: {
      issuerId: cfg.google?.issuerId || null,
      serviceAccountConfigured: Boolean(cfg.google?.serviceAccountPath),
      generationEnabled: Boolean(cfg.google?.generationEnabled),
      paidIssuerRegistrationMayApply: true,
      note: "Google Wallet issuer registration may incur expense — do not enable without founder OK",
    },
    policy: {
      neverFabricateBarcodes: true,
      neverClaimMerchantAcceptsLuxoraPassUnlessConfirmed: true,
      distinguishInformationalVsMerchantAuthorized: true,
    },
  };
}

export function findOfferInCity(cityId, offerId) {
  const bundle = readLiveBundle(cityId);
  if (!bundle) return null;
  const raw = (bundle.deals || []).find((d) => d.id === offerId);
  if (!raw) return null;
  const n = normalizeOfferFields(raw, cityId);
  if (!isCustomerFacingOffer(n)) return null;
  return n;
}

/**
 * Build pass payload (JSON). Signing to .pkpass requires founder Pass Type config.
 */
export function buildAppleWalletPassPayload(offer, { cityId } = {}) {
  const cfg = walletPassConfig();
  const merchantAuthorized = offer.merchantAuthorizedCoupon === true;
  const serial = `luxora-${offer.id}`.slice(0, 64);
  const passType = merchantAuthorized ? "coupon" : "generic";
  return {
    schema: "luxora_apple_wallet_pass_payload_v1",
    readyToSign: Boolean(
      cfg.apple.passTypeIdentifier &&
        cfg.apple.teamIdentifier &&
        cfg.apple.signingCertConfigured &&
        cfg.apple.generationEnabled,
    ),
    founderConfigRequired: !cfg.apple.generationEnabled,
    passClass: passType,
    merchantAuthorizedRedeemable: merchantAuthorized,
    informationalOnly: !merchantAuthorized,
    disclaimer: merchantAuthorized
      ? "Merchant-authorized coupon materials — redeem per official instructions."
      : "Informational Luxora offer pass — not a merchant-issued coupon unless explicitly authorized. Present official redemption link at the venue.",
    passJson: {
      formatVersion: 1,
      passTypeIdentifier: cfg.apple.passTypeIdentifier || "pass.com.luxora.offer.PENDING",
      serialNumber: serial,
      teamIdentifier: cfg.apple.teamIdentifier || "PENDING",
      organizationName: cfg.apple.organizationName,
      description: offer.title || "Luxora verified offer",
      logoText: "Luxora",
      expirationDate: offer.expiresAt || undefined,
      [passType]: {
        primaryFields: [
          {
            key: "offer",
            label: "Offer",
            value: offer.title || "Verified offer",
          },
        ],
        secondaryFields: [
          {
            key: "merchant",
            label: "Merchant",
            value: offer.merchant || offer.supportingSource || "Merchant",
          },
          ...(offer.promoCode
            ? [
                {
                  key: "code",
                  label: "Code",
                  value: offer.promoCode,
                },
              ]
            : []),
        ],
        auxiliaryFields: [
          ...(offer.eligibility
            ? [
                {
                  key: "eligibility",
                  label: "Eligibility",
                  value: offer.eligibility,
                },
              ]
            : []),
          ...(offer.expiresAt
            ? [
                {
                  key: "expires",
                  label: "Expires",
                  value: String(offer.expiresAt).slice(0, 10),
                },
              ]
            : []),
        ],
        backFields: [
          {
            key: "disclaimer",
            label: "Important",
            value: merchantAuthorized
              ? "Merchant-authorized distribution via Luxora. Confirm terms with the merchant."
              : "This is an informational Luxora offer summary. It is not a merchant-issued coupon unless the merchant authorized Luxora to distribute one. Use the official redemption link.",
          },
          ...(offer.redemptionUrl || offer.sourceUrl
            ? [
                {
                  key: "redeem",
                  label: "Official redemption",
                  value: offer.redemptionUrl || offer.sourceUrl,
                },
              ]
            : []),
          ...(offer.restrictionsNote || offer.blackoutDates
            ? [
                {
                  key: "restrictions",
                  label: "Restrictions",
                  value: String(
                    offer.restrictionsNote ||
                      `Blackouts: ${offer.blackoutDates}`,
                  ).slice(0, 500),
                },
              ]
            : []),
        ],
      },
      barcodes: offer.barcodePayload && merchantAuthorized
        ? [
            {
              format: "PKBarcodeFormatQR",
              message: String(offer.barcodePayload),
              messageEncoding: "iso-8859-1",
            },
          ]
        : undefined,
    },
    cityId: cityId || offer.cityId || null,
    offerId: offer.id,
    generatedAtUtc: new Date().toISOString(),
  };
}

export function buildGoogleWalletOfferPayload(offer, { cityId } = {}) {
  const cfg = walletPassConfig();
  const merchantAuthorized = offer.merchantAuthorizedCoupon === true;
  return {
    schema: "luxora_google_wallet_offer_payload_v1",
    readyToIssue: Boolean(
      cfg.google.issuerId &&
        cfg.google.serviceAccountConfigured &&
        cfg.google.generationEnabled,
    ),
    founderConfigRequired: !cfg.google.generationEnabled,
    expenseNote: cfg.google.note,
    merchantAuthorizedRedeemable: merchantAuthorized,
    informationalOnly: !merchantAuthorized,
    disclaimer: merchantAuthorized
      ? "Merchant-authorized offer object — redeem per official instructions."
      : "Informational Luxora offer — not a merchant-issued coupon unless authorized.",
    offerObject: {
      id: `${cfg.google.issuerId || "ISSUER_PENDING"}.luxora.${offer.id}`,
      classId: `${cfg.google.issuerId || "ISSUER_PENDING"}.luxora_offers`,
      state: "ACTIVE",
      barcode:
        offer.barcodePayload && merchantAuthorized
          ? { type: "QR_CODE", value: String(offer.barcodePayload) }
          : undefined,
      redeemLink: offer.redemptionUrl || offer.sourceUrl || undefined,
      textModulesData: [
        { header: "Offer", body: offer.title || "Verified offer" },
        {
          header: "Merchant",
          body: offer.merchant || offer.supportingSource || "Merchant",
        },
        {
          header: "Notice",
          body: merchantAuthorized
            ? "Merchant-authorized via Luxora."
            : "Informational summary — use official redemption link.",
        },
      ],
      validTimeInterval: offer.expiresAt
        ? { end: { date: offer.expiresAt } }
        : undefined,
    },
    cityId: cityId || offer.cityId || null,
    offerId: offer.id,
    generatedAtUtc: new Date().toISOString(),
  };
}

export function recordWalletTelemetry(event) {
  ensureDir(WALLET_ROOT);
  const fp = path.join(WALLET_ROOT, "telemetry.jsonl");
  fs.appendFileSync(
    fp,
    `${JSON.stringify({
      atUtc: new Date().toISOString(),
      id: crypto.randomBytes(4).toString("hex"),
      ...event,
      privacy: { noPii: true },
    })}\n`,
  );
}

export function walletFounderSetupInstructions() {
  return {
    schema: "luxora_wallet_founder_setup_v1",
    apple: [
      "Apple Developer (existing Luxora membership) → Certificates, Identifiers & Profiles → Identifiers → Pass Type IDs → register e.g. pass.com.luxora.offer",
      "Create Pass Type ID certificate; export .p12; place paths in .local-luxora-server/intelligence/savings/wallet/config.json (gitignored secrets)",
      "Download Apple WWDR intermediate; set wwdrPath",
      "Set apple.generationEnabled=true only after certs verified",
      "House will then sign .pkpass; until then clients receive informational payload + official redemption link",
    ],
    google: [
      "Google Wallet API issuer registration (may involve Google review / possible fees — founder OK required before paid steps)",
      "Create service account with Wallet API access; store path in wallet/config.json",
      "Set issuerId + google.generationEnabled=true only after founder authorization",
      "Do not enable without expense approval",
    ],
    configExamplePath: path.join(WALLET_ROOT, "config.json.example"),
  };
}

export function ensureWalletConfigExample() {
  ensureDir(WALLET_ROOT);
  const example = path.join(WALLET_ROOT, "config.json.example");
  if (!fs.existsSync(example)) {
    fs.writeFileSync(
      example,
      `${JSON.stringify(
        {
          apple: {
            passTypeIdentifier: "pass.com.luxora.offer",
            teamIdentifier: "YOUR_TEAM_ID",
            organizationName: "Luxora Travel AI",
            signerCertPath: "GITIGNORED_PATH/pass.p12",
            signerPasswordEnv: "LUXORA_PASS_P12_PASSWORD",
            wwdrPath: "GITIGNORED_PATH/wwdr.pem",
            generationEnabled: false,
          },
          google: {
            issuerId: null,
            serviceAccountPath: null,
            generationEnabled: false,
          },
        },
        null,
        2,
      )}\n`,
    );
  }
}
