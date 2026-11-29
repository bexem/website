/*
 * build-html.js — the whole templating step.
 *
 * Replaces posthtml + posthtml-extend + posthtml-include + posthtml-cli with
 * two mechanisms the HTML already understands: file includes written as
 * comments, and {{ key }} substitution from config.json.
 *
 *   <!--#include "templates/head.html" -->   insert that file here, recursively
 *   {{ site.email }}                          value from src/config.json
 *   {{ build.year }}                          the current year, from the clock
 *
 * Every unknown token or missing include is a hard error, because a silent
 * pass-through is how a page ships with {{ site.title }} in its title.
 */
const fs = require("fs/promises");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SRC = path.join(ROOT, "src");
const DIST = path.join(ROOT, "dist");

const config = {
    ...require("../src/config.json"),
    build: { year: String(new Date().getFullYear()) }
};

const INPUTS = ["index.html", "404.html", "site.webmanifest"];

const INCLUDE = /<!--\s*#include\s+"([^"]+)"\s*-->/g;
const TOKEN = /\{\{\s*([^}]+?)\s*\}\}/g;
const MAX_DEPTH = 6;

async function expand(file, depth = 0) {
    if (depth > MAX_DEPTH) {
        throw new Error(`include nested deeper than ${MAX_DEPTH} levels at ${path.relative(ROOT, file)}`);
    }

    const text = await fs.readFile(file, "utf8");
    const includes = [...text.matchAll(INCLUDE)];

    if (!includes.length) return text;

    let out = text;

    for (const [token, target] of includes) {
        const child = path.join(SRC, target);
        let body;

        try {
            body = await expand(child, depth + 1);
        } catch (error) {
            throw new Error(`in ${path.relative(ROOT, file)}: ${error.message}`);
        }

        out = out.replace(token, () => body);
    }

    return out;
}

function interpolate(html, file) {
    return html.replace(TOKEN, (match, key) => {
        const value = key.split(".").reduce((obj, part) => obj?.[part], config);

        if (value === undefined) {
            throw new Error(`unknown token ${match} in ${path.relative(ROOT, file)}`);
        }

        return value;
    });
}

async function main() {
    await fs.mkdir(DIST, { recursive: true });

    for (const name of INPUTS) {
        const source = path.join(SRC, name);
        const html = interpolate(await expand(source), source);
        await fs.writeFile(path.join(DIST, name), html, "utf8");
    }

    console.log("✅ html built");
}

main().catch(error => {
    console.error("❌ build-html failed:", error.message);
    process.exit(1);
});
