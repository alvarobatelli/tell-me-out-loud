import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const SKILL_DIR = fileURLToPath(new URL("../skills/tell-me-out-loud/", import.meta.url));
const text = readFileSync(join(SKILL_DIR, "SKILL.md"), "utf8");

// The SKILL.md is split into its frontmatter (key: value lines) and its body.
const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
assert.ok(m, "SKILL.md must start with a frontmatter block");
const front = Object.fromEntries(m[1].split("\n").map((l) => { const i = l.indexOf(":"); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
const body = m[2];

// Built from code points so this file itself carries no dash character.
const DASHES = new RegExp(`[${String.fromCharCode(0x2013)}${String.fromCharCode(0x2014)}]`);

test("the frontmatter has name, description and the one allowed command", () => {
  assert.equal(front.name, "tell-me-out-loud");
  assert.ok(front.description && front.description.length > 200, "description");
  assert.doesNotMatch(front.description, /: /, "a colon and a space would break the YAML of a plain description");
  assert.ok(front["allowed-tools"], "allowed-tools");
  assert.match(front["allowed-tools"], /^Bash\(node "\$\{CLAUDE_SKILL_DIR\}\/scripts\/tell-me-out-loud\.mjs" \*\)$/);
  assert.ok(existsSync(join(SKILL_DIR, "scripts", "tell-me-out-loud.mjs")), "the script the skill points to exists");
});

test("the description has English and Portuguese triggers and the limits", () => {
  const d = front.description;
  for (const trigger of ["tell me out loud", "read it out loud", "say it out loud", "read this aloud"]) assert.ok(d.includes(trigger), trigger);
  for (const trigger of ["diga em voz alta", "fala alto", "lê em voz alta", "me conta em voz alta"]) assert.ok(d.includes(trigger), trigger);
  assert.match(d, /latest news/i);
  assert.match(d, /say it again/i);
  assert.match(d, /voice-recap/, "work summaries belong to voice-recap");
  assert.match(d, /text/i);
  assert.match(d, /never use this skill on your own|do not use this skill on your own/i, "it never speaks without being asked");
});

test("news mode: never from memory, and no source and date means no story", () => {
  assert.match(body, /never[^.\n]*from memory/i);
  assert.match(body, /no source[^.\n]*no story|without a source[^.\n]*(not|never)/i);
  assert.match(body, /no search tool|without a search tool/i);
  assert.match(body, /no date confirmed/i);
  assert.match(body, /last30days/);
});

test("the body covers the sections of the design", () => {
  for (const s of ["## When to use", "## Run the script", "## Write for the ear", "## News mode", "## Reading the text word for word", "## Privacy", "## Language", "## What the person says", "## States", "## Change settings", "### Add a key", "## When something fails"]) {
    assert.ok(body.includes(s), `missing section: ${s}`);
  }
  assert.match(body, /shared with voice-recap/i, "the settings are shared");
  assert.match(body, /6,000 characters/);
  assert.match(body, /timeout: 180000/);
  assert.match(body, /continue|continua/i);
  assert.match(body, /node: command not found/);
});

test("it never speaks a recap of the agent's own work and never reads a whole article", () => {
  assert.match(body, /voice-recap/);
  assert.match(body, /never read[^.\n]*(whole|entire|full)[^.\n]*article|article[^.\n]*never[^.\n]*read[^.\n]*(whole|entire|full)/i);
});

test("no dash characters and nothing private", () => {
  assert.doesNotMatch(text, DASHES);
  assert.doesNotMatch(text, /[A-Z]:[\/]/, "no drive paths");
  assert.doesNotMatch(text, /\/Users\//);
});

test("the skill names the local voice journey and keeps the description short enough", () => {
  assert.ok(front.description.length <= 1024, `description is ${front.description.length} characters`);
  for (const word of ["detect-local", "local-command", "local-server"]) assert.ok(body.includes(word), word);
  for (const phrase of ["use my Kokoro", "use my local voice", "usa o meu Kokoro", "usa a minha voz local"]) {
    assert.ok(front.description.includes(phrase), `${phrase} is in the description, where the skill is chosen`);
  }
  assert.match(body, /clear yes/i, "the exact command is shown and a clear yes is asked before editing config.json");
  assert.match(body, /never through `config set`/);
  assert.match(body, /minute and a half/i, "a local voice can be slow without a graphics card");
  assert.match(body, /timeout: 180000/);
});

test("version 0.3.0 in package.json, plugin.json and the changelog, with the 0.2.0 section kept", () => {
  const read = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
  assert.equal(JSON.parse(read("../package.json")).version, "0.3.0");
  assert.equal(JSON.parse(read("../.claude-plugin/plugin.json")).version, "0.3.0");
  const log = read("../CHANGELOG.md");
  assert.match(log, /^## \[0\.3\.0\] - 2026-12-15$/m);
  assert.match(log, /^## \[0\.2\.0\] - 2026-12-15$/m);
  assert.ok(log.indexOf("## [0.3.0]") < log.indexOf("## [0.2.0]"));
  assert.ok(log.indexOf("## [0.2.0]") < log.indexOf("## [0.1.0]"));
  assert.doesNotMatch(log, DASHES);
  assert.ok(log.slice(log.indexOf("## [0.3.0]"), log.indexOf("## [0.2.0]")).includes("voice-recap 0.5.1"));
  const section = log.slice(log.indexOf("## [0.2.0]"), log.indexOf("## [0.1.0]"));
  for (const word of ["local-server", "local-command", "detect-local", "LOCAL_TTS_API_KEY", "voice-recap 0.5.0"]) assert.ok(section.includes(word), word);
});
