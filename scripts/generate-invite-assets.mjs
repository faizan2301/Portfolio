#!/usr/bin/env node
/**
 * One-time local script: generate wedding invitation artwork with Gemini
 * and save static files under public/invites/<theme>.
 *
 * Usage:
 *   node scripts/generate-invite-assets.mjs
 *   node scripts/generate-invite-assets.mjs --theme=ivory
 *   node scripts/generate-invite-assets.mjs --theme=lantern
 *   node scripts/generate-invite-assets.mjs --theme=lantern --only=cover-backdrop
 *   node scripts/generate-invite-assets.mjs --force
 *
 * GEMINI_API_KEY is read from .env and is never sent to the browser.
 */

import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MODEL = "gemini-nano-banana-3";
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

const THEMES = {
  midnight: {
    dir: "midnight",
    style:
      "Fine-art wedding stationery illustration, midnight navy #0b1c33 and deep ink blue, champagne gold #d4b483, warm ivory accents, soft candlelight, elegant South Asian Muslim wedding aesthetic without copying any existing invitation brand. Photoreal-painterly, rich texture, no logos, no watermarks, no signatures, no readable text, no letters, no numbers, no calligraphy that forms words.",
    prompts: {
      "cover-backdrop":
        "Vertical invitation cover background. A tall closed midnight-navy envelope or invitation card filling the frame, thin champagne foil border, subtle crescent moon and tiny stars, deep velvet navy paper grain. Keep the center mostly dark and uncluttered so ivory lettering can sit on top. No palace doors, no architecture, no people.",
      seal: "Isolated round wax seal in champagne gold, embossed geometric star pattern with a tiny crescent, slightly metallic, photographed from above, centered, generous empty space around the seal. Transparent background. No initials, no letters.",
      "hero-backdrop":
        "Vertical hero background: midnight navy night sky over a quiet moonlit garden path lined with ivory roses and champagne fairy lights. Darker at the top and bottom so names can overlay. No palace, no doors, no people, no text.",
      "letter-paper":
        "Close-up of aged ivory handmade paper texture for a wedding letter, faint champagne fibers, very subtle midnight-navy vignette at the edges, flat even lighting, empty writing space, no lines, no watermarks, no text.",
      "letter-border":
        "Decorative rectangular frame only: thin champagne gold line border with small ivory roses and navy leaves in the corners, fully transparent interior and transparent outer margin. Clean empty center, no glitter, no speckles, no dust. Portrait orientation. No text, no center artwork.",
      "family-scene":
        "Vertical midnight-navy festive scene: draped champagne silk, hanging lanterns, clustered ivory florals along the sides, a quieter darker center for family names. No people, no palace, no readable banners.",
      "event-frame":
        "Ornate portrait event-card frame: champagne filigree and midnight-navy floral corners, empty clean dark navy center for event details, no glitter, no speckles, transparent outside the frame. No text.",
      "countdown-backdrop":
        "Wide banner background: midnight navy with scattered champagne stars, soft bokeh lights, tiny ivory blossoms along the lower edge, dark enough for a countdown overlay. No numbers, no text.",
      "closing-scene":
        "Vertical closing scene: two champagne-gold wedding rings resting on navy velvet beside ivory roses, moonlight, darker upper area for a closing dua. No names, no engraving letters, no people.",
      divider:
        "Horizontal ornamental divider: a slim champagne gold line with a tiny central crescent and two small ivory roses, transparent background, isolated ornament, no text.",
      "corner-flourish":
        "Single L-shaped corner flourish for the top-left of a card: champagne gold filigree, one ivory rose and navy leaves, transparent background, ornament only, no text.",
      "gate-pair":
        "Front-facing closed ceremonial double gate filling the entire vertical frame, two matching midnight-navy wooden leaves meeting at a perfectly centered vertical champagne-gold seam. Thin champagne inlay, delicate ivory rose and navy-leaf carving along the outer edges, quiet darker center panels so lettering can overlay later. Soft candlelight, rich velvet navy grain. No palace architecture, no mirrors, no lanterns, no medallion, no people, no text. The left leaf occupies the left half and the right leaf occupies the right half.",
    },
  },
  ivory: {
    dir: "ivory",
    style:
      "Fine-art wedding stationery illustration, warm ivory #f6efe2 and cream paper, antique gold #9a7340, soft daylight, delicate garden florals, elegant South Asian Muslim wedding aesthetic without copying any existing invitation brand. Photoreal-painterly, rich texture, no logos, no watermarks, no signatures, no readable text, no letters, no numbers, no calligraphy that forms words.",
    prompts: {
      "cover-backdrop":
        "Vertical invitation cover background. A tall closed ivory paper invitation card filling the frame, thin antique-gold foil border, faint pressed ivory roses in the corners, warm handmade paper grain. Keep the center mostly light and uncluttered so dark ink lettering can sit on top. No palace doors, no architecture, no people.",
      seal: "Isolated round wax seal in antique gold, embossed geometric star pattern with a tiny floral mark, slightly metallic, photographed from above, centered, generous empty space around the seal. Transparent background. No initials, no letters.",
      "hero-backdrop":
        "Vertical hero background: sunlit ivory garden path lined with cream roses and antique-gold foliage, soft morning light, airy sky. Keep the lower half quieter so dark names can overlay. No palace, no doors, no people, no text.",
      "letter-paper":
        "Close-up of warm ivory handmade paper texture for a wedding letter, faint antique-gold fibers, very subtle cream vignette at the edges, flat even daylight, empty writing space, no lines, no watermarks, no text.",
      "letter-border":
        "Decorative rectangular frame only: thin antique-gold line border with small ivory roses and sage-gold leaves in the corners, fully transparent interior and transparent outer margin. Clean empty center, no glitter, no speckles, no dust. Portrait orientation. No text, no center artwork.",
      "family-scene":
        "Vertical ivory daytime festive scene: draped cream silk, antique-gold floral garlands, clustered ivory roses along the sides, a quieter light center for family names. No people, no palace, no readable banners.",
      "event-frame":
        "Ornate portrait event-card frame: antique-gold filigree and ivory floral corners, empty clean warm ivory center for event details, no glitter, no speckles, transparent outside the frame. No text.",
      "countdown-backdrop":
        "Wide banner background: warm ivory paper with scattered antique-gold light, tiny ivory blossoms along the lower edge, light enough for dark countdown numbers. No numbers, no text.",
      "closing-scene":
        "Vertical closing scene: two antique-gold wedding rings resting on ivory silk beside cream roses, soft daylight, quieter upper area for a closing dua. No names, no engraving letters, no people.",
      divider:
        "Horizontal ornamental divider: a slim antique-gold line with a tiny central ivory rose and two small gold leaves, transparent background, isolated ornament, no text.",
      "corner-flourish":
        "Single L-shaped corner flourish for the top-left of a card: antique-gold filigree, one ivory rose and sage-gold leaves, transparent background, ornament only, no text.",
      "gate-pair":
        "Front-facing closed ceremonial double gate filling the entire vertical frame, two matching flat cream wooden leaves meeting at a perfectly centered vertical antique-gold seam. Thin antique-gold inlay, delicate ivory rose and gold-leaf ornament painted along the outer edges, quiet lighter center panels so dark lettering can overlay later. Soft daylight, warm ivory grain. Flat stationery illustration, not a 3D interior door, no palace architecture, no door frames, no hinges as the main subject, no mirrors, no lanterns, no medallion, no people, no text. The left leaf occupies the left half and the right leaf occupies the right half.",
    },
  },
  lantern: {
    dir: "lantern",
    style:
      "Fine-art wedding stationery illustration combining original Arabian and Persian courtyard architecture with a Japanese twist: deep indigo #141a2e, lapis tile, warm gold #d4b06a, sandstone, washi paper, sakura blush, and dusk lantern light. Elegant South Asian Muslim wedding aesthetic without copying any existing invitation brand. Photoreal-painterly, rich texture, no logos, no watermarks, no signatures, no readable text, no letters, no numbers, no calligraphy that forms words.",
    prompts: {
      "cover-backdrop":
        "Vertical invitation cover background. A tall closed indigo invitation card filling the frame, thin gold geometric border inspired by Persian tile and Japanese lattice, faint mashrabiya pattern and a few sakura petals in the corners. Keep the center mostly dark and uncluttered so ivory lettering can sit on top. No palace doors, no mirrors, no people.",
      seal: "Isolated round wax seal in warm gold, embossed eight-point geometric star with a tiny sakura and crescent motif, slightly metallic, photographed from above, centered, generous empty space around the seal. Transparent background. No initials, no letters.",
      "hero-backdrop":
        "Vertical hero background: dusk indigo courtyard garden with a quiet reflecting pool, Persian-style pointed arches in the distance, Japanese stone lanterns, cherry blossoms and pomegranate branches. Darker at the top and bottom so names can overlay. Original architecture, no palace doors, no mirrors, no people, no text.",
      "letter-paper":
        "Close-up of warm washi handmade paper filling the entire frame for a wedding letter, faint indigo fibers and gold flecks, very subtle indigo vignette at the edges, flat even lighting, empty writing space. No architecture, no arches, no lanterns, no flowers, no desk, no torn edges, no lines, no watermarks, no text.",
      "letter-border":
        "Decorative rectangular frame only: thin gold line border mixing Persian arabesque corners with Japanese lattice and a few sakura blossoms, fully transparent interior and transparent outer margin. Clean empty center, no glitter, no speckles, no dust. Portrait orientation. No text, no center artwork.",
      "family-scene":
        "Vertical dusk indigo festive scene: hanging brass lanterns, mashrabiya lattice along the sides, Persian floral tile and sakura branches, a quieter darker center for family names. No people, no palace doors, no mirrors, no readable banners.",
      "event-frame":
        "Ornate portrait event-card frame filling the image: thin gold Persian arabesque border mixed with Japanese lattice, small sakura only in the four corners, and a small hanging lantern motif confined to the top edge. The center 70 percent must be empty clean deep indigo #141a2e with no arches, no courtyard, no columns, no hanging lanterns over the middle, and no scenery. Transparent outside the frame. No glitter, no speckles, no text.",
      "countdown-backdrop":
        "Full-bleed wide banner filling every edge of the frame: deep indigo night sky with scattered gold stars, distant Persian arches and Japanese tiled roofs along the left and right sides, a dark reflecting pool, small brass lanterns, and tiny sakura along the lower edge. Dark enough in the center for a countdown overlay. No cream paper, no torn paper, no white border, no picture frame, no numbers, no text.",
      "closing-scene":
        "Vertical closing scene on a deep indigo dusk background: two warm-gold wedding rings resting on indigo silk beside a brass lantern, sakura and pomegranate blossoms along the lower edge, darker empty upper area for a closing dua. No cream paper surround, no names, no engraving letters, no people.",
      divider:
        "Horizontal ornamental divider: a slim gold line with a tiny central eight-point star, two sakura blossoms and small indigo leaves, transparent background, isolated ornament, no text.",
      "corner-flourish":
        "Single L-shaped corner flourish for the top-left of a card: gold Persian arabesque, Japanese lattice, one sakura blossom and indigo leaves, transparent background, ornament only, no text.",
      "gate-pair":
        "Front-facing closed ceremonial double screen filling the entire vertical frame, two matching indigo mashrabiya lattice leaves meeting at a perfectly centered vertical gold seam. Thin gold inlay, Persian geometric carving with a few sakura branches along the outer edges, quiet darker center panels so ivory lettering can overlay later. Dusk lantern light, rich indigo wood grain. Flat stationery illustration of lattice screens, not palace doors, no mirrors, no medallion, no people, no text. The left leaf occupies the left half and the right leaf occupies the right half.",
    },
  },
};

const ASSET_META = [
  { id: "cover-backdrop", file: "cover-backdrop.png", aspectRatio: "9:16", imageSize: "2K", background: "OPAQUE" },
  { id: "seal", file: "seal.png", aspectRatio: "1:1", imageSize: "1K", background: "TRANSPARENT" },
  { id: "hero-backdrop", file: "hero-backdrop.png", aspectRatio: "9:16", imageSize: "2K", background: "OPAQUE" },
  { id: "letter-paper", file: "letter-paper.png", aspectRatio: "3:4", imageSize: "2K", background: "OPAQUE" },
  { id: "letter-border", file: "letter-border.png", aspectRatio: "3:4", imageSize: "2K", background: "TRANSPARENT" },
  { id: "family-scene", file: "family-scene.png", aspectRatio: "9:16", imageSize: "2K", background: "OPAQUE" },
  { id: "event-frame", file: "event-frame.png", aspectRatio: "3:4", imageSize: "2K", background: "TRANSPARENT" },
  { id: "countdown-backdrop", file: "countdown-backdrop.png", aspectRatio: "16:9", imageSize: "1K", background: "OPAQUE" },
  { id: "closing-scene", file: "closing-scene.png", aspectRatio: "9:16", imageSize: "2K", background: "OPAQUE" },
  { id: "divider", file: "divider.png", aspectRatio: "16:9", imageSize: "1K", background: "TRANSPARENT" },
  { id: "corner-flourish", file: "corner-flourish.png", aspectRatio: "1:1", imageSize: "1K", background: "TRANSPARENT" },
  { id: "gate-pair", file: "gate-pair.png", aspectRatio: "9:16", imageSize: "2K", background: "OPAQUE" },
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
  const themeArg = argv.find((arg) => arg.startsWith("--theme="))?.slice("--theme=".length) ?? "midnight";
  return {
    force: argv.includes("--force"),
    only: only ? only.split(",").map((item) => item.trim()).filter(Boolean) : null,
    theme: themeArg,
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

async function generateAsset(apiKey, asset, outDir) {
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
    const outPath = join(outDir, fileName);
    writeFileSync(outPath, Buffer.from(image.data, "base64"));
    return { fileName, mimeType: image.mimeType, bytes: Buffer.from(image.data, "base64").length };
  }

  throw new Error(`${asset.id}: ${lastError}`);
}

async function splitGatePair(outDir) {
  const source =
    ["gate-pair.jpg", "gate-pair.png", "gate-pair.webp"]
      .map((name) => join(outDir, name))
      .find((path) => existsSync(path)) ?? null;
  if (!source) {
    if (existsSync(join(outDir, "gate-left.jpg")) && existsSync(join(outDir, "gate-right.jpg"))) {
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
    .toFile(join(outDir, "gate-left.jpg"));
  await sharp(sourceBuffer)
    .extract({ left: width - half, top: 0, width: half, height })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(join(outDir, "gate-right.jpg"));
  const compressedPair = await sharp(sourceBuffer).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  if (source !== join(outDir, "gate-pair.jpg")) unlinkSync(source);
  writeFileSync(join(outDir, "gate-pair.jpg"), compressedPair);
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

  const { force, only, theme } = parseArgs(process.argv.slice(2));
  const themeConfig = THEMES[theme];
  if (!themeConfig) {
    console.error("Unknown theme. Use --theme=midnight, --theme=ivory, or --theme=lantern.");
    process.exit(1);
  }

  const outDir = join(ROOT, "public", "invites", themeConfig.dir);
  const assets = ASSET_META.map((asset) => ({
    ...asset,
    prompt: `${themeConfig.style} ${themeConfig.prompts[asset.id]}`,
  }));
  const selected = only
    ? assets.filter((asset) => only.includes(asset.id) || only.includes(asset.file))
    : assets;

  if (selected.length === 0) {
    console.error("No matching assets. Use --only with an asset id such as cover-backdrop.");
    process.exit(1);
  }

  mkdirSync(outDir, { recursive: true });

  for (const asset of selected) {
    const stem = asset.file.replace(/\.[^.]+$/, "");
    const existing =
      existsSync(join(outDir, `${stem}.png`)) ||
      existsSync(join(outDir, `${stem}.jpg`)) ||
      existsSync(join(outDir, `${stem}.webp`)) ||
      (asset.id === "gate-pair" &&
        existsSync(join(outDir, "gate-left.jpg")) &&
        existsSync(join(outDir, "gate-right.jpg")));
    if (!force && existing) {
      console.log(`skip ${asset.id} (already exists)`);
      if (asset.id === "gate-pair") await splitGatePair(outDir);
      continue;
    }

    console.log(`generating ${theme}/${asset.id}...`);
    const result = await generateAsset(apiKey, asset, outDir);
    console.log(`saved ${result.fileName} (${Math.round(result.bytes / 1024)} KB, ${result.mimeType})`);
    if (asset.id === "gate-pair") await splitGatePair(outDir);
    await sleep(1500);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
