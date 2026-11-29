/*
 * copy-static.js — files posthtml must not touch.
 * posthtml parses everything it is given as HTML, which silently empties XML
 * (verified on sitemap.xml), so the machine-readable files are written here.
 */
const fs = require("fs").promises;
const path = require("path");
const config = require("../src/config.json");

const ROOT = path.join(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const FONTS = [
    "ibm-plex-mono-latin-400-normal.woff2",
    "ibm-plex-mono-latin-600-normal.woff2"
];

const COPIES = [
    ["src/js/terminal.js", "js/terminal.js"],
    ["src/_headers", "_headers"],
    ["src/_redirects", "_redirects"],
    ["src/images/crt-logo.svg", "images/favicon.svg"]
];

async function ensure(dir) {
    await fs.mkdir(dir, { recursive: true });
}

async function copy(relativeFrom, relativeTo) {
    const from = path.join(ROOT, relativeFrom);
    const to = path.join(DIST, relativeTo);
    await ensure(path.dirname(to));
    await fs.copyFile(from, to);
}

function sitemap() {
    const today = new Date().toISOString().slice(0, 10);
    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${config.site.url}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;
}

function robots() {
    return `User-agent: *
Allow: /

Sitemap: ${config.site.url}/sitemap.xml
`;
}

async function main() {
    await ensure(DIST);
    await ensure(path.join(DIST, "fonts"));
    await ensure(path.join(DIST, "images"));

    for (const [from, to] of COPIES) {
        await copy(from, to);
    }

    for (const font of FONTS) {
        await fs.copyFile(
            path.join(ROOT, "node_modules/@fontsource/ibm-plex-mono/files", font),
            path.join(DIST, "fonts", font)
        );
    }

    await fs.writeFile(path.join(DIST, "sitemap.xml"), sitemap(), "utf8");
    await fs.writeFile(path.join(DIST, "robots.txt"), robots(), "utf8");

    console.log("✅ static files copied");
}

main().catch(error => {
    console.error("❌ copy-static failed:", error.message);
    process.exit(1);
});
