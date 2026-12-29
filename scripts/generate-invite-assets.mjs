#!/usr/bin/env node
/**
 * One-time local script: generate wedding invitation artwork with Gemini
 * and save static files under public/invites/midnight.
 *
 * Usage:
 *   node scripts/generate-invite-assets.mjs
 *   node scripts/generate-invite-assets.mjs --only=cover-backdrop
 *   node scripts/generate-invite-assets.mjs --force
 *
 * GEMINI_API_KEY is read from .env and is never sent to the browser.
 */

import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = join(ROOT, "public", "invites", "midnight");
const MODEL = "gemini-nano-banana-3";
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

const STYLE =
  "Fine-art wedding stationery illustration, midnight navy #0b1c33 and deep ink blue, champagne gold #d4b483, warm ivory accents, soft candlelight, elegant South Asian Muslim wedding aesthetic without copying any existing invitation brand. Photoreal-painterly, rich texture, no logos, no watermarks, no signatures, no readable text, no letters, no numbers, no calligraphy that forms words.";

const ASSETS = [
  {
    id: "cover-backdrop",
    file: "cover-backdrop.png",
    aspectRatio: "9:16",
    imageSize: "2K",
    background: "OPAQUE",
    prompt: `${STYLE} Vertical invitation cover background. A tall closed midnight-navy envelope or invitation card filling the frame, thin champagne foil border, subtle crescent moon and tiny stars, deep velvet navy paper grain. Keep the center mostly dark and uncluttered so ivory lettering can sit on top. No palace doors, no architecture, no people.`,
  },
  {
    id: "seal",
    file: "seal.png",
    aspectRatio: "1:1",
    imageSize: "1K",
    background: "TRANSPARENT",
    prompt: `${STYLE} Isolated round wax seal in champagne gold, embossed geometric star pattern with a tiny crescent, slightly metallic, photographed from above, centered, generous empty space around the seal. Transparent background. No initials, no letters.`,
  },
  {
    id: "hero-backdrop",
    file: "hero-backdrop.png",
    aspectRatio: "9:16",
    imageSize: "2K",
    background: "OPAQUE",
    prompt: `${STYLE} Vertical hero background: midnight navy night sky over a quiet moonlit garden path lined with ivory roses and champagne fairy lights. Darker at the top and bottom so names can overlay. No palace, no doors, no people, no text.`,
  },
  {
    id: "letter-paper",
    file: "letter-paper.png",
    aspectRatio: "3:4",
    imageSize: "2K",
    background: "OPAQUE",
    prompt: `${STYLE} Close-up of aged ivory handmade paper texture for a wedding letter, faint champagne fibers, very subtle midnight-navy vignette at the edges, flat even lighting, empty writing space, no lines, no watermarks, no text.`,
  },
  {
    id: "letter-border",
    file: "letter-border.png",
    aspectRatio: "3:4",
    imageSize: "2K",
    background: "TRANSPARENT",
    prompt: `${STYLE} Decorative rectangular frame only: thin champagne gold line border with small ivory roses and navy leaves in the corners, fully transparent interior and transparent outer margin. Clean empty center, no glitter, no speckles, no dust. Portrait orientation. No text, no center artwork.`,
  },
  {
    id: "family-scene",
    file: "family-scene.png",
    aspectRatio: "9:16",
    imageSize: "2K",
    background: "OPAQUE",
    prompt: `${STYLE} Vertical midnight-navy festive scene: draped champagne silk, hanging lanterns, clustered ivory florals along the sides, a quieter darker center for family names. No people, no palace, no readable banners.`,
  },
  {
    id: "event-frame",
    file: "event-frame.png",
    aspectRatio: "3:4",
    imageSize: "2K",
    background: "TRANSPARENT",
    prompt: `${STYLE} Ornate portrait event-card frame: champagne filigree and midnight-navy floral corners, empty clean dark navy center for event details, no glitter, no speckles, transparent outside the frame. No text.`,
  },
  {
    id: "countdown-backdrop",
    file: "countdown-backdrop.png",
    aspectRatio: "16:9",
    imageSize: "1K",
    background: "OPAQUE",
    prompt: `${STYLE} Wide banner background: midnight navy with scattered champagne stars, soft bokeh lights, tiny ivory blossoms along the lower edge, dark enough for a countdown overlay. No numbers, no text.`,
  },
  {
    id: "closing-scene",
    file: "closing-scene.png",
    aspectRatio: "9:16",
    imageSize: "2K",
    background: "OPAQUE",
    prompt: `${STYLE} Vertical closing scene: two champagne-gold wedding rings resting on navy velvet beside ivory roses, moonlight, darker upper area for a closing dua. No names, no engraving letters, no people.`,
  },
  {
    id: "divider",
    file: "divider.png",
    aspectRatio: "16:9",
    imageSize: "1K",
    background: "TRANSPARENT",
    prompt: `${STYLE} Horizontal ornamental divider: a slim champagne gold line with a tiny central crescent and two small ivory roses, transparent background, isolated ornament, no text.`,
  },
  {
    id: "corner-flourish",
    file: "corner-flourish.png",
    aspectRatio: "1:1",
    imageSize: "1K",
    background: "TRANSPARENT",
    prompt: `${STYLE} Single L-shaped corner flourish for the top-left of a card: champagne gold filigree, one ivory rose and navy leaves, transparent background, ornament only, no text.`,
  },
  {
    id: "gate-pair",
    file: "gate-pair.png",
    aspectRatio: "9:16",
    imageSize: "2K",
    background: "OPAQUE",
    prompt: `${STYLE} Front-facing closed ceremonial double gate filling the entire vertical frame, two matching midnight-navy wooden leaves meeting at a perfectly centered vertical champagne-gold seam. Thin champagne inlay, delicate ivory rose and navy-leaf carving along the outer edges, quiet darker center panels so lettering can overlay later. Soft candlelight, rich velvet navy grain. No palace architecture, no mirrors, no lanterns, no medallion, no people, no text. The left leaf occupies the left half and the right leaf occupies the right half.`,
  },
];

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return;
  const raw = readFileSync(filePath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env) || process.env[key] === "") {
      process.env[key] = value;
    }
  }
}

function parseArgs(argv) {
  const only = argv.find((arg) => arg.startsWith("--only="))?.slice("--only=".length);
  return {
    force: argv.includes("--force"),
    only: only ? only.split(",").map((item) => item.trim()).filter(Boolean) : null,
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extensionFor(mimeType) {
  if (mimeType === "image/jpeg") return "jpg";
  if (mimeType === "image/webp") return "webp";
  return "png";
}

function extractImage(payload) {
  const parts = payload?.candidates?.[0]?.content?.parts ?? [];
  for (const part of parts) {
    const inline = part.inlineData ?? part.inline_data;
    if (inline?.data) {
      return {
        mimeType: inline.mimeType ?? inline.mime_type ?? "image/png",
        data: inline.data,
      };
    }
  }
  return null;
}

async function generateAsset(apiKey, asset) {
  const body = {
    contents: [{ role: "user", parts: [{ text: asset.prompt }] }],
    generationConfig: {
      responseModalities: ["TEXT", "IMAGE"],
      imageConfig: {
        aspectRatio: asset.aspectRatio,
        imageSize: asset.imageSize,
        background: asset.background,
      },
    },
  };

  let lastError = "Unknown error";
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(body),
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      lastError = payload?.error?.message || `HTTP ${response.status}`;
      if (response.status === 429 || response.status >= 500) {
        await sleep(attempt * 4000);
        continue;
      }
      throw new Error(`${asset.id}: ${lastError}`);
    }

    const image = extractImage(payload);
    if (!image) {
      lastError = "Gemini returned no image data";
      await sleep(attempt * 2000);
      continue;
    }

    const ext = extensionFor(image.mimeType);
    const fileName = asset.file.replace(/\.[^.]+$/, `.${ext}`);
    const outPath = join(OUT_DIR, fileName);
    writeFileSync(outPath, Buffer.from(image.data, "base64"));
    return { fileName, mimeType: image.mimeType, bytes: Buffer.from(image.data, "base64").length };
  }

  throw new Error(`${asset.id}: ${lastError}`);
}

async function splitGatePair() {
  const source =
    ["gate-pair.jpg", "gate-pair.png", "gate-pair.webp"]
      .map((name) => join(OUT_DIR, name))
      .find((path) => existsSync(path)) ?? null;
  if (!source) {
    if (existsSync(join(OUT_DIR, "gate-left.jpg")) && existsSync(join(OUT_DIR, "gate-right.jpg"))) {
      return;
    }
    throw new Error("gate-pair: source image is missing, so the gate leaves cannot be split");
  }

  const sourceBuffer = readFileSync(source);
  const image = sharp(sourceBuffer);
  const meta = await image.metadata();
  const width = meta.width ?? 0;
  const height = meta.height ?? 0;
  if (width < 2 || height < 2) {
    throw new Error("gate-pair: generated image is too small to split");
  }

  const half = Math.floor(width / 2);
  await sharp(sourceBuffer)
    .extract({ left: 0, top: 0, width: half, height })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(join(OUT_DIR, "gate-left.jpg"));
  await sharp(sourceBuffer)
    .extract({ left: width - half, top: 0, width: half, height })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(join(OUT_DIR, "gate-right.jpg"));
  const compressedPair = await sharp(sourceBuffer).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  if (source !== join(OUT_DIR, "gate-pair.jpg")) unlinkSync(source);
  writeFileSync(join(OUT_DIR, "gate-pair.jpg"), compressedPair);
  console.log("split gate-pair into gate-left.jpg and gate-right.jpg");
}

async function main() {
  loadEnvFile(join(ROOT, ".env"));
  loadEnvFile(join(ROOT, ".env.local"));

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.error("GEMINI_API_KEY is missing. Add it to .env before generating assets.");
    process.exit(1);
  }

  const { force, only } = parseArgs(process.argv.slice(2));
  const selected = only
    ? ASSETS.filter((asset) => only.includes(asset.id) || only.includes(asset.file))
    : ASSETS;

  if (selected.length === 0) {
    console.error("No matching assets. Use --only with an asset id such as cover-backdrop.");
    process.exit(1);
  }

  mkdirSync(OUT_DIR, { recursive: true });

  for (const asset of selected) {
    const stem = asset.file.replace(/\.[^.]+$/, "");
    const existing =
      existsSync(join(OUT_DIR, `${stem}.png`)) ||
      existsSync(join(OUT_DIR, `${stem}.jpg`)) ||
      existsSync(join(OUT_DIR, `${stem}.webp`)) ||
      (asset.id === "gate-pair" &&
        existsSync(join(OUT_DIR, "gate-left.jpg")) &&
        existsSync(join(OUT_DIR, "gate-right.jpg")));
    if (!force && existing) {
      console.log(`skip ${asset.id} (already exists)`);
      if (asset.id === "gate-pair") await splitGatePair();
      continue;
    }

    console.log(`generating ${asset.id}...`);
    const result = await generateAsset(apiKey, asset);
    console.log(`saved ${result.fileName} (${Math.round(result.bytes / 1024)} KB, ${result.mimeType})`);
    if (asset.id === "gate-pair") await splitGatePair();
    await sleep(1500);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
