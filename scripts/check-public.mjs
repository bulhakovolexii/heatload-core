// Stops standards content from entering this public repository.
//
//   node scripts/check-public.mjs            tracked and new files
//   node scripts/check-public.mjs --staged   what is about to be committed
//   node scripts/check-public.mjs --hook     one file, from Claude Code hook JSON on stdin
//
// Copy detection needs the private norms repository: HEATLOAD_NORMS_DIR, or
// ../heatload-norms. Without it only file types and paths are checked.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const NORMS = process.env.HEATLOAD_NORMS_DIR ?? resolve(ROOT, "../heatload-norms");
const WORDS_IN_A_ROW = 10;
const NUMBERS_IN_A_ROW = 8;
const BINARY = /\.(pdf|docx?|xlsx?|djvu|epub|png|jpe?g|tiff?|webp|heic|zip|7z)$/i;
const PRIVATE_PATH = /^(norms|sources)\//;
const SKIP_COPY_CHECK = new Set(["package-lock.json", "LICENSE"]);
const NORMS_TEXT = new Set([".md", ".json", ".csv", ".txt"]);
const NORMS_CONTENT_DIRS = ["data", "text", "cases"];

const git = (...args) =>
  execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 });

function windows(tokens, size) {
  const result = new Set();
  for (let i = 0; i + size <= tokens.length; i++) {
    const window = tokens.slice(i, i + size);
    // Repetitive runs such as 0 0 0 0 match everywhere and prove nothing.
    if (new Set(window).size > size / 2) result.add(window.join(" "));
  }
  return result;
}

function fingerprint(text) {
  const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const numbers = (text.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => Number(n.replace(",", ".")));
  return { words: windows(words, WORDS_IN_A_ROW), numbers: windows(numbers, NUMBERS_IN_A_ROW) };
}

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (NORMS_TEXT.has(extname(entry.name))) yield path;
  }
}

function loadNorms() {
  if (!existsSync(NORMS)) return null;
  const norms = [];
  for (const name of NORMS_CONTENT_DIRS) {
    const dir = join(NORMS, name);
    if (!existsSync(dir)) continue;
    for (const path of walk(dir)) {
      norms.push({ path: relative(NORMS, path), ...fingerprint(readFileSync(path, "utf8")) });
    }
  }
  return norms;
}

function selectFiles(mode) {
  if (mode === "--hook") {
    const { tool_input: input } = JSON.parse(readFileSync(0, "utf8"));
    const path = relative(ROOT, resolve(ROOT, input?.file_path ?? ""));
    const outside = !path || path.startsWith("..") || isAbsolute(path);
    return outside ? [] : [path.split(sep).join("/")];
  }
  const args =
    mode === "--staged"
      ? ["diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"]
      : ["ls-files", "--cached", "--others", "--exclude-standard", "-z"];
  return git(...args)
    .split("\0")
    .filter(Boolean);
}

function read(file, mode) {
  if (mode === "--staged") return git("show", `:${file}`);
  const path = join(ROOT, file);
  return existsSync(path) && statSync(path).isFile() ? readFileSync(path, "utf8") : "";
}

const mode = process.argv[2];
const norms = loadNorms();
const problems = [];

for (const file of selectFiles(mode)) {
  if (BINARY.test(file) || PRIVATE_PATH.test(file)) {
    problems.push(`${file}: file type or folder not allowed in the public repository`);
    continue;
  }
  if (!norms?.length || SKIP_COPY_CHECK.has(file)) continue;
  const own = fingerprint(read(file, mode));
  for (const norm of norms) {
    const words = [...own.words].find((w) => norm.words.has(w));
    const numbers = [...own.numbers].find((n) => norm.numbers.has(n));
    if (words) problems.push(`${file}: same wording as private ${norm.path}`);
    if (numbers) problems.push(`${file}: same number sequence as private ${norm.path}`);
  }
}

if (problems.length) {
  console.error("Possible standards content in the public repository:");
  for (const problem of problems) console.error(`  - ${problem}`);
  console.error("See CONTRIBUTING.md. Rewrite or remove it; do not bypass this check.");
  process.exit(2);
}
if (mode !== "--hook") {
  console.log(
    norms?.length
      ? `Public-content check passed (compared with ${norms.length} private files).`
      : "File types checked. Copy detection SKIPPED: no private norms data found.",
  );
}
