// The logo in the browser's tab (specs/changes/tab-icon.md): index.html links icons/tab.svg, drawn
// in the colours of yusup.dev's icon, and scripts/site.js copies it and lists it in its sw.js.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { inflateSync } from "node:zlib";

const repo = fileURLToPath(new URL("../", import.meta.url));

test("S-tab-icon.1: the browser's tab shows the logo", () => {
  const html = readFileSync(join(repo, "index.html"), "utf8");
  const tag = html.match(/<link\b[^>]*\brel="icon"[^>]*>/)?.[0];
  assert.ok(tag, "index.html links no icon for the tab");
  assert.match(tag, /type="image\/svg\+xml"/, "the tab's icon is not given as an SVG");
  assert.match(tag, /href="icons\/tab\.svg"/, "the tab's icon is not icons/tab.svg");
  const svg = readFileSync(join(repo, "icons/tab.svg"), "utf8");
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, "the icon is not an SVG");
  const fills = [...svg.matchAll(/fill="([^"]*)"/g)].map(([, fill]) => fill);
  assert.deepEqual(fills, ["#7db4ff", "#000", "#000"], "the icon has not yusup.dev's colours");
});

test("S-tab-icon.2: the site carries the tab's icon, for use without a connection too", () => {
  const folder = mkdtempSync(join(tmpdir(), "woordjes-tab-"));
  try {
    const script = join(repo, "scripts/site.js");
    const { status } = spawnSync(process.execPath, [script, folder], { encoding: "utf8" });
    assert.equal(status, 0, "site.js failed");
    assert.ok(existsSync(join(folder, "icons/tab.svg")), "site.js did not copy the tab's icon");
    const worker = readFileSync(join(folder, "sw.js"), "utf8");
    assert.ok(worker.includes('"icons/tab.svg"'), "the written sw.js does not list the tab's icon");
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

// The colour of a PNG's top left pixel, for one of 8-bit RGB or RGBA. The first pixel of the first row has
// nothing to its left or above it, so every filter leaves its bytes as they are.
function corner(bytes) {
  assert.equal(bytes.toString("latin1", 1, 4), "PNG", "the icon is not a PNG");
  assert.equal(bytes[24], 8, "the icon has not 8 bits a colour");
  assert.ok([2, 6].includes(bytes[25]), "the icon is not an RGB or RGBA PNG");
  const data = [];
  for (let at = 8; at < bytes.length; at += 12 + bytes.readUInt32BE(at)) {
    const end = at + 8 + bytes.readUInt32BE(at);
    if (bytes.toString("latin1", at + 4, at + 8) === "IDAT") data.push(bytes.subarray(at + 8, end));
  }
  return `#${inflateSync(Buffer.concat(data)).toString("hex", 1, 4)}`;
}

test("S-tab-icon.3: the home screen's icons have the colour of the tab's", () => {
  const { icons } = JSON.parse(readFileSync(join(repo, "manifest.webmanifest"), "utf8"));
  assert.equal(icons.length, 2, "the manifest has not two icons");
  const svg = join(repo, "icons/tab.svg");
  const colour = existsSync(svg) ? readFileSync(svg, "utf8").match(/fill="([^"]*)"/)[1] : "#7db4ff";
  for (const { src } of icons) {
    assert.equal(
      corner(readFileSync(join(repo, src))),
      colour,
      `${src} has not the tab icon's colour`,
    );
  }
});
