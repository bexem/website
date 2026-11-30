const test = require("node:test");
const assert = require("node:assert");
const path = require("path");
const { DIST, distFiles, relative, read, textFiles } = require("./helpers");

const htmlFiles = distFiles().filter(file => file.endsWith(".html"));
const index = read(path.join(DIST, "index.html"));
const srcTerminal = read(path.join(__dirname, "../src/js/terminal.js"));
const srcEggs = read(path.join(__dirname, "../src/js/eggs.js"));

test("no template tokens survive the build", () => {
    const problems = textFiles()
        .filter(file => read(file).includes("{{"))
        .map(relative);

    assert.deepStrictEqual(problems, []);
});

test("every page has exactly one h1", () => {
    for (const file of htmlFiles) {
        const count = (read(file).match(/<h1[\s>]/g) || []).length;
        assert.strictEqual(count, 1, `${relative(file)} has ${count} h1 elements`);
    }
});

test("each section has a heading and a matching nav link", () => {
    const sections = [...index.matchAll(/<section id="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)];

    assert.ok(sections.length >= 4, "expected at least four sections");

    for (const [, id, body] of sections) {
        assert.ok(/<h2[\s>]/.test(body), `#${id} has no h2`);
        assert.ok(
            index.includes(`href="#${id}"`),
            `#${id} has no nav link`
        );
    }
});

test("the nav links and the prompt commands agree with the page", () => {
    const ids = new Set([...index.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
    const navTargets = [...index.matchAll(/<nav[\s\S]*?<\/nav>/g)]
        .flatMap(nav => [...nav[0].matchAll(/href="#([^"]+)"/g)])
        .map(m => m[1]);

    assert.ok(navTargets.length >= 5, "expected at least five nav links");

    for (const target of navTargets) {
        assert.ok(ids.has(target), `nav points at #${target}, which does not exist`);
    }

    const declared = srcTerminal.match(/var SECTIONS = \[([^\]]+)\]/);
    assert.ok(declared, "terminal.js no longer declares SECTIONS");

    const commands = [...declared[1].matchAll(/"([^"]+)"/g)].map(m => m[1]);
    for (const command of commands) {
        assert.ok(ids.has(command), `command "${command}" targets a missing id`);
    }

    // home is a nav link too, and it points at the page top rather than its own id
    assert.ok(/command === "home"/.test(srcTerminal), "the prompt does not handle home");
    assert.ok(ids.has("top"), "the home target #top is missing from the page");
    assert.ok(
        index.includes('href="#top"'),
        "the nav has no home link, so the prompt and the nav disagree"
    );
});

test("the document head carries the metadata a link preview needs", () => {
    for (const [name, pattern] of [
        ["title", /<title>[^<]+<\/title>/],
        ["description", /name="description" content="[^"]+"/],
        ["canonical", /rel="canonical" href="https?:\/\/[^"]+"/],
        ["og:title", /property="og:title" content="[^"]+"/],
        ["og:image", /property="og:image" content="https?:\/\/[^"]+"/],
        ["og:image:width", /property="og:image:width" content="1200"/],
        ["og:image:height", /property="og:image:height" content="630"/],
        ["twitter:card", /name="twitter:card" content="summary_large_image"/],
        ["lang", /<html lang="en">/]
    ]) {
        assert.ok(pattern.test(index), `${name} is missing from index.html`);
    }
});

test("nothing in the markup needs an inline script or style", () => {
    const problems = [];

    for (const file of htmlFiles) {
        const html = read(file);
        const name = relative(file);

        if (/\sstyle="/.test(html)) problems.push(`${name}: inline style attribute`);
        if (/\son[a-z]+="/i.test(html)) problems.push(`${name}: inline event handler`);
        if (/<script(?![^>]*\ssrc=)[^>]*>/i.test(html)) problems.push(`${name}: inline script`);
    }

    assert.deepStrictEqual(problems, []);
});

test("the power control is a real button, with a fallback that works without a script", () => {
    assert.match(
        index,
        /<button[^>]*data-power[^>]*aria-pressed="true"[^>]*aria-label="Turn the screen off"/,
        "the power control is not an accessible button"
    );
    assert.match(index, /power-static/, "there is no LED fallback for the no-script case");
    assert.match(srcTerminal, /screen-off/, "the script never toggles the screen");
    assert.match(srcTerminal, /\[data-power\]/, "the script does not bind the power button");
});

test("the copyright year is generated, not typed", () => {
    const year = String(new Date().getFullYear());
    assert.match(index, new RegExp(`© ${year}`), "the built page does not carry the current year");

    const source = read(path.join(__dirname, "../src/index.html"));
    assert.ok(!/©\s*\d{4}/.test(source), "src/index.html hardcodes a year again");
});

test("the easter eggs stay wired, and stay out of the core", () => {
    for (const [what, needle] of [
        ["sudo rejection", "sudoers file"],
        ["halt and catch fire", "halt and catch fire"],
        ["steins gate", "el psy kongroo"],
        ["the answer", "the answer to life"],
        ["xyzzy", "nothing happens"],
        ["a cat", "one cat"],
        ["htop", "deep-thought"],
        ["hal's cameo", "idle, and lying about it"],
        ["df", "enough-for-anyone"],
        ["exit", "there is no exit"],
        ["rm -rf", "kernel panic"],
        ["digivolve", "digivolved into PlexCache-D"]
    ]) {
        assert.ok(srcEggs.includes(needle), `${what} is missing from eggs.js`);
    }

    // history is identity, not a joke, and help documents it, so it stays in the core
    assert.ok(srcTerminal.includes("xp through 7"), "history is missing from terminal.js");

    // the split is the point: the core runs the prompt, the jokes plug in
    assert.ok(!srcTerminal.includes("sudoers file"), "a joke leaked back into terminal.js");
    assert.ok(!srcTerminal.includes("kernel panic"), "a joke leaked back into terminal.js");
    assert.ok(srcTerminal.includes("onCommand"), "terminal.js no longer exposes the egg hook");
    assert.ok(srcEggs.includes("bexemTerminal"), "eggs.js does not use the hook");

    const notFound = read(path.join(DIST, "404.html"));
    assert.ok(/Don't panic/.test(notFound), "the 404 lost its towel");
});

test("the markdown-ish filler never comes back", () => {
    assert.ok(!index.includes("crt-"), "old crt- class names are still referenced");
    assert.ok(!index.includes("Currently accepting new clients"));
    assert.ok(!/elevate your technical infrastructure/i.test(index));
});
