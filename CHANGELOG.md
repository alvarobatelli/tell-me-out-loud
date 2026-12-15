# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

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
