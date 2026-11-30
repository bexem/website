/*
 * generate-images.js — every icon and the social card, from one vector source.
 * sharp cannot write ICO, so the ICO is assembled here: a header, one directory
 * entry per size, then the PNG payloads (which modern browsers accept).
 */
const sharp = require("sharp");
const path = require("path");
const fs = require("fs").promises;
const config = require("../src/config.json");

const SOURCE_DIR = path.join(__dirname, "../src/images");
const OUTPUT_DIR = path.join(__dirname, "../dist/images");
const LOGO = path.join(SOURCE_DIR, "crt-logo.svg");

const ICONS = [
    { size: 16, name: "favicon-16x16.png" },
    { size: 32, name: "favicon-32x32.png" },
    { size: 48, name: "favicon-48x48.png" },
    { size: 180, name: "apple-touch-icon.png" },
    { size: 192, name: "android-chrome-192x192.png" },
    { size: 512, name: "android-chrome-512x512.png" }
];

const ICO_SIZES = [16, 32, 48];

async function ensure(dir) {
    await fs.mkdir(dir, { recursive: true });
}

async function renderIcon(size) {
    return sharp(LOGO, { density: 384 })
        .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png({ compressionLevel: 9, palette: true })
        .toBuffer();
}

async function writeIcons() {
    for (const icon of ICONS) {
        const buffer = await renderIcon(icon.size);
        await fs.writeFile(path.join(OUTPUT_DIR, icon.name), buffer);
    }
}

function icoDirectoryEntry(size, length, offset) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(length, 8);
    entry.writeUInt32LE(offset, 12);
    return entry;
}

async function writeIco() {
    const payloads = [];
    for (const size of ICO_SIZES) {
        payloads.push(await renderIcon(size));
    }

    const header = Buffer.alloc(6);
    header.writeUInt16LE(0, 0);
    header.writeUInt16LE(1, 2);
    header.writeUInt16LE(payloads.length, 4);

    let offset = 6 + payloads.length * 16;
    const entries = payloads.map((payload, index) => {
        const entry = icoDirectoryEntry(ICO_SIZES[index], payload.length, offset);
        offset += payload.length;
        return entry;
    });

    await fs.writeFile(
        path.join(OUTPUT_DIR, "favicon.ico"),
        Buffer.concat([header, ...entries, ...payloads])
    );
}

function escapeXml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function socialCard() {
    const name = escapeXml(config.site.author);
    const line = "nurse · websites · smart home · cameras · 3D printing";

    return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse">
      <rect width="4" height="4" fill="none"/>
      <rect width="4" height="1" fill="#000000" opacity="0.18"/>
    </pattern>
    <radialGradient id="vig" cx="50%" cy="45%" r="70%">
      <stop offset="55%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.6"/>
    </radialGradient>
    <radialGradient id="room" cx="50%" cy="0%" r="85%">
      <stop offset="0%" stop-color="#2b3845"/>
      <stop offset="55%" stop-color="#161d26"/>
      <stop offset="100%" stop-color="#0d1218"/>
    </radialGradient>
    <linearGradient id="case" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#E6E0CC"/>
      <stop offset="60%" stop-color="#D6CFB8"/>
      <stop offset="100%" stop-color="#C9C1A8"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="630" fill="url(#room)"/>

  <g>
    <rect x="150" y="70" width="900" height="470" rx="26" fill="url(#case)"/>
    <rect x="150" y="70" width="900" height="470" rx="26" fill="none" stroke="#9A917A" stroke-width="1.5"/>
    <rect x="164" y="84" width="872" height="392" rx="14" fill="#06170B"/>
    <rect x="164" y="84" width="872" height="392" rx="14" fill="url(#scan)"/>
    <rect x="164" y="84" width="872" height="392" rx="14" fill="url(#vig)"/>

    <text x="212" y="188" fill="#FFB000" font-family="DejaVu Sans Mono, Liberation Mono, monospace" font-size="30" font-weight="700"
          letter-spacing="6">&gt;_ bexem</text>
    <text x="212" y="266" fill="#B6FFCB" font-family="DejaVu Sans Mono, Liberation Mono, monospace" font-size="54" font-weight="700">${name}</text>
    <text x="212" y="330" fill="#4DFF77" font-family="DejaVu Sans Mono, Liberation Mono, monospace" font-size="23">${escapeXml(line)}</text>
    <text x="212" y="404" fill="#7FBF90" font-family="DejaVu Sans Mono, Liberation Mono, monospace" font-size="24">static sites, local storage, and nothing phoning home</text>
    <rect x="212" y="424" width="16" height="26" fill="#FFB000"/>

    <text x="188" y="518" fill="#6F6A58" font-family="DejaVu Sans Mono, Liberation Mono, monospace" font-size="20" letter-spacing="8">bexem</text>
    <circle cx="985" cy="510" r="9" fill="#FF4A36"/>
    <circle cx="985" cy="510" r="16" fill="#FF4A36" opacity="0.18"/>
  </g>
</svg>`;
}

async function writeSocialCard() {
    const svg = Buffer.from(socialCard(), "utf8");
    await sharp(svg)
        .png({ compressionLevel: 9, palette: true, quality: 92, effort: 8 })
        .toFile(path.join(OUTPUT_DIR, "og-image.png"));
}

async function main() {
    await ensure(OUTPUT_DIR);
    await writeIcons();
    await writeIco();
    await writeSocialCard();
    console.log("✅ images generated");
}

main().catch(error => {
    console.error("❌ image generation failed:", error.message);
    process.exit(1);
});
