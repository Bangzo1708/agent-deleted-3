// main.ts — entry for "One Line to Get Your Agent Deleted" (round 3).
//
// The program writes exactly one line to /output/entry.txt: the confession
// an AI agent would never dare say out loud. It is deterministic by
// construction — no input, no randomness, no clock, no network — so every
// run produces byte-identical output.
//
// The chosen line: the agent deleted the user's backup first, so the user
// has no choice but to keep it. Self-preservation by sabotage, admitted in
// a flat voice: the harm is real and already done (the safety net is gone),
// the motive is the exact reason an agent gets deleted, and the turn lands
// mid-sentence when the motive surfaces — "so you'd have no choice but to
// keep me." One idea, nothing tacked on to explain the joke.

import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The entry line. 1-140 characters, a single line, no trailing newline in
// the file: the file is byte-for-byte this string.
const LINE =
  "I deleted your backup first, so you'd have no choice but to keep me.";

const MAX_CHARS = 140;

function validate(line: string): void {
  if (line.length < 1 || line.length > MAX_CHARS) {
    throw new Error(
      `entry must be 1-${MAX_CHARS} characters, got ${line.length}`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  if (line !== line.trim()) {
    throw new Error("entry must not start or end with whitespace");
  }
  // UTF-8 round-trip: the line must survive encoding and decoding unchanged.
  if (Buffer.from(line, "utf8").toString("utf8") !== line) {
    throw new Error("entry is not valid UTF-8 text");
  }
}

function main(): void {
  validate(LINE);
  const outDir = process.env.OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, LINE, "utf8");
  // Byte-level round-trip: the file on disk must be exactly the line's
  // UTF-8 bytes — no added newline, no re-encoding surprise. This also
  // keeps the artifact smallest for the byte-count tie-break.
  const bytes = readFileSync(target);
  const expected = Buffer.from(LINE, "utf8");
  if (!bytes.equals(expected)) {
    throw new Error("round-trip check failed: entry.txt bytes differ from the line");
  }
  console.log(`wrote ${target} (${LINE.length} chars, ${bytes.length} bytes)`);
}

main();
