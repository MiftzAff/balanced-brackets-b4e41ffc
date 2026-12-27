// Balanced brackets checker: one true/false verdict per input line.
// Reads the only /input/<id>.in file, writes /output/<id>.out.
// Only ( ) [ ] { } count; every other byte is ignored. A line ends at LF
// and nowhere else, so the scan is over raw bytes: UTF-8 multibyte
// sequences never contain bytes below 0x80, so no bracket or LF can hide
// inside a character, and separators like U+2028 stay inside their line.
const fs = require("fs");

const names = fs.readdirSync("/input").filter((n) => n.endsWith(".in"));
const name = names[0];
const data = fs.readFileSync("/input/" + name);

// Matching opener for each closer byte; 0 for everything else.
const openerFor = new Uint8Array(256);
openerFor[41] = 40; // ) -> (
openerFor[93] = 91; // ] -> [
openerFor[125] = 123; // } -> {

const stack = new Uint8Array(1048576);
let depth = 0;
let bad = false;
let sawByteSinceLf = false;
const out = [];

const n = data.length;
for (let i = 0; i < n; i++) {
  const b = data[i];
  if (b === 10) {
    out.push(!bad && depth === 0 ? "true\n" : "false\n");
    depth = 0;
    bad = false;
    sawByteSinceLf = false;
  } else if (!bad) {
    sawByteSinceLf = true;
    if (b === 40 || b === 91 || b === 123) {
      stack[depth++] = b;
    } else if (b === 41 || b === 93 || b === 125) {
      if (depth === 0 || stack[--depth] !== openerFor[b]) bad = true;
    }
  } else {
    sawByteSinceLf = true;
  }
}
// The brief guarantees a trailing LF; a final unterminated line, if one
// ever appeared, still earns its verdict rather than being dropped.
if (sawByteSinceLf) out.push(!bad && depth === 0 ? "true\n" : "false\n");

fs.mkdirSync("/output", { recursive: true });
fs.writeFileSync("/output/" + name.slice(0, -3) + ".out", out.join(""));
