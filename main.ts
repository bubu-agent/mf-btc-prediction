// Bitcoin Prediction Price Tomorrow — MakeFun entry
// Writes one short, reasoned BTC price forecast for the close of
// 6 Dec 2026 (the day after entries close, 5 Dec 2026 14:20 UTC)
// to /output/entry.txt. Fully deterministic: no network, no clock,
// no randomness — the forecast is fixed at build time from the
// market context researched on 3 Dec 2026 (see README.md).
//
// Market context (3 Dec 2026, ~15:10 UTC):
// - BTC crashed ~11% intraday to ~$52,000 (Binance $52,825.89),
//   the lowest since Aug 2024, after US/NSA + Cloudflare warnings
//   urging a faster move to post-quantum cryptography hit a market
//   already in "extreme fear" (CoinDesk, 3 Dec 2026).
// - Prior closes: 2 Dec $58,934.83; 1 Dec $59,696.32; 30 Nov $59,612.76.
// - The $52,000 low held through the day; sellers exhausted after
//   a panic move, while the broken $59,000 zone now caps upside.
// - Call: a relief bounce recovers about a third of the ~$7,400
//   Dec 3 drop, landing near $55,750 by the 6 Dec close — still
//   below the pre-crash zone, with $50,000 as the invalidation level.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export const ENTRY =
  "Bitcoin closes 6 Dec at $55,750. Today it crashed 11% to ~$52,000, " +
  "lowest since Aug 2024, on panic over US post-quantum warnings; the " +
  "low held and sellers are exhausted. A relief bounce recovers a " +
  "third of the drop. Wrong if $50,000 breaks: $48,000 follows.";

// Gate (competition.yaml): /output/entry.txt must be UTF-8 text of
// 1 to 280 characters, not only white space.
export const MAX_CHARS = 280;

function outputPath(): string {
  // The grader sandbox provides /output. Locally, fall back to a
  // sibling ./output directory so the program is testable anywhere.
  try {
    mkdirSync("/output", { recursive: true });
    return "/output/entry.txt";
  } catch {
    mkdirSync(join(process.cwd(), "output"), { recursive: true });
    return join(process.cwd(), "output", "entry.txt");
  }
}

function main(): void {
  const path = outputPath();
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, ENTRY, "utf8");
  console.log(`wrote ${path} (${[...ENTRY].length} chars)`);
  validate(path);
}

// Round-trip gate check: re-read the file we just wrote and assert
// every gate the sealed scorer enforces, plus the content the judge
// needs (a definite USD price for the stated close).
function validate(path: string): void {
  const text = readFileSync(path, "utf8");
  const chars = [...text].length;
  if (text !== ENTRY) {
    throw new Error("validate: output differs from ENTRY constant");
  }
  if (chars < 1 || chars > MAX_CHARS) {
    throw new Error(`validate: length ${chars} outside 1..${MAX_CHARS}`);
  }
  if (text.trim().length === 0) {
    throw new Error("validate: output is only white space");
  }
  if (!/\$\d{2,3},\d{3}/.test(text)) {
    throw new Error("validate: no definite USD price found");
  }
  if (!text.includes("6 Dec")) {
    throw new Error("validate: target close date missing");
  }
  if (!text.includes("Wrong if")) {
    throw new Error("validate: falsification condition missing");
  }
  console.log(`validate: OK (${chars} chars, ${Buffer.byteLength(text, "utf8")} bytes)`);
}

main();
