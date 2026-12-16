#!/usr/bin/env node
// Copies the voice engine from a voice-recap checkout (0.5.1 or newer), exactly as git stores it, and writes
// the manifest that test/engine.test.mjs checks. This is the only way engine files change here.
//   node tools/sync-engine.mjs <folder of the voice-recap repository>
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const MIN_VERSION = [0, 5, 1];
const LIB_FILES = ["config", "deadline", "editor", "play", "play-runner", "proc", "quiet", "speak", "split", "stream", "stream-runner", "voices", "wav", "which"].map((n) => `lib/${n}.mjs`);

const HERE = dirname(fileURLToPath(import.meta.url));
const DEST = join(HERE, "..", "skills", "tell-me-out-loud", "scripts");

const die = (msg) => { process.stderr.write(`sync-engine: ${msg}\n`); process.exit(1); };

const arg = process.argv[2];
if (!arg) die("usage: node tools/sync-engine.mjs <folder of the voice-recap repository>");
const repo = resolve(arg);
const src = join(repo, "skills", "voice-recap", "scripts");
if (!existsSync(src)) die(`${repo} has no skills/voice-recap/scripts: is it the voice-recap repository?`);

let version;
try { version = JSON.parse(readFileSync(join(repo, "package.json"), "utf8")).version; } catch { die(`could not read the version from ${join(repo, "package.json")}`); }
const nums = String(version).split(".").map((n) => parseInt(n, 10));
if (nums.length < 3 || nums.some(Number.isNaN)) die(`unreadable version "${version}"`);
for (let i = 0; i < 3; i++) {
  if (nums[i] > MIN_VERSION[i]) break;
  if (nums[i] < MIN_VERSION[i]) die(`voice-recap ${version} is too old: the engine needs ${MIN_VERSION.join(".")} or newer`);
}

const providers = readdirSync(join(src, "providers")).filter((f) => f.endsWith(".mjs")).sort().map((f) => `providers/${f}`);
const files = [...LIB_FILES, ...providers];
for (const rel of files) {
  const from = join(src, rel);
  if (!existsSync(from)) die(`${rel} is missing in voice-recap ${version}`);
}

// An engine file that voice-recap dropped must not stay behind.
const destProviders = join(DEST, "providers");
if (existsSync(destProviders)) {
  for (const f of readdirSync(destProviders).filter((n) => n.endsWith(".mjs"))) {
    if (!providers.includes(`providers/${f}`)) rmSync(join(destProviders, f));
  }
}

const hashes = {};
for (const rel of files) {
  mkdirSync(dirname(join(DEST, rel)), { recursive: true });
  // The same bytes git stores in voice-recap (its .gitattributes says eol=lf). A Windows checkout
  // can leave CRLF in a working tree, and those extra bytes must not reach this repository.
  const bytes = Buffer.from(readFileSync(join(src, rel)).toString("latin1").replace(/\r\n/g, "\n"), "latin1");
  writeFileSync(join(DEST, rel), bytes);
  hashes[rel] = createHash("sha256").update(bytes).digest("hex");
}

// The engine uses message keys that never appear written out (ProviderError kinds, msgKey values),
// so the manifest carries every key of the source's English table.
const { MESSAGES } = await import(pathToFileURL(join(src, "lib", "i18n.mjs")).href);
const manifest = { source: "voice-recap", version, files: hashes, i18nKeys: Object.keys(MESSAGES.en).sort() };
writeFileSync(join(DEST, "engine-manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
process.stdout.write(`sync-engine: copied ${files.length} files from voice-recap ${version}\n`);
