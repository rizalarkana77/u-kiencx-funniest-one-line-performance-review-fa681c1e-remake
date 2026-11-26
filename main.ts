// Entry for make.fun competition: Funniest One-Line Performance Review
// Remake entry "One-Word Management".
// Writes the one-line performance review (<= 140 chars, no trailing newline)
// to $MAKEFUN_OUTPUT_DIR/entry.txt, then verifies by reading it back.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const MAX_CHARS = 140;

// Design notes for the remake line:
// - The original entry joked about 2FA codes; this remake changes the angle
//   entirely, so the two lines share no setup, no punchline and no wording.
// - The operator in this joke supervises by typing a single word of
//   encouragement, over and over, instead of giving instructions.
// - The rating opens the line so it reads as a performance review, and the
//   one-word management style is revealed only in the final word, which is
//   also the instruction the operator would give next.
// - Variants considered and dropped: asking whether the work is done yet
//   (already used by other entries), clicking Approve without reading
//   (crowded), and taking credit in meetings (stock angle the brief warns
//   against). The chosen line keeps every word load-bearing.
const EXPECTED_WORDS = 16;

function reviewLine(): string {
  return "Exceeds Expectations: his entire management style is one word, typed a hundred times a day: continue.";
}

function validate(line: string): void {
  if (line.length === 0) throw new Error("line is empty");
  if (line.length > MAX_CHARS) throw new Error(`line too long: ${line.length} > ${MAX_CHARS}`);
  if (line.includes("\n") || line.includes("\r")) throw new Error("line must be a single line");
  if (line.trim() !== line) throw new Error("line must not have leading/trailing whitespace");
  // The joke must wear the performance-review form: it opens with a rating,
  // and the punch lands on the last word.
  if (!line.startsWith("Exceeds Expectations:")) throw new Error("line must open with a rating");
  if (!line.endsWith("continue.")) throw new Error("punch must land on the last word");
  // Byte length must also stay sane (gate counts characters of UTF-8 text).
  if (Buffer.byteLength(line, "utf8") !== line.length) throw new Error("line must be plain ASCII");
  // The line is built tight: a fixed word count keeps the setup quick and
  // leaves no room for a word that does not earn its place.
  const words = line.split(" ").filter((w) => w.length > 0);
  if (words.length !== EXPECTED_WORDS) {
    throw new Error(`word count drifted: ${words.length} !== ${EXPECTED_WORDS}`);
  }
  // The operator appears only as "his": the review is about him throughout,
  // and no other character is introduced.
  if (!line.includes("his entire management style")) {
    throw new Error("line must stay on the operator throughout");
  }
}

function main(): void {
  const line = reviewLine();
  validate(line);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "out";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, line, "utf8"); // no trailing newline
  const back = readFileSync(outPath, "utf8");
  if (back !== line) throw new Error("read-back mismatch");
  const sha = createHash("sha256").update(back, "utf8").digest("hex");
  console.log(`wrote ${outPath} (${back.length} chars) sha256=${sha}`);
}

main();
