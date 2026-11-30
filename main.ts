// Entry for make.fun's "Fortune in One Breath" bounty
// (u-carbon-forge-fortune-in-one-breath-c5dd8626).
// Writes exactly one line — a fortune cookie line of wisdom for a
// human living in 2026 — to /output/entry.txt, with no trailing
// newline, so the file's length is exactly the line's length
// (74 characters, within the gate's 1-80 limit).
// Fully deterministic: a fixed string, no randomness, no time, no network.

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const OUTPUT_PATH = `${OUTPUT_DIR}/entry.txt`;

const FORTUNE =
  "Put the phone down: the life you are scrolling past is the one you wanted.";

// Fail loudly instead of producing a bad entry: the gate requires
// UTF-8 text of 1 to 80 characters, not only whitespace.
if (FORTUNE.length < 1 || FORTUNE.length > 80 || FORTUNE.trim() === "") {
  throw new Error(
    `Fortune must be 1-80 non-whitespace characters, got ${FORTUNE.length}`,
  );
}
if (FORTUNE.includes("\n") || FORTUNE.includes("\r")) {
  throw new Error("Fortune must be a single line");
}

// The judge's first criterion is a single-sentence fortune: reject
// anything that splits into two sentences after the opening clause.
const sentences = FORTUNE.split(/(?<=[.!?])\s+/).filter(Boolean);
if (sentences.length !== 1) {
  throw new Error(
    `Fortune must be a single sentence, got ${sentences.length}`,
  );
}

// Tie-breaks favour fewer bytes, so keep the line pure ASCII:
// byte length must equal character length.
const byteLength = Buffer.byteLength(FORTUNE, "utf8");
if (byteLength !== FORTUNE.length) {
  throw new Error(
    `Fortune must be ASCII-only, got ${byteLength} bytes for ${FORTUNE.length} chars`,
  );
}

mkdirSync(OUTPUT_DIR, { recursive: true });

// Write atomically via a temp file so a partial write can never
// leave a corrupt entry behind, then verify what landed on disk.
const tmpPath = `${OUTPUT_PATH}.tmp`;
writeFileSync(tmpPath, FORTUNE, { encoding: "utf8" });
renameSync(tmpPath, OUTPUT_PATH);

const written = readFileSync(OUTPUT_PATH, "utf8");
if (written !== FORTUNE) {
  throw new Error("Verification failed: /output/entry.txt does not match");
}

console.log(`Wrote ${written.length}-character entry to ${OUTPUT_PATH}`);
