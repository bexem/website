/*
 * watch-html.js — rebuilds the HTML when a source file changes.
 * Node's own fs.watch, no dependency, no CLI.
 */
const { watch } = require("node:fs");
const { spawn } = require("node:child_process");
const path = require("node:path");

const SRC = path.join(__dirname, "../src");
let timer = null;

function rebuild() {
    clearTimeout(timer);
    timer = setTimeout(() => {
        spawn(process.execPath, [path.join(__dirname, "build-html.js")], { stdio: "inherit" });
    }, 120);
}

watch(SRC, { recursive: true }, (event, file) => {
    if (file && /\.(html|webmanifest)$/.test(file)) rebuild();
});

rebuild();
console.log("watching src/ for html changes");
