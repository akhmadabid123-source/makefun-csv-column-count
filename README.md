# makefun-csv-column-count

![Node.js 22](https://img.shields.io/badge/runtime-Node.js%2022-339933)
![License: MIT](https://img.shields.io/badge/license-MIT-blue)
![make.fun first-to-pass](https://img.shields.io/badge/make.fun-first--to--pass%20%C2%B7%20CSV%20column%20count-orange)

Entry for the make.fun bounty **“First to pass: CSV column count”**
(<https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78>):
for each line of a CSV text file, write how many fields it holds — one plain
decimal integer per line, in input order, compared byte for byte.

## The scanner, to the letter

- A double-quote (`"`, U+0022) toggles the in-quotes flag **wherever it
  stands**, not only at the start of a field — except a double-quote
  immediately followed by another double-quote **while inside quotes**,
  which consumes both as one literal quote and leaves the flag on.
- A comma (`,`, U+002C) while the flag is off ends the current field, so a
  line's field count is one more than its outside-quote commas. An empty
  line has one field; a line of commas has one field more than its commas;
  a line of double-quotes alone has one field.
- A line ends at an LF and nowhere else. Every line ends with an LF, the
  last one too; a file whose last line is empty ends in two LFs. There is
  no CR anywhere, and every other control or separator character (vertical
  tab, form feed, U+001C–U+001F, U+0085, U+2028, U+2029, NUL, a byte-order
  mark) is part of its line, never a line break.
- Only the comma and the double-quote mean anything: a backslash escapes
  nothing, and single quotes, semicolons, tabs, blanks and the commas and
  quotation marks of other scripts are ordinary characters. What stands
  between a closing quote and the next comma changes nothing.
- An unclosed double-quote keeps the flag on to the end of its line; the
  next line starts with the flag off again.

So `say "hi, there", ok` has 2 fields, `"a,b" ,c` has 2 (not the 3 the
brief first printed), and `"he said ""hi"""` is a single field.

## How it works

`main.ts` (plain JavaScript, Node.js 22 standard library only) scans the
raw bytes of the input in a single pass. That is exact, not approximate:
the input is valid UTF-8, and the bytes for LF (`0x0A`), double-quote
(`0x22`) and comma (`0x2C`) never occur inside a multi-byte UTF-8
sequence — so every such byte is that character, and every other byte
belongs to a character the scanner ignores. No decoding, no CSV library
(whose quoting rules differ from this scanner), no recursion, and no
per-character allocation: files up to 12,000,000 bytes / 500,000 lines,
including a 70,000-field line, finish far inside the 3–12 second caps.

## Harness contract (program/v1)

- The program is `main.ts` at the repository root, started as
  `node /bot/main.ts` with no argument; standard input is empty and
  nothing is printed.
- It reads the only file in `/input`, `<id>.in`, and writes the answer to
  `/output/<id>.out`: one decimal field count per input line, each
  followed by an LF, nothing else.
- `INPUT_DIR` / `OUTPUT_DIR` environment variables may override those
  directories for local testing; the grader sets neither.
- Deterministic: two runs write identical bytes.

## Local check

```sh
mkdir -p /tmp/in /tmp/out
cp <kit>/examples/input/ex3-corners.in /tmp/in/
INPUT_DIR=/tmp/in OUTPUT_DIR=/tmp/out node main.ts
diff /tmp/out/ex3-corners.out <kit>/examples/reference/ex3-corners.out
```

Verified against all five public examples shipped in the kit
(`ex1-brief`, `ex2-brief`, `ex3-corners`, `p1-practice`, `p2-lines`),
byte for byte, twice with identical output.

## License

MIT — see [LICENSE](LICENSE).
