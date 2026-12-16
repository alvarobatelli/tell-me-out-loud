import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { run as runCli } from "../skills/tell-me-out-loud/scripts/lib/cli.mjs";
import { t } from "../skills/tell-me-out-loud/scripts/lib/i18n.mjs";
import { splitGrowing } from "../skills/tell-me-out-loud/scripts/lib/split.mjs";
import { pcmToWav } from "../skills/tell-me-out-loud/scripts/lib/wav.mjs";
import { PROVIDERS } from "../skills/tell-me-out-loud/scripts/providers/index.mjs";
import { fakeFetch, json, status } from "./fake-fetch.mjs";
import { tmpHome, cleanup, cleanEnv, withEnv, NO_KEYS } from "./helpers.mjs";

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

// ---- local voices ----

const NO_LOCAL_KEY = { LOCAL_TTS_API_KEY: "" };

test("config show lists the local block without the command", () => {
  const h = tmpHome();
  const secretPath = join(h, "my-private-adapter.py");
  writeFileSync(join(h, "config.json"), JSON.stringify({ local: { command: [process.execPath, secretPath] } }));
  let r = run(h, ["config", "show"], { env: NO_LOCAL_KEY });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /local\.url: http:\/\/127\.0\.0\.1:8880\/v1/);
  assert.match(r.stdout, /local\.model: kokoro/);
  assert.match(r.stdout, /local\.command: configured/);
  assert.ok(!r.stdout.includes("my-private-adapter") && !r.stdout.includes(process.execPath), "the command itself is never printed");
  assert.match(r.stdout, /local-server: optional \(LOCAL_TTS_API_KEY\) not set/);
  r = run(h, ["config", "show"], { env: { LOCAL_TTS_API_KEY: "test-key-local-1" } });
  assert.match(r.stdout, /local-server: optional \(LOCAL_TTS_API_KEY\) configured/);
  assert.ok(!r.stdout.includes("test-key-local-1"));
  cleanup(h);
  const h2 = tmpHome();
  assert.match(run(h2, ["config", "show"], { env: NO_LOCAL_KEY }).stdout, /local\.command: not configured/);
  cleanup(h2);
});

test("local providers are never missing keys", () => {
  const h = tmpHome();
  const r = run(h, ["config", "show"], { env: NO_LOCAL_KEY });
  assert.doesNotMatch(r.stdout, /local-server: missing|local-command: missing/);
  assert.doesNotMatch(r.stdout, /local-command:/, "local-command has no key line at all");
  assert.match(r.stdout, /minimax: missing/, "online services still say missing");
  cleanup(h);
});

test("key for a local provider says no key is needed", () => {
  const h = tmpHome();
  for (const p of ["local-server", "local-command"]) {
    const r = run(h, ["key", p]);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout.trim(), t("en", "local_no_key"));
    assert.equal(existsSync(join(h, "keys.env")), false, "no key file was opened");
  }
  cleanup(h);
});

test("config set refuses a remote local.url and the command", () => {
  const h = tmpHome();
  let r = run(h, ["config", "set", "local.url", "http://192.168.1.9:8880/v1"]);
  assert.equal(r.status, 1);
  assert.ok(r.stderr.includes("127.0.0.1, localhost or [::1]"), r.stderr);
  r = run(h, ["config", "set", "local.command", "python x.py"]);
  assert.equal(r.status, 1);
  assert.equal(r.stderr.trim(), t("en", "local_command_by_hand"));
  assert.equal(run(h, ["config", "set", "local.url", "http://localhost:9000/v1"]).status, 0);
  assert.equal(run(h, ["config", "set", "provider", "local-server"]).status, 0);
  assert.match(run(h, ["config", "show"], { env: NO_LOCAL_KEY }).stdout, /provider: local-server/);
  cleanup(h);
});

// In-process: a fake fetch is handed in, and what the program prints is captured.
async function inProcess(h, argv, fetch) {
  const outs = [], errs = [];
  const w = process.stdout.write, ew = process.stderr.write, code0 = process.exitCode;
  process.stdout.write = (c) => { outs.push(String(c)); return true; };
  process.stderr.write = (c) => { errs.push(String(c)); return true; };
  let code;
  try {
    await withEnv({ ...NO_KEYS, VOICE_RECAP_HOME: h, LOCAL_TTS_API_KEY: undefined }, () => runCli(argv, { providers: PROVIDERS, play: async () => ({ pid: 0 }), fetch }));
    code = process.exitCode ?? 0;
  } finally {
    process.stdout.write = w; process.stderr.write = ew; process.exitCode = code0;
  }
  return { out: outs.join(""), err: errs.join(""), code };
}

test("voices for local-server needs no key", async () => {
  const h = tmpHome();
  writeFileSync(join(h, "config.json"), JSON.stringify({ provider: "local-server", local: { url: "http://127.0.0.1:8880/v1" } }));
  const f = fakeFetch(() => json({ voices: [{ id: "af_heart" }, { id: "pf_dora" }, { id: "pm_alex" }] }));
  const r = await inProcess(h, ["voices", "--lang", "pt-BR"], f);
  assert.equal(r.code, 0, r.err);
  assert.equal(f.calls.length, 1);
  assert.equal(f.calls[0].url, "http://127.0.0.1:8880/v1/audio/voices");
  assert.equal(f.calls[0].headers.authorization, undefined);
  assert.deepEqual(r.out.trim().split("\n").map((l) => l.split("\t")[0]),["pf_dora", "pm_alex", "af_heart"], "the language of the voices comes first");
  assert.doesNotMatch(r.err, /key/i);
  cleanup(h);
});

test("voices for local-command is an empty list, not a missing key", async () => {
  const h = tmpHome();
  const r = await inProcess(h, ["voices", "--provider", "local-command", "--lang", "pt-BR"], fakeFetch(() => assert.fail("no network")));
  assert.equal(r.code, 0, r.err);
  assert.equal(r.out.trim(), t("pt-BR", "voices_none", { lang: "pt-BR" }));
  cleanup(h);
});

test("detect-local found", async () => {
  const h = tmpHome();
  const f = fakeFetch(() => json({ voices: [{ id: "a" }, { id: "b" }] }));
  const r = await inProcess(h, ["config", "detect-local"], f);
  assert.equal(r.code, 0, r.err);
  assert.equal(r.out.trim(), t("en", "detect_found", { url: "http://127.0.0.1:8880/v1", count: 2 }));
  cleanup(h);
});

test("detect-local none", async () => {
  const h = tmpHome();
  const r = await inProcess(h, ["config", "detect-local"], fakeFetch(() => status(404)));
  assert.equal(r.code, 0, r.err);
  assert.equal(r.out.trim(), t("en", "detect_none"));
  cleanup(h);
});

test("detect-local saves nothing", async () => {
  const h = tmpHome();
  await inProcess(h, ["config", "detect-local"], fakeFetch(() => json({ voices: [{ id: "a" }] })));
  assert.equal(existsSync(join(h, "config.json")), false);
  assert.deepEqual(readdirSync(h), []);
  cleanup(h);
});

// ---- a long text with a local voice starts speaking early ----

const STREAM_ENV = { TOL_TEST_STREAM: "1", LOCAL_TTS_API_KEY: "" };
const longText = Array.from({ length: 12 }, (_, i) => `Sentence number ${i} ${"x".repeat(80)}.`).join(" ");

test("speak prints started_streaming for a long local text, and played for a short one", () => {
  const h = tmpHome();
  writeFileSync(join(h, "config.json"), JSON.stringify({ provider: "local-server" }));
  const long = run(h, ["speak", "--lang", "en"], { input: longText, env: STREAM_ENV });
  assert.equal(long.status, 0, long.stderr);
  const parts = splitGrowing(longText).length;
  assert.ok(parts > 1);
  assert.equal(long.stdout.split("\n")[0], t("en", "started_streaming", { chars: longText.length, provider: "local-server", voice: "default", parts }));
  const last = JSON.parse(readFileSync(join(h, "out-loud", "last.json"), "utf8"));
  assert.equal(last.inProgress, true);
  assert.ok(!existsSync(join(h, "recaps", "last.json")), "voice-recap's own folder is not touched");
  const short = run(h, ["speak", "--lang", "en"], { input: "Done. All good.", env: STREAM_ENV });
  assert.equal(short.status, 0, short.stderr);
  assert.equal(short.stdout.split("\n")[0], t("en", "played", { chars: 15, provider: "local-server", voice: "default" }));
  cleanup(h);
});

test("repeat prints still_speaking during a stream, and plays what was made after it", () => {
  const h = tmpHome();
  writeFileSync(join(h, "config.json"), JSON.stringify({ provider: "local-server" }));
  assert.equal(run(h, ["speak", "--lang", "en"], { input: longText, env: STREAM_ENV }).status, 0);
  const during = run(h, ["repeat"], { env: STREAM_ENV });
  assert.equal(during.status, 0, during.stderr);
  assert.equal(during.stdout.trim(), t("en", "still_speaking"));
  // after a "stop" the runner is gone (the fake looks for pid 7 only)
  const lastFile = join(h, "out-loud", "last.json");
  const last = JSON.parse(readFileSync(lastFile, "utf8"));
  writeFileSync(lastFile, JSON.stringify({ ...last, runner: { pid: 8, started: 1000 } }));
  writeFileSync(join(h, "out-loud", "stream-note.json"), JSON.stringify({ part: 2, parts: 4, detail: "the local server did not answer" }));
  const after = run(h, ["repeat"], { env: STREAM_ENV });
  assert.equal(after.status, 0, after.stderr);
  assert.deepEqual(after.stdout.trim().split("\n"), [t("en", "repeated"), t("en", "stream_stopped", { part: 2, parts: 4, detail: "the local server did not answer" })]);
  cleanup(h);
});

test("the new messages exist in en and pt with the same placeholders", () => {
  for (const key of ["started_streaming", "stream_stopped", "still_speaking"]) {
    assert.notEqual(t("en", key), key);
    assert.notEqual(t("pt", key), key);
  }
  assert.equal(t("en", "started_streaming", { chars: 5, provider: "p", voice: "v", parts: 3 }), "Started speaking (5 characters with p, voice: v). The rest is still being made (3 parts).");
  assert.equal(t("pt", "started_streaming", { chars: 5, provider: "p", voice: "v", parts: 3 }), "Comecei a falar (5 caracteres com p, voz: v). O resto segue sendo gerado (3 partes).");
  assert.equal(t("en", "still_speaking"), 'Still speaking. Say "stop" first, or wait until it ends.');
  assert.equal(t("pt", "still_speaking"), 'Ainda estou falando. Diga "para" antes, ou espere terminar.');
  assert.equal(t("en", "stream_stopped", { part: 3, parts: 5, detail: "x" }), "The last speech stopped at part 3 of 5: x");
  assert.equal(t("pt", "stream_stopped", { part: 3, parts: 5, detail: "x" }), "A última fala parou na parte 3 de 5: x");
});
