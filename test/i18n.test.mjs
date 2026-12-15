import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { t, MESSAGES } from "../skills/tell-me-out-loud/scripts/lib/i18n.mjs";

const SCRIPTS = fileURLToPath(new URL("../skills/tell-me-out-loud/scripts/", import.meta.url));
const manifest = JSON.parse(readFileSync(join(SCRIPTS, "engine-manifest.json"), "utf8"));

// Message keys that exist only in voice-recap's own table and that no engine file uses.
// Everything else the engine can ask for must exist here, in both languages.
const ONLY_IN_VOICE_RECAP = [
  "hook_reason", // the Stop hook speaks to the agent; this project has no hooks
  "history_period_one", // the "recap of a period" digest belongs to voice-recap
  "history_period_range", // same
  "history_source_claude", // same
  "history_git_only", // same
  "history_unrecognized", // same
  "history_nothing", // same
  "history_asked", // same
  "history_answer", // same
  "history_git_header", // same
  "history_git_more", // same
  "history_trim_answers", // same
  "history_trim_turns", // same
];

test("t picks Portuguese for pt*, English otherwise", () => {
  const pt = t("pt-BR", "too_long", { max: 6000 });
  assert.match(pt, /6000/);
  assert.match(pt, /encurt/i);
  const en = t("en", "too_long", { max: 6000 });
  assert.match(en, /6000/);
  assert.match(en, /shorter/i);
  assert.equal(t("de", "too_long", { max: 9 }), t("en", "too_long", { max: 9 }));
  assert.equal(t("pt", "too_long", { max: 9 }), t("pt-PT", "too_long", { max: 9 }));
});

test("unknown key returns the key itself", () => {
  assert.equal(t("en", "nope_not_here"), "nope_not_here");
});

test("en and pt have exactly the same keys", () => {
  const en = Object.keys(MESSAGES.en).sort(), pt = Object.keys(MESSAGES.pt).sort();
  assert.deepEqual(pt, en);
});

// Built from code points so this file itself carries no dash character.
const DASHES = new RegExp(`[${String.fromCharCode(0x2013)}${String.fromCharCode(0x2014)}]`);

test("no message is empty, and none uses an em dash or an en dash", () => {
  for (const lang of ["en", "pt"]) {
    for (const [k, v] of Object.entries(MESSAGES[lang])) {
      assert.ok(typeof v === "string" && v.trim() !== "", `${lang}.${k} is empty`);
      assert.doesNotMatch(v, DASHES, `${lang}.${k} has a dash`);
    }
  }
});

test("messages talk about text, never about a recap", () => {
  for (const lang of ["en", "pt"]) {
    for (const [k, v] of Object.entries(MESSAGES[lang])) {
      assert.doesNotMatch(v, /recap|resumo/i, `${lang}.${k}`);
    }
  }
});

test("the TOL keys exist and say what the plan wants", () => {
  assert.equal(t("en", "repeated"), "Playing the last audio again.");
  assert.equal(t("pt", "repeated"), "Tocando de novo o último áudio.");
  assert.equal(t("en", "nothing_to_repeat"), "There is nothing to play again yet.");
  assert.equal(t("pt", "nothing_to_repeat"), "Ainda não há nada para tocar de novo.");
  assert.match(t("en", "too_long", { max: 6000 }), /in parts \(under 6000 characters each\)/);
  assert.match(t("pt", "too_long", { max: 6000 }), /em partes \(menos de 6000 caracteres cada\)/);
});

test("failure messages are plain words for the person: what to say to the agent, no commands", () => {
  for (const lang of ["en", "pt"]) {
    for (const k of Object.keys(MESSAGES[lang])) {
      if (k === "usage") continue; // read by the agent
      assert.doesNotMatch(MESSAGES[lang][k], /tell-me-out-loud\.mjs|config set|--\w+|stdin|env(ironment)? var/i, `${lang}.${k}`);
    }
  }
  for (const k of ["no_key", "auth"]) assert.match(t("en", k, { provider: "xai" }), /Tell your agent/);
  assert.match(t("pt", "no_key", { provider: "xai" }), /Diga ao seu agente/);
});

test("both languages use the same placeholders", () => {
  const holes = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
  for (const k of Object.keys(MESSAGES.en)) assert.equal(holes(MESSAGES.pt[k]), holes(MESSAGES.en[k]), k);
});

test("every key the engine uses exists in en and pt", () => {
  assert.ok(manifest.i18nKeys.length > 30);
  for (const k of manifest.i18nKeys) {
    if (ONLY_IN_VOICE_RECAP.includes(k)) continue;
    assert.ok(k in MESSAGES.en, `missing en: ${k}`);
    assert.ok(k in MESSAGES.pt, `missing pt: ${k}`);
  }
  for (const k of ONLY_IN_VOICE_RECAP) assert.ok(manifest.i18nKeys.includes(k), `${k} is excluded here but voice-recap no longer has it: update the list`);
});

test("every key written in the engine code exists in en and pt", () => {
  const forms = [
    /\bt\(\s*[^,()]+,\s*"(\w+)"/g, // t(lang, "key")
    /new (?:SpeakError|ProviderError)\(\s*"(\w+)"/g, // SpeakError("key"), ProviderError("kind")
    /msgKey\s*=\s*"(\w+)"/g, // this.msgKey = "key"
  ];
  const engineFiles = Object.keys(manifest.files).map((rel) => join(SCRIPTS, rel));
  const found = new Set();
  for (const file of engineFiles) {
    const src = readFileSync(file, "utf8");
    for (const re of forms) for (const m of src.matchAll(re)) found.add(m[1]);
  }
  assert.ok(found.size > 10, "the scan found almost nothing: is the pattern broken?");
  for (const k of found) {
    assert.ok(k in MESSAGES.en, `the engine uses "${k}" but en has no such message`);
    assert.ok(k in MESSAGES.pt, `the engine uses "${k}" but pt has no such message`);
  }
});
