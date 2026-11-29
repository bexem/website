const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const DIST = path.join(ROOT, "dist");

const TEXT_EXTENSIONS = new Set([
    ".html",
    ".css",
    ".js",
    ".json",
    ".webmanifest",
    ".txt",
    ".xml",
    ".svg"
]);

function walk(dir, files = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full, files);
        else files.push(full);
    }
    return files;
}

function distFiles() {
    return walk(DIST);
}

function relative(file) {
    return path.relative(DIST, file).split(path.sep).join("/");
}

function textFiles() {
    return distFiles().filter(file => TEXT_EXTENSIONS.has(path.extname(file)));
}

function read(file) {
    return fs.readFileSync(file, "utf8");
}

module.exports = { ROOT, DIST, walk, distFiles, relative, textFiles, read };
