// The voice engine is a copy of voice-recap's, made only by tools/sync-engine.mjs.
// These tests fail if a copied file was edited by hand, forgotten, or points at a file that is not here.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SCRIPTS = join(ROOT, "skills", "tell-me-out-loud", "scripts");
const manifest = JSON.parse(readFileSync(join(SCRIPTS, "engine-manifest.json"), "utf8"));

const LIB_ENGINE = ["config", "deadline", "editor", "play", "play-runner", "proc", "quiet", "speak", "split", "stream", "stream-runner", "voices", "wav", "which"].map((n) => `lib/${n}.mjs`);

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p)); else out.push(p);
  }
  return out;
}

const sha256 = (file) => createHash("sha256").update(readFileSync(file)).digest("hex");

test("engine files match the manifest", () => {
  const files = Object.keys(manifest.files);
  assert.ok(files.length > 0, "the manifest lists no files: run tools/sync-engine.mjs");
  for (const rel of files) {
    const file = join(SCRIPTS, rel);
    assert.ok(existsSync(file), `${rel} is listed in the manifest but missing. Run: node tools/sync-engine.mjs <voice-recap folder>`);
    assert.equal(sha256(file), manifest.files[rel],
      `${rel} differs from the manifest. Never edit engine files by hand: run node tools/sync-engine.mjs <voice-recap folder>`);
  }
});

test("engine files use LF line endings", () => {
  for (const rel of Object.keys(manifest.files)) {
    assert.ok(!readFileSync(join(SCRIPTS, rel)).includes(13), `${rel} has a carriage return`);
  }
});

test("no engine file is missing from the manifest", () => {
  const listed = new Set(Object.keys(manifest.files));
  for (const f of readdirSync(join(SCRIPTS, "providers")).filter((n) => n.endsWith(".mjs"))) {
    assert.ok(listed.has(`providers/${f}`), `providers/${f} is not in the manifest`);
  }
  for (const rel of LIB_ENGINE) assert.ok(listed.has(rel), `${rel} is not in the manifest`);
});

test("every relative import resolves", () => {
  const re = /(?:\bfrom\s*|\bimport\s*\(?\s*)["'](\.{1,2}\/[^"']+)["']/g;
  let checked = 0;
  for (const file of walk(SCRIPTS).filter((f) => f.endsWith(".mjs"))) {
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(re)) {
      checked++;
      assert.ok(existsSync(resolve(dirname(file), m[1])), `${file} imports ${m[1]}, which does not exist`);
    }
  }
  assert.ok(checked > 20, "the import check found almost nothing: is the pattern broken?");
});

test("engine version is at least 0.5.1", () => {
  assert.equal(manifest.source, "voice-recap");
  const [maj, min, patch] = String(manifest.version).split(".").map(Number);
  assert.ok(maj > 0 || min > 5 || (min === 5 && patch >= 1), `engine version ${manifest.version} is older than 0.5.1`);
});

test("the manifest lists the message keys of the engine's source, sorted", () => {
  assert.ok(manifest.i18nKeys.length > 30);
  assert.deepEqual([...manifest.i18nKeys].sort(), manifest.i18nKeys);
});
