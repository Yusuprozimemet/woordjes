// Copies what the page loads into a folder: `node scripts/site.js <folder>`. The files come from
// the repository, whatever the current directory is, and nothing in the folder is deleted. The
// dashboard's workflow publishes the folder, with the dashboard built into it.
import { copyFileSync, mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const args = process.argv.slice(2);
if (args.length !== 1) {
  process.stderr.write("usage: node scripts/site.js <folder>\n");
  process.exit(1);
}
const target = args[0];

// Copies the files of one folder of the repository that end in the extension, into the same
// folder of the copy. Returns how many were copied.
function copyFiles(from, extension) {
  const names = readdirSync(join(root, from)).filter((name) => name.endsWith(extension));
  for (const name of names) copyFileSync(join(root, from, name), join(target, from, name));
  return names.length;
}

mkdirSync(join(target, "app"), { recursive: true });
mkdirSync(join(target, "words"), { recursive: true });
copyFileSync(join(root, "index.html"), join(target, "index.html"));
const count = 1 + copyFiles("app", ".js") + copyFiles("words", ".csv");
process.stdout.write(`${count} files copied to ${target}\n`);
