// Copies what the page loads into a folder: `node scripts/site.js <folder> [--version <version>]`.
// The files come from the repository, whatever the current directory is, and nothing in the folder
// is deleted. The dashboard's workflow publishes the folder, with the dashboard built into it. The
// version (`dev` without --version) and the list of files are written into the copy's sw.js.
// The committed progress, progress/progress.json, is copied but left out of that list.
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const args = process.argv.slice(2);
const at = args.indexOf("--version");
const version = at === -1 ? "dev" : (args[at + 1] ?? "");
if (at !== -1) args.splice(at, 2);
if (args.length !== 1 || (at !== -1 && (version === "" || version.startsWith("--")))) {
  process.stderr.write("usage: node scripts/site.js <folder>\n");
  process.exit(1);
}
const target = args[0];

// Copies the files of one folder of the repository that end in the extension, into the same
// folder of the copy. Returns their paths relative to the folder, joined with /.
function copyFiles(from, extension) {
  const names = readdirSync(join(root, from)).filter((name) => name.endsWith(extension));
  for (const name of names) copyFileSync(join(root, from, name), join(target, from, name));
  return names.map((name) => `${from}/${name}`);
}

// Replaces one line of sw.js. A line that is not there stops the run: a copy with an empty list
// would publish a worker that caches nothing.
function fill(text, line, value) {
  if (!text.includes(line)) throw new Error(`sw.js has no line: ${line}`);
  return text.replace(line, () => value);
}

mkdirSync(join(target, "app"), { recursive: true });
mkdirSync(join(target, "icons"), { recursive: true });
mkdirSync(join(target, "fonts"), { recursive: true });
mkdirSync(join(target, "words"), { recursive: true });
mkdirSync(join(target, "progress"), { recursive: true });
// The page and its manifest, at the folder's top: the phone reads the manifest to put the page on
// its home screen.
const pages = ["index.html", "manifest.webmanifest"];
for (const page of pages) copyFileSync(join(root, page), join(target, page));
const files = [
  ...pages,
  ...copyFiles("app", ".js"),
  ...copyFiles("icons", ".png"),
  ...copyFiles("icons", ".svg"),
  ...copyFiles("fonts", ".woff2"),
  ...copyFiles("fonts", ".txt"),
  ...copyFiles("words", ".csv"),
];
// The committed progress (the spec's "The committed file"): published, and left out of sw.js's list,
// so that the phone asks the site for it each time and never answers it from its cache.
const committed = "progress/progress.json";
copyFileSync(join(root, committed), join(target, committed));
const worker = readFileSync(join(root, "sw.js"), "utf8");
const filled = fill(
  fill(worker, `const VERSION = "dev";`, `const VERSION = ${JSON.stringify(version)};`),
  `const FILES = [];`,
  `const FILES = ${JSON.stringify(files)};`,
);
writeFileSync(join(target, "sw.js"), filled);
process.stdout.write(`${files.length} files copied to ${target}, and sw.js for ${version}\n`);
