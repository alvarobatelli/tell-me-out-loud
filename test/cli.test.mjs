import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "../skills/tell-me-out-loud/scripts/lib/i18n.mjs";
import { pcmToWav } from "../skills/tell-me-out-loud/scripts/lib/wav.mjs";
import { tmpHome, cleanup, cleanEnv } from "./helpers.mjs";

const CLI = fileURLToPath(new URL("./cli-entry.mjs", import.meta.url));

function run(home, args, { input = "", env = {} } = {}) {
  return spawnSync(process.execPath, [CLI, ...args], {
    env: cleanEnv(home, env), input, encoding: "utf8", timeout: 20000,
  });
}

const wavs = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".wav")) : []);

// A pretend voice-recap recording: a real WAV and its last.json, in the folder voice-recap uses.
function plantVoiceRecapAudio(home) {
  const dir = join(home, "recaps");
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "20261201-090000.wav");
  writeFileSync(file, pcmToWav(Buffer.alloc(4800), 24000));
  writeFileSync(join(dir, "last.json"), JSON.stringify({ file, at: Date.now() }));
  return file;
}

test("speak saves the audio in out-loud, writes last.json and spoke.json, and never uses recaps", () => {
  const h = tmpHome();
  const r = run(h, ["speak", "--lang", "pt-BR"], { input: "Concluído. Tudo certo." });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Falei 22 caracteres com system/);
  assert.equal(wavs(join(h, "out-loud")).length, 1);
  const last = JSON.parse(readFileSync(join(h, "out-loud", "last.json"), "utf8"));
  assert.ok(last.file.includes("out-loud") && existsSync(last.file));
  assert.equal(existsSync(join(h, "spoke.json")), true, "spoke.json tells voice-recap that something spoke");
  assert.equal(existsSync(join(h, "recaps")), false, "nothing goes to voice-recap's folder");
  assert.equal(existsSync(join(h, "config.json")), false, "the settings were not touched");
  assert.equal(existsSync(join(h, "playing.json")), false);
  cleanup(h);
});

test("test uses the same folder as speak and leaves voice-recap's last recording alone", () => {
  const h = tmpHome();
  const decoy = plantVoiceRecapAudio(h);
  const before = readFileSync(join(h, "recaps", "last.json"), "utf8");
  const r = run(h, ["test", "--lang", "en"]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(wavs(join(h, "out-loud")).length, 1);
  assert.equal(readFileSync(join(h, "recaps", "last.json"), "utf8"), before);
  assert.deepEqual(wavs(join(h, "recaps")), ["20261201-090000.wav"]);
  assert.ok(existsSync(decoy));
  cleanup(h);
});

test("repeat plays the last request again; a new folder has nothing to repeat", () => {
  const h = tmpHome();
  const none = run(h, ["repeat"]);
  assert.equal(none.status, 0, none.stderr);
  assert.equal(none.stdout.trim(), t("en", "nothing_to_repeat"));
  assert.equal(run(h, ["speak", "--lang", "en"], { input: "Done." }).status, 0);
  const r = run(h, ["repeat"]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trim(), t("en", "repeated"));
  assert.equal(run(h, ["repeat", "--x", "1"]).status, 1, "repeat takes no options");
  cleanup(h);
});

test("repeat never plays voice-recap's last recording", () => {
  const h = tmpHome();
  plantVoiceRecapAudio(h);
  // Only voice-recap spoke: for this program there is nothing to repeat.
  const none = run(h, ["repeat"]);
  assert.equal(none.status, 0, none.stderr);
  assert.equal(none.stdout.trim(), t("en", "nothing_to_repeat"));
  // After a request of its own, repeat names its own file (no player: the path is printed).
  assert.equal(run(h, ["speak", "--lang", "en"], { input: "Done." }).status, 0);
  const r = run(h, ["repeat"], { env: { TOL_TEST_PLAYER: "none" } });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(r.stdout.includes("out-loud"), r.stdout);
  assert.ok(!r.stdout.includes("recaps"), r.stdout);
  cleanup(h);
});

test("six requests in a row keep only the last 5 recordings, whatever keep_audio says", () => {
  const h = tmpHome();
  assert.equal(run(h, ["config", "set", "keep_audio", "20"]).status, 0);
  for (let i = 1; i <= 6; i++) {
    const r = run(h, ["speak", "--lang", "en"], { input: `Request number ${i}.` });
    assert.equal(r.status, 0, r.stderr);
  }
  assert.equal(wavs(join(h, "out-loud")).length, 5);
  assert.match(readFileSync(join(h, "config.json"), "utf8"), /"keep_audio": ?20/, "the person's setting is unchanged");
  cleanup(h);
});

test("history and --auto belong to voice-recap: both are refused", () => {
  const h = tmpHome();
  const hist = run(h, ["history", "--from", "2026-12-01", "--to", "2026-12-02"]);
  assert.equal(hist.status, 1);
  assert.match(hist.stderr, /Usage/);
  const auto = run(h, ["speak", "--auto", "--lang", "en"], { input: "Done." });
  assert.equal(auto.status, 1);
  assert.match(auto.stderr, /--auto/);
  const hook = run(h, ["hook", "stop"]);
  assert.equal(hook.status, 1);
  assert.equal(wavs(join(h, "out-loud")).length, 0);
  cleanup(h);
});

test("a text over 6,000 characters is refused with the too_long message of this program", () => {
  const h = tmpHome();
  const r = run(h, ["speak", "--lang", "en"], { input: "a".repeat(6001) });
  assert.equal(r.status, 1);
  assert.equal(r.stderr.trim(), t("en", "too_long", { max: 6000 }));
  assert.match(r.stderr, /in parts/);
  assert.equal(wavs(join(h, "out-loud")).length, 0);
  const ok = run(h, ["speak", "--lang", "en"], { input: "Hello there. ".repeat(400) });
  assert.equal(ok.status, 0, ok.stderr);
  cleanup(h);
});

test("config set speed 3 exits 1 with the config_invalid message", () => {
  const h = tmpHome();
  const r = run(h, ["config", "set", "speed", "3"]);
  assert.equal(r.status, 1);
  assert.equal(r.stderr.trim(), t("en", "config_invalid", { detail: "speed must be between 0.5 and 2.0" }));
  assert.equal(existsSync(join(h, "config.json")), false, "nothing was saved");
  cleanup(h);
});

test("config set / show round trip, and show never prints a key", () => {
  const h = tmpHome();
  assert.equal(run(h, ["config", "set", "voices.gemini.pt", "Kore"]).status, 0);
  assert.equal(run(h, ["config", "set", "speed", "1.2"]).status, 0);
  writeFileSync(join(h, "keys.env"), "XAI_API_KEY=test-key-123\n");
  const r = run(h, ["config", "show"], { env: { GEMINI_API_KEY: "test-key-456" } });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /speed: 1.2/);
  assert.match(r.stdout, /"Kore"/);
  assert.match(r.stdout, /xai: configured \(key file\)/);
  assert.match(r.stdout, /gemini: configured \(environment\) \(experimental\)/);
  assert.match(r.stdout, /minimax: missing/);
  assert.ok(!/test-key-/.test(r.stdout));
  cleanup(h);
});

test("config set keeps a value that starts with dashes", () => {
  const h = tmpHome();
  assert.equal(run(h, ["config", "set", "style", "--calm and warm"]).status, 0);
  assert.match(run(h, ["config", "show"]).stdout, /style: --calm and warm/);
  cleanup(h);
});

test("speak with empty stdin fails with empty_text; unknown command prints usage", () => {
  const h = tmpHome();
  const r = run(h, ["speak"]);
  assert.equal(r.status, 1);
  assert.equal(r.stderr.trim(), t("en", "empty_text"));
  const u = run(h, ["wat"]);
  assert.equal(u.status, 1);
  assert.equal(u.stderr.trim(), t("en", "usage"));
  assert.match(u.stderr, /tell-me-out-loud\.mjs/);
  cleanup(h);
});

test("an unconfigured provider falls back to the system voice with the reason", () => {
  const h = tmpHome();
  assert.equal(run(h, ["config", "set", "provider", "xai"]).status, 0);
  const r = run(h, ["speak", "--lang", "en"], { input: "Done." });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(r.stdout.includes(t("en", "no_key", { provider: "xai" })));
  assert.ok(r.stdout.includes(t("en", "fallback_system", { provider: "xai" })));
  cleanup(h);
});

test("speak --provider and --voice apply to that one request only and save nothing", () => {
  const h = tmpHome();
  const p = run(h, ["speak", "--provider", "minimax", "--lang", "en"], { input: "Done." });
  assert.equal(p.status, 0, p.stderr);
  assert.ok(p.stdout.includes(t("en", "no_key", { provider: "minimax" })));
  const v = run(h, ["speak", "--voice", "fake-en", "--lang", "en"], { input: "Done." });
  assert.equal(v.status, 0, v.stderr);
  assert.match(v.stdout, /voice: fake-en/);
  assert.equal(existsSync(join(h, "config.json")), false);
  cleanup(h);
});

test("an unknown provider is refused with the list of providers", () => {
  const h = tmpHome();
  for (const cmd of ["speak", "test"]) {
    const r = run(h, [cmd, "--provider", "nope"], { input: "Done." });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /nope/);
    assert.match(r.stderr, /minimax/);
  }
  cleanup(h);
});

test("unknown or incomplete options are refused, never ignored", () => {
  const h = tmpHome();
  for (const args of [["stop", "--x"], ["config", "show", "--foo", "1"], ["voices", "--bar", "1"], ["speak", "--lang"], ["speak", "--colour", "red"], ["key", "xai", "--what", "1"]]) {
    const r = run(h, args, { input: "Done." });
    assert.equal(r.status, 1, args.join(" "));
    assert.match(r.stderr, /--/, args.join(" "));
  }
  cleanup(h);
});

test("stop with nothing playing, and voices with the fake provider", () => {
  const h = tmpHome();
  assert.equal(run(h, ["stop"]).stdout.trim(), t("en", "nothing_playing"));
  const v = run(h, ["voices", "--lang", "pt-BR"]);
  assert.equal(v.status, 0, v.stderr);
  assert.match(v.stdout.split("\n")[0], /^fake-pt\t/);
  cleanup(h);
});

test("voices for a service without a key names that service, not the saved one", () => {
  const h = tmpHome();
  const r = run(h, ["voices", "--provider", "minimax"]);
  assert.equal(r.status, 1);
  assert.ok(r.stderr.includes(t("en", "no_key", { provider: "minimax" })), r.stderr);
  assert.ok(!r.stderr.includes("system"));
  cleanup(h);
});

test("without a sound player the first line does not claim it was spoken", () => {
  const h = tmpHome();
  const r = run(h, ["speak", "--lang", "en"], { input: "Done.", env: { TOL_TEST_PLAYER: "none" } });
  assert.equal(r.status, 0, r.stderr);
  const lines = r.stdout.trim().split("\n");
  assert.equal(lines[0], t("en", "not_played", { chars: 5, provider: "system", voice: "fake-en" }));
  assert.ok(lines.some((l) => l.includes("sound")), "the no_player note follows");
  assert.equal(existsSync(join(h, "spoke.json")), false, "nothing spoke, so voice-recap is not told so");
  cleanup(h);
});

test("a broken config.json is announced when speaking and in config show", () => {
  const h = tmpHome();
  writeFileSync(join(h, "config.json"), "{ not json");
  const spoke = run(h, ["speak", "--lang", "en"], { input: "Done." });
  assert.equal(spoke.status, 0, spoke.stderr);
  assert.ok(spoke.stdout.includes(t("en", "config_broken")), "the note survives the keep_audio override");
  assert.ok(run(h, ["config", "show"]).stdout.includes(t("en", "config_broken")));
  cleanup(h);
});

test("messages follow the saved language: Portuguese when language is pt-BR", () => {
  const h = tmpHome();
  assert.equal(run(h, ["config", "set", "language", "pt-BR"]).status, 0);
  assert.equal(run(h, ["repeat"]).stdout.trim(), t("pt", "nothing_to_repeat"));
  assert.equal(run(h, ["stop"]).stdout.trim(), t("pt", "nothing_playing"));
  cleanup(h);
});
