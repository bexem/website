const test = require("node:test");
const assert = require("node:assert");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const { ROOT, DIST } = require("./helpers");

const EXPECTED = [
    "404.html",
    "_headers",
    "_redirects",
    "fonts/ibm-plex-mono-latin-400-normal.woff2",
    "fonts/ibm-plex-mono-latin-600-normal.woff2",
    "images/android-chrome-192x192.png",
    "images/apple-touch-icon.png",
    "images/favicon.ico",
    "images/favicon.svg",
    "images/og-image.png",
    "index.html",
    "js/terminal.js",
    "robots.txt",
    "site.webmanifest",
    "sitemap.xml",
    "styles/output.css"
];

function build() {
    return new Promise((resolve, reject) => {
        const child = spawn("npm", ["run", "build"], {
            cwd: ROOT,
            stdio: ["ignore", "pipe", "pipe"],
            detached: true
        });

        let output = "";
        child.stdout.on("data", chunk => {
            output += chunk;
        });
        child.stderr.on("data", chunk => {
            output += chunk;
        });

        const timer = setTimeout(() => {
            try {
                process.kill(-child.pid, "SIGKILL");
            } catch (error) {
                /* already gone */
            }
            reject(new Error(`build exceeded 180s\n${output}`));
        }, 180000);

        child.on("error", reject);
        child.on("close", code => {
            clearTimeout(timer);
            if (code !== 0) reject(new Error(`build exited ${code}\n${output}`));
            else resolve(output);
        });
    });
}

test("a clean build produces exactly the files cloudflare serves", { timeout: 200000 }, async () => {
    fs.rmSync(DIST, { recursive: true, force: true });

    await build();

    for (const file of EXPECTED) {
        assert.ok(fs.existsSync(path.join(DIST, file)), `${file} was not produced`);
    }

    assert.ok(!fs.existsSync(path.join(DIST, "templates")), "source templates leaked into the output");
});

test("a broken asset fails the build instead of shipping", { timeout: 200000 }, async () => {
    const logo = path.join(ROOT, "src/images/crt-logo.svg");
    const parked = `${logo}.parked`;

    fs.renameSync(logo, parked);

    let failed = false;
    try {
        await build();
    } catch (error) {
        failed = true;
    } finally {
        fs.renameSync(parked, logo);
        await build();
    }

    assert.ok(failed, "the build passed with the logo missing, so failure is being swallowed");
});
