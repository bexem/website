const test = require("node:test");
const assert = require("node:assert");
const path = require("path");
const { DIST, read } = require("./helpers");

const tailwind = require("../tailwind.config");
const colors = tailwind.theme.extend.colors;
const css = read(path.join(DIST, "styles/output.css"));

function luminance(hex) {
    const channels = hex
        .replace("#", "")
        .match(/../g)
        .map(pair => parseInt(pair, 16) / 255)
        .map(value => (value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4)));

    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(a, b) {
    const first = luminance(a);
    const second = luminance(b);
    return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

test("text on the glass clears WCAG AA", () => {
    const screen = colors.crt.screen;

    for (const [name, value] of Object.entries(colors.crt)) {
        if (name === "screen" || name === "deep") continue;
        const ratio = contrast(value, screen);
        assert.ok(ratio >= 4.5, `${name} (${value}) is only ${ratio.toFixed(2)}:1 on the glass`);
    }
});

test("the amber focus ring is visible on the glass", () => {
    const ratio = contrast(colors.crt.amber, colors.crt.screen);
    assert.ok(ratio >= 3, `focus ring is ${ratio.toFixed(2)}:1`);
});

test("reduced motion is honoured in the stylesheet", () => {
    assert.ok(
        css.includes("prefers-reduced-motion:reduce"),
        "no reduced-motion block in the built CSS"
    );
});

test("keyboard focus is visible and themed", () => {
    assert.ok(css.includes(":focus-visible"), "no :focus-visible rule in the built CSS");
    assert.ok(css.includes("outline:2px solid #ffb000"), "the focus ring is not the amber token");
});

test("the dark colour scheme is declared so scrollbars and form controls match", () => {
    assert.ok(css.includes("color-scheme:dark"));
});

test("fonts are self-hosted and swap in", () => {
    assert.ok(css.includes("font-display:swap"), "font-display is missing");
    assert.ok(!/https?:\/\/[^)]*\.woff2/.test(css), "a font is loaded from another origin");
});

test("no expensive effects on the glass", () => {
    assert.ok(!/backdrop-filter:\s*(blur|saturate|brightness)/.test(css), "backdrop-filter is costly");
    assert.ok(!/filter:\s*blur/.test(css), "a blurred layer is costly to paint");
    assert.ok(!css.includes("will-change"), "will-change is being used to paper over animation cost");
});

test("assets are never cached as immutable without a content hash", () => {
    const headers = read(path.join(DIST, "_headers"))
        .split("\n")
        .filter(line => !line.trimStart().startsWith("#"))
        .join("\n");

    assert.ok(!/immutable/i.test(headers), "_headers marks unhashed files immutable");
    assert.ok(headers.includes("Content-Security-Policy"), "the CSP header is missing");
    assert.ok(!headers.includes("unsafe-inline"), "the CSP allows inline script or style");
});
