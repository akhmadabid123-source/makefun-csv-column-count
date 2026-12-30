// makefun-csv-column-count — "First to pass: CSV column count" (make.fun)
//
// For each input line, write how many CSV fields it holds by the brief's
// scanner, taken to the letter:
//
//   * A double-quote (U+0022) toggles the in-quotes flag wherever it stands,
//     not only at the start of a field — EXCEPT a double-quote immediately
//     followed by another double-quote while inside quotes, which consumes
//     both as one literal quote and leaves the flag on.
//   * A comma (U+002C) while the flag is off ends the current field, so the
//     field count of a line is one more than its outside-quote commas; an
//     empty line has one field.
//   * A line ends at an LF and nowhere else. Every line ends with an LF, the
//     last one too, and no further line follows it; a file whose last line
//     is empty ends in two LFs. No file holds a CR; every other control or
//     separator character (VT, FF, U+001C–U+001F, U+0085, U+2028, U+2029,
//     NUL, a byte-order mark, ...) is part of its line.
//   * Only the comma and the double-quote mean anything. A backslash escapes
//     nothing; single quotes, semicolons, tabs, blanks, look-alike commas
//     and quotation marks of other scripts are ordinary characters.
//   * An unclosed double-quote keeps the flag on to the end of its line;
//     the next line starts with the flag off again.
//   * The answer is compared byte for byte: for each input line, in order,
//     its field count as a plain decimal integer, then an LF.
//
// The scan runs over the raw bytes of the file. That is exact, not an
// approximation: the input is valid UTF-8, and the bytes for LF (0x0A),
// double-quote (0x22) and comma (0x2C) never occur inside a multi-byte
// UTF-8 sequence, so every byte equal to one of them is that character,
// and every other byte belongs to some other character that the scanner
// ignores. One pass, no decoding, no per-line allocation beyond the
// answer strings, no recursion — a 12,000,000-byte file of 500,000 lines
// with a 70,000-field line is handled in well under the time caps.
//
// Harness (program/v1): the only file in /input is <id>.in; the answer
// goes to /output/<id>.out. The program gets no argument and prints
// nothing. INPUT_DIR / OUTPUT_DIR may override the directories for local
// testing; the grader sets neither.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const LF = 0x0a;
const QUOTE = 0x22;
const COMMA = 0x2c;

function countFieldsPerLine(buf) {
  const answers = [];
  let fields = 1; // one more than the outside-quote commas seen so far
  let inQuotes = false;
  const n = buf.length;
  for (let i = 0; i < n; i++) {
    const b = buf[i];
    if (b === LF) {
      answers.push(fields);
      fields = 1;
      inQuotes = false; // the flag never carries into the next line
    } else if (b === QUOTE) {
      if (inQuotes && buf[i + 1] === QUOTE) {
        i++; // doubled quote inside quotes: one literal quote, flag stays on
      } else {
        inQuotes = !inQuotes;
      }
    } else if (b === COMMA && !inQuotes) {
      fields++;
    }
    // Every other byte is part of the line and changes nothing.
  }
  // The brief guarantees a trailing LF, so the loop above has already
  // emitted every line. This only guards a file that breaks the brief:
  // a final line with no LF still gets its count, an empty file gets none.
  if (n > 0 && buf[n - 1] !== LF) answers.push(fields);
  return answers;
}

function main() {
  const inputDir = process.env.INPUT_DIR || "/input";
  const outputDir = process.env.OUTPUT_DIR || "/output";
  const names = readdirSync(inputDir).filter((name) => name.endsWith(".in"));
  names.sort();
  mkdirSync(outputDir, { recursive: true });
  for (const name of names) {
    const buf = readFileSync(join(inputDir, name));
    const answers = countFieldsPerLine(buf);
    const text = answers.length === 0 ? "" : answers.join("\n") + "\n";
    writeFileSync(join(outputDir, name.slice(0, -3) + ".out"), text, "utf8");
  }
}

main();
