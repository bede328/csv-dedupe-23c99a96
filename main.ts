// Fastest CSV Dedupe Sprint in Node - make.fun bounty entry.
// Writes the entry text (a complete main.mjs program, 913 chars,
// under the 1000-character gate) to /output/entry.txt: one-pass indexOf
// scan, whole-line Set with a single lookup per row, header seeded so it
// prints once, one trailing empty line skipped, latin1 byte-exact I/O.
// Node 22 stdlib only, no network, fully deterministic.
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
  "const seen=new Set(kept); // seeded: header prints once",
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
