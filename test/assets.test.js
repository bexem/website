const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const { DIST, distFiles, relative, read } = require("./helpers");

const IMAGES = path.join(DIST, "images");

const SIZES = [
    ["favicon-16x16.png", 16],
    ["favicon-32x32.png", 32],
    ["favicon-48x48.png", 48],
    ["apple-touch-icon.png", 180],
    ["android-chrome-192x192.png", 192],
    ["android-chrome-512x512.png", 512]
];

test("every icon is the size its name claims", async () => {
    for (const [name, size] of SIZES) {
        const meta = await sharp(path.join(IMAGES, name)).metadata();
        assert.strictEqual(meta.width, size, `${name} width`);
        assert.strictEqual(meta.height, size, `${name} height`);
    }
});

test("the social card is 1200x630", async () => {
    const file = path.join(IMAGES, "og-image.png");
    const meta = await sharp(file).metadata();
    assert.strictEqual(meta.width, 1200);
    assert.strictEqual(meta.height, 630);
    assert.ok(fs.statSync(file).size > 8000, "the social card looks empty");
});

test("favicon.ico is a real ICO with three images", () => {
    const ico = fs.readFileSync(path.join(IMAGES, "favicon.ico"));
    assert.strictEqual(ico.readUInt16LE(0), 0, "reserved field");
    assert.strictEqual(ico.readUInt16LE(2), 1, "type must be 1 for an icon");
    assert.strictEqual(ico.readUInt16LE(4), 3, "expected three images");

    for (let index = 0; index < 3; index++) {
        const entry = 6 + index * 16;
        const length = ico.readUInt32LE(entry + 8);
        const offset = ico.readUInt32LE(entry + 12);
        assert.ok(length > 0, `entry ${index} has no payload`);
        assert.ok(offset + length <= ico.length, `entry ${index} overruns the file`);
        assert.strictEqual(ico.readUInt32LE(offset), 0x474e5089, `entry ${index} is not a PNG`);
    }
});

test("the web manifest points at files that exist", () => {
    const manifest = JSON.parse(read(path.join(DIST, "site.webmanifest")));
    assert.ok(manifest.icons.length >= 2);

    for (const icon of manifest.icons) {
        assert.ok(
            fs.existsSync(path.join(DIST, icon.src)),
            `${icon.src} is missing`
        );
    }
});

test("fonts are present and not empty", () => {
    for (const font of [
        "ibm-plex-mono-latin-400-normal.woff2",
        "ibm-plex-mono-latin-600-normal.woff2"
    ]) {
        const file = path.join(DIST, "fonts", font);
        assert.ok(fs.existsSync(file), `${font} is missing`);
        assert.ok(fs.statSync(file).size > 5000, `${font} is suspiciously small`);
    }
});

test("the deployment stays inside the free plan and the size budget", () => {
    const files = distFiles();
    let total = 0;

    for (const file of files) {
        const size = fs.statSync(file).size;
        total += size;
        assert.ok(size < 25 * 1024 * 1024, `${relative(file)} is over the 25 MB limit`);
    }

    assert.ok(files.length < 100, `${files.length} files is more than this site needs`);
    assert.ok(total < 600 * 1024, `${Math.round(total / 1024)} KB is over the budget`);
});

test("cloudflare reads its config from the output root", () => {
    for (const name of ["_headers", "_redirects", "404.html", "robots.txt", "sitemap.xml"]) {
        assert.ok(fs.existsSync(path.join(DIST, name)), `${name} must be in dist/`);
    }

    const redirects = read(path.join(DIST, "_redirects"));
    assert.match(redirects, /\/about\.html\s+\/#about\s+301/);
    assert.ok(!redirects.includes("/*"), "a catch-all redirect would swallow the 404 page");
});
