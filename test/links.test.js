const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { DIST, distFiles, relative, read } = require("./helpers");

const EXTERNAL = new Set(["github.com", "ko-fi.com", "obscurebeauty.art", "bexem.xyz", "steamcommunity.com"]);

const htmlFiles = distFiles().filter(file => file.endsWith(".html"));

function localTarget(fromFile, url) {
    const clean = url.split("#")[0].split("?")[0];
    if (!clean) return null;
    if (clean.startsWith("/")) return path.join(DIST, clean);
    return path.join(path.dirname(fromFile), clean);
}

test("every local href and src resolves to a real file", () => {
    const problems = [];

    for (const file of htmlFiles) {
        const html = read(file);
        for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
            const url = match[1];

            if (url.startsWith("#") || url.startsWith("mailto:") || url.startsWith("data:")) continue;

            if (/^https?:\/\//.test(url)) {
                const host = new URL(url).hostname.replace(/^www\./, "");
                if (!EXTERNAL.has(host)) problems.push(`${relative(file)}: unexpected external ${url}`);
                continue;
            }

            const target = localTarget(file, url);
            if (target && !fs.existsSync(target)) {
                problems.push(`${relative(file)}: missing ${url}`);
            }
        }
    }

    assert.deepStrictEqual(problems, []);
});

test("every in-page link has a matching id", () => {
    const problems = [];

    for (const file of htmlFiles) {
        const html = read(file);
        const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));

        for (const match of html.matchAll(/href="#([^"]+)"/g)) {
            const target = match[1];
            if (!ids.has(target)) problems.push(`${relative(file)}: #${target} has no id`);
        }
    }

    assert.deepStrictEqual(problems, []);
});

test("the font files referenced by the stylesheet exist", () => {
    const css = read(path.join(DIST, "styles/output.css"));
    const urls = [...css.matchAll(/url\((\/fonts\/[^)]+)\)/g)].map(m => m[1]);

    assert.ok(urls.length >= 2, "expected both font weights to be referenced");

    for (const url of urls) {
        assert.ok(fs.existsSync(path.join(DIST, url)), `${url} is missing`);
    }
});

test("the social image is a real file at the path the metadata promises", () => {
    const html = read(path.join(DIST, "index.html"));
    const match = html.match(/property="og:image" content="([^"]+)"/);

    assert.ok(match, "og:image is missing");
    const target = path.join(DIST, new URL(match[1]).pathname);
    assert.ok(fs.existsSync(target), `${match[1]} is missing`);
});
