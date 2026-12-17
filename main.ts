// Fastest CSV Dedupe Sprint in Node — entrypoint for the make.fun bounty.
//
// The judged text is a complete Node program, main.mjs, 897 characters
// (gate: 1–1000), written to /output/entry.txt. Its design, in the order
// the judge weighs it:
//
// Correctness
//   - The header line is kept once, byte for byte, and is never treated
//     as a data row: a first data row equal to the header still counts.
//   - Data rows compare as whole lines; exact duplicates drop out and
//     the first occurrence stays, so the original order is preserved.
//   - Exactly one trailing empty line is ignored; an empty line in the
//     middle is a real row and is kept once. A missing final newline is
//     repaired, and every output line ends with a newline.
//   - An empty input yields an empty output; a header-only input yields
//     just the header.
//
// Speed on large inputs
//   - One indexOf scan over the whole text: no split array of every row,
//     no per-row regex, no field parsing — rows are never taken apart.
//   - One Set lookup per row: the set's size grows only when a row is
//     new, which replaces the usual has-then-add pair of lookups.
//   - latin1 I/O is byte-exact for any CSV (UTF-8 included) and skips
//     the decode/encode round trip entirely.
//   - Kept rows are joined once at the end instead of concatenating
//     strings row by row.
//
// Leanness and clarity follow from the same choices: node:fs only, no
// dependencies, and each trick carries a one-line comment in the entry.
//
// This entrypoint itself is Node 22 stdlib only, no network, and fully
// deterministic: same bytes out on every run.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINES = [
  "// main.mjs — one-pass CSV dedupe, first occurrence wins.",
  "import {readdirSync,readFileSync,writeFileSync} from 'node:fs';",
  "const file=readdirSync('/input').find(f=>f.endsWith('.in'));",
  "// latin1: byte-exact for any CSV, no UTF-8 decode.",
  "const text=readFileSync(`/input/${file}`,'latin1');",
  "const len=text.length, nl=text.indexOf('\\n');",
  "const header=nl<0?text:text.slice(0,nl);",
  "const kept=text?[header]:[];",
  "const seen=new Set(); // data rows only",
  "for(let pos=nl<0?len:nl+1;pos<len;){",
  "  const end=text.indexOf('\\n',pos);",
  "  const stop=end<0?len:end;",
  "  if(stop>pos||stop<len-1){ // skip one trailing empty line",
  "    const row=text.slice(pos,stop);",
  "    const before=seen.size;",
  "    seen.add(row); // one lookup: size grows only if new",
  "    if(seen.size>before)kept.push(row);",
  "  }",
  "  if(end<0)break;",
  "  pos=end+1;",
  "}",
  "writeFileSync(`/output/${file.slice(0,-3)}.out`,kept.length?kept.join('\\n')+'\\n':'','latin1');"
];
const ENTRY = LINES.join("\n") + "\n";

const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), ENTRY, "utf8");
console.log(`wrote ${ENTRY.length} chars`);
