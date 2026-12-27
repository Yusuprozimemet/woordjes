// The page on the home screen (the spec's C07.7): index.html links the manifest and the 192 pixel
// icon, the manifest holds what a phone reads to add the page, each icon is a PNG of the size it
// says, and scripts/site.js copies the three and lists them in the sw.js it writes.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const repo = fileURLToPath(new URL("../", import.meta.url));

// The href of the first <link> whose rel is the one given, or undefined.
function linked(html, rel) {
  for (const [tag] of html.matchAll(/<link\b[^>]*>/g)) {
    if (tag.includes(`rel="${rel}"`)) return tag.match(/href="([^"]*)"/)?.[1];
  }
  return undefined;
}

// A PNG's size as `<width>x<height>`, read from its IHDR header; null for a file that is not a PNG.
function pngSize(bytes) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (bytes.length < 24 || !bytes.subarray(0, 8).equals(signature)) return null;
  if (bytes.toString("ascii", 12, 16) !== "IHDR") return null;
  return `${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`;
}

// The list of files site.js wrote into the copy's sw.js.
function listed(folder) {
  const text = readFileSync(join(folder, "sw.js"), "utf8");
  const line = text.match(/^const FILES = (\[.*\]);\r?$/m);
  assert.ok(line, "the written sw.js has no list");
  return JSON.parse(line[1]);
}

test("C07.7: the page can be put on the home screen", () => {
  assert.ok(existsSync(join(repo, "manifest.webmanifest")), "there is no manifest.webmanifest");
  const html = readFileSync(join(repo, "index.html"), "utf8");
  assert.equal(
    linked(html, "manifest"),
    "manifest.webmanifest",
    "index.html does not link the manifest",
  );
  const manifest = JSON.parse(readFileSync(join(repo, "manifest.webmanifest"), "utf8"));
  assert.equal(manifest.name, "Woordjes", "the manifest's name is not Woordjes");
  assert.equal(manifest.display, "standalone", "the manifest's display is not standalone");
  assert.equal(manifest.start_url, "./", "the manifest's start_url is not ./");
  assert.equal(manifest.scope, "./", "the manifest's scope is not ./");
  const icons = {};
  for (const size of ["192x192", "512x512"]) {
    const icon = (manifest.icons ?? []).find(
      (each) => each.sizes === size && each.type === "image/png",
    );
    assert.ok(icon, `the manifest has no ${size} PNG icon`);
    const path = join(repo, icon.src);
    assert.ok(existsSync(path), `the ${size} icon's file is not there`);
    assert.equal(pngSize(readFileSync(path)), size, `the ${size} icon is not a PNG of that size`);
    icons[size] = icon.src;
  }
  assert.equal(
    linked(html, "apple-touch-icon"),
    icons["192x192"],
    "index.html does not link the 192 pixel icon as apple-touch-icon",
  );

  const folder = mkdtempSync(join(tmpdir(), "woordjes-home-"));
  try {
    const script = join(repo, "scripts/site.js");
    const { status } = spawnSync(process.execPath, [script, folder, "--version", "abc"], {
      encoding: "utf8",
    });
    assert.equal(status, 0, "site.js failed");
    const list = listed(folder);
    for (const file of ["manifest.webmanifest", icons["192x192"], icons["512x512"]]) {
      assert.ok(existsSync(join(folder, file)), `site.js did not copy ${file}`);
      assert.ok(list.includes(file), `the written sw.js does not list ${file}`);
    }
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
