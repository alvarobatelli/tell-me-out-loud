# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.3.0] - 2026-12-15

### Changed

- A local voice starts speaking after the first part of a long text (over 300 characters); the rest is made while it plays. "Stop" stops the whole speech, "repeat" plays what was made. The voice engine is a checked copy of voice-recap 0.5.1 (this version needs it).

### Added

- Messages for a speech that stopped at a part, and for repeat during a speech.

### Fixed

- On Linux with Node 24, "stop" (and the check that a speech is still playing) did nothing: Node 24 names its main thread "MainThread" and `ps` reports that name, so the audio process was not recognised. The program name now comes from `/proc/<pid>/exe`.
- On Windows, "stop" could report that nothing was stopped when the audio had been stopped (`taskkill` exits non-zero when a process in the tree has already ended), and could do nothing at all on a slow or busy computer (the 5 s limit for looking up the audio process was too short for a cold PowerShell). A stop now counts when the process is gone, and the lookup waits up to 30 s.

## [0.2.0] - 2026-12-15

### Added

- Local voices, free and with no key: `local-server` speaks with a voice server that already runs on your computer and follows the OpenAI `audio/speech` protocol, such as Kokoro-FastAPI; `local-command` speaks with a program you already have (for example a Kokoro script), started once per speech. The text never leaves your computer. The server address (this computer only) and model are set with `config set local.url` and `config set local.model`; the program command is saved only by editing `config.json`, after you have seen it and said yes.
- `config detect-local` looks for a voice server at the usual address (127.0.0.1, port 8880) and saves nothing.
- `config show` lists the local address, model and whether a local command is set (never the command itself), and `voices` and `key` know the local voices.
- `LOCAL_TTS_API_KEY`: an optional key for local servers that ask for one.
- SKILL.md steps for the agent ("use my Kokoro", "use my local voice") and a README section, in English and Portuguese, "Already running Kokoro or another local voice?".

### Changed

- The voice engine is a checked copy of voice-recap 0.5.0 (this version needs it). Local voices get a time budget of 15 s plus 100 ms per character of the whole text, up to 300 s; their parts are made one at a time, so the speech starts only after the whole text is made. Without a graphics card, a long news briefing can take about a minute and a half to start. Starting sooner is planned.
- A voice list is cached per server address.

## [0.1.0] - 2026-12-15

### Added

- The `tell-me-out-loud` skill: your coding agent reads anything out loud when you ask, written for the ear (short sentences, sources named, no links or code read out), with the written version and the links kept in the chat.
- News mode: "tell me out loud the latest news about X" searches the web with the agent's own tools and reads 3 to 5 stories, each with its source and date. No source and date, no story; no news from memory.
- `repeat` plays the last request again with no new synthesis, and `stop` cuts the whole speech.
- Texts of up to 6,000 characters, made in parts and played as one audio with one voice.
- Seven voice services: the voice of the computer (default, free, no key), MiniMax, Google Chirp 3 HD, and four experimental ones: Gemini, ElevenLabs, Mistral, xAI.
- Settings and keys shared with voice-recap (the same folder), recordings in their own `out-loud` subfolder (the last 5 requests), and a note in `spoke.json` so that voice-recap 0.4.0 or newer does not cut a long reading with its automatic summary.
- English and Portuguese (pt-BR) messages and README.
- The voice engine is a checked copy of voice-recap 0.4.0, with a manifest of sha256 hashes and `tools/sync-engine.mjs` to refresh it.
- CI on Windows and Linux with Node 18, 20, 22 and 24 (macOS by hand).
