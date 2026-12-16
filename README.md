# tell-me-out-loud

![tell-me-out-loud: your coding agent reads anything out loud. Ask and listen.](docs/banner.jpg)

[Português (Brasil)](README.pt-BR.md)

**Ask your coding agent for the news. Listen while you make coffee.**

Your agent can find almost anything, but it hands it back as a wall of text. News, research and long answers pile up in the terminal, and reading them keeps your eyes glued to the screen.

With tell-me-out-loud you ask, and your agent reads it to you, written for the ear: short sentences, every story with its source and date, no links or code read out. You stretch, cook or walk around. The links stay in the chat for later.

> "News about artificial intelligence, last 7 days. First: OpenAI launched GPT-6.3 Astra on Friday, December 11, according to VentureBeat. It can work on a single task for hours, sometimes for more than a day. Second: ..."
>
> (From a real briefing, December 2026.)

News is what it does best, but it reads anything you ask for: a research result, a long answer, a text you paste.

## How it works

1. **Install it** in Claude Code (two lines, right below).
2. **Ask** for what you want to hear: "tell me out loud the latest news about solar energy".
3. **Listen.** In a minute or two your agent reads you 3 to 5 stories, each with its source and date, and asks if you want more on any of them. Say "stop" to cut it, or "say it again" to hear it twice.

It never makes news up: no source and date, no story. If your agent cannot search the web, it tells you so instead of guessing.

It uses your computer's own voice: free, no account, nothing to set up, in any country. Want a natural voice that is still free? Use **Kokoro**, a voice that runs on your own computer (see "Free natural voice: Kokoro" below). Online voices with a key are optional.

It never speaks on its own. It talks only when you ask.

It is a read out loud skill (text to speech) for Claude Code, Codex, Gemini CLI and other coding agents, with a news briefing mode.

## Install

You need [Node.js](https://nodejs.org) 18 or newer (a free program, install it once). Then type these two lines in the chat of Claude Code, one at a time, pressing Enter after each (they are for the chat itself, not for a terminal window):

```
/plugin marketplace add alvarobatelli/tell-me-out-loud
/plugin install tell-me-out-loud@tell-me-out-loud
```

When it says it is installed, close Claude Code and open it again (restart it). Done.

Using another coding agent (Codex, Gemini CLI and others)? In a terminal, run `npx skills add alvarobatelli/tell-me-out-loud -g` instead (this installer needs Node.js 22.20 or newer). More ways to install are in "For technical people" at the end.

## What to ask

You just talk to your agent. Say things like:

- "Tell me out loud the latest news about electric cars."
- "Read it out loud: what did you find in that research?"
- "Say it out loud, in Spanish."
- "Tell me out loud what people are saying about this tool this month." (uses the last30days skill, if you have it)
- "Read this aloud," followed by a text you paste.

And to control it:

| You say | What happens |
|---|---|
| "Stop." / "Be quiet." | Cuts the audio that is playing, all of it. |
| "Say it again." | Plays the last thing again, without making it a second time. It works until your next request. |
| "Shorter." | It says the same thing in less time (for news, only the headlines, about 30 seconds). |
| "More detailed." | It says more, up to about 5 minutes. |
| "Continue." | After a word for word reading that was too long to fit, it reads the next block. |
| "I want the MiniMax voice." | It guides you through adding your key (steps below), then uses that voice. |
| "Which voices are there in Portuguese?" | It lists a few and you pick one. |
| "Talk a bit faster." | Changes the speed. |
| "Back to the normal voice." | Goes back to the voice of your computer. |
| "Use my Kokoro." / "Use my local voice." | Uses a voice that already runs on your computer (see "Free natural voice: Kokoro"). |

## News briefing

Ask "tell me out loud the latest news about X" and your agent searches the web with its own tools, then reads you:

- the topic and the period (the last 7 days, unless you say another);
- 3 to 5 stories, the most important first, each with what happened, the source by name and when;
- a closing question: "Want me to go deeper on any of them?"

The briefing lasts about two minutes. Ask for "shorter" to hear only the headlines, or "more detailed" for more.

Two rules it never breaks:

- **No source and date, no story.** If it finds no date, it looks for one on the page; if there is still none, it says "no date confirmed".
- **No news from memory.** If your agent cannot search the web, it says so and offers to read a text you paste. It never makes news up.

For local topics it prefers sources from your region and your language; for general topics, international sources. Sources in another language are translated and rewritten for you, never read in the original.

## Languages

English and Portuguese everywhere: this page, the messages of the program and the instructions to your agent. It speaks in the language of your conversation, or the one you ask for ("say it in French"), in any language the voice you chose supports. Each language can have its own voice.

## Free natural voice: Kokoro (recommended)

Your computer's voice works, but it can sound robotic. Kokoro is the free way to a natural voice: an open voice model (Apache license) that runs on your own computer.

- **Free for good:** no account, no key, no monthly limit.
- **Private:** the text never leaves your computer, and it works offline.
- **Natural, in 9 languages:** English (US and UK), Spanish, French, Italian, Portuguese (Brazil), Hindi, Japanese and Chinese. [Listen to samples](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/SAMPLES.md).
- **The trade-off:** it uses your computer's power. On a laptop without a graphics card, a short answer takes about 15 to 20 seconds to be ready, and a 2-minute news briefing about a minute and a half.

tell-me-out-loud shares its voice settings with voice-recap: if you set up Kokoro in one, the other uses it too.

**Already have Kokoro?** Tell your agent: **"use my Kokoro"**. It finds it and plays a test.

**Don't have it yet?** Pick one of the two ways below. Your agent can run these steps for you: just ask "install Kokoro for me".

**Option A: with Docker (one command).** If you have [Docker](https://www.docker.com/), this starts Kokoro as a small server on your computer (use the `-gpu` image with `--gpus all` if you have an Nvidia card):

```bash
docker run -p 8880:8880 ghcr.io/remsky/kokoro-fastapi-cpu:latest
```

Then tell your agent: **"use my Kokoro"**. It looks for the server by itself, switches to it, asks which voice you like (for example `pf_dora` in Portuguese) and plays a test. Any local server that follows OpenAI's voice API works the same way; the default address is `http://127.0.0.1:8880/v1`.

**Option B: with Python (no Docker).**

1. Install the package: `pip install -U kokoro-onnx`
2. Download the two model files (about 350 MB together) into one folder: [`kokoro-v1.0.onnx`](https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/kokoro-v1.0.onnx) and [`voices-v1.0.bin`](https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/voices-v1.0.bin).
3. Save this small adapter as `kokoro_adapter.py` in the same folder:

   ```python
   """Adapter for the kokoro-onnx package (works with tell-me-out-loud and voice-recap).

   Usage: python kokoro_adapter.py <model.onnx> <voices.bin>
   Reads one JSON request per line on stdin, writes a WAV file, answers "ok".
   """
   import json
   import sys
   import wave

   import numpy as np
   from kokoro_onnx import Kokoro

   kokoro = Kokoro(sys.argv[1], sys.argv[2])  # loaded once


   def say(text):
       sys.stdout.write(text + "\n")
       sys.stdout.flush()


   for raw in sys.stdin.buffer:
       try:
           req = json.loads(raw.decode("utf-8"))
           samples, rate = kokoro.create(
               req["text"],
               voice=req.get("voice") or "af_heart",
               speed=float(req.get("speed") or 1.0),
               lang=(req.get("lang") or "en-us").lower(),
           )
           pcm = (np.clip(samples, -1.0, 1.0) * 32767).astype("<i2")
           with wave.open(req["out"], "wb") as wav:
               wav.setnchannels(1)
               wav.setsampwidth(2)
               wav.setframerate(rate)
               wav.writeframes(pcm.tobytes())
           say("ok")
       except Exception as exc:
           say("error: " + str(exc).replace("\n", " ")[:300])
   ```

4. Tell your agent: **"use my Kokoro with the adapter"**. It shows you the exact command and waits for your yes before saving it in `config.json` (the `.voice-recap` folder in your user folder), like this:

   ```json
   {
     "provider": "local-command",
     "local": {
       "command": ["/path/to/python", "/path/to/kokoro_adapter.py", "/path/to/model.onnx", "/path/to/voices.bin"]
     }
   }
   ```

Use the full path of `python` itself (`python.exe` on Windows). `.bat` and `.cmd` files are refused on Windows. Then pick a voice, for example "use the voice pf_dora".

### Other local voices

**Another voice (Piper, your own tool)?** Any program works if it follows three rules. tell-me-out-loud starts it once per speech (a long text starts it a second time, for the rest) and, for each part of the text, writes one line of JSON to its standard input: `{"text": "...", "out": "/path/file.wav", "voice": "...", "lang": "pt-BR", "speed": 1.0}`. The program writes a WAV file at `out` and prints one line: `ok` (or `error: <reason>`). When its input closes, it exits.

**Server with a key.** If your local server asks for a key, put it in `LOCAL_TTS_API_KEY` (same way as the other keys: file `keys.env` or an environment variable). Most local servers do not need one.

**Long texts.** With a local voice, a long text starts speaking after its first part is ready (a 2-minute news briefing, about 15 to 45 seconds on a laptop without a graphics card), and the rest is made while it plays. There can be a short pause between parts when the computer makes the voice slower than it speaks, and with a program (not a server) a few seconds more after the first part, because the program starts again for the rest. To go back, say "back to the normal voice" (or name any other voice service).

## Use a nicer voice (add a key)

Prefer free? Kokoro (above) gives you a natural voice with no key at all. A key is for online voice services.

A "key" is like a password that lets tell-me-out-loud use a voice service with your account. The agent does all the work except pasting the key:

1. Tell your agent: "I want to use MiniMax" (or Google, ElevenLabs and so on).
2. A small file opens by itself (Notepad on Windows, TextEdit on a Mac).
3. Paste your key right after the `=` sign.
4. Save with Ctrl+S (Cmd+S on a Mac) and close the file.
5. Tell your agent: "done". It picks a voice and plays a test.

**Never paste a key into the chat.** The chat history is stored and sent to your AI provider. If it happens, create a new key and replace the old one.

Where to get a key:

- MiniMax: <https://platform.minimax.io/user-center/basic-information/interface-key>
- Google: <https://console.cloud.google.com/apis/credentials> (create an API key, and turn on the Cloud Text-to-Speech API)
- Gemini: <https://aistudio.google.com/apikey>
- ElevenLabs: <https://elevenlabs.io/app/api/api-keys>
- Mistral: <https://console.mistral.ai/api-keys>
- xAI: <https://console.x.ai/team/default/api-keys>

If a service fails (no credit, no internet, a wrong key), it reads with the voice of your computer instead and tells you why.

## Which voices are there

| Voice service | Status | Free plan | Notes |
|---|---|---|---|
| computer voice (default) | tested on Windows | free, no key | Quality depends on the voices installed on your computer. |
| Kokoro and other local voices | tested with Kokoro | free for good, no key | **Recommended free natural voice.** Runs on your computer, works offline, the text never leaves it. See "Free natural voice: Kokoro". |
| MiniMax | tested | no | Paid. |
| Google (Chirp 3 HD) | tested | large | Needs a Google Cloud account with billing. |
| Gemini | experimental | yes, renews | On the free plan Google may use your text to improve its products. Accepts a style hint. |
| ElevenLabs | experimental | small | Best audio quality. |
| Mistral | experimental | no | Paid, the cheapest of the paid ones. |
| xAI | experimental | not confirmed | Inexpensive. |

Prices and free plans change: check each service's page. **Experimental** means it was built from the service's documentation and tested without internet, but not yet with a real key; if it fails, tell-me-out-loud falls back to your computer's voice.

**Privacy.** With any service other than your computer's voice or a local voice, the text is sent to that service. If what you ask to hear looks private (an e-mail, a personal document), your agent warns you once and offers the computer's voice. It never reads out keys, passwords or document numbers. Every request is also saved as an audio file on your own computer, in the folder `.voice-recap/out-loud` inside your user folder; the last 5 are kept. To delete them, delete that `out-loud` folder.

## Works great with voice-recap

[voice-recap](https://github.com/alvarobatelli/voice-recap) is the sister project: it speaks a short summary of the work your agent just did, by itself after long tasks or when you ask. The two share the same voice settings, so if you set up one, the other is ready.

Who answers what, when both are installed: a summary of the work your agent did is voice-recap; anything else you want to hear is tell-me-out-loud. Use voice-recap 0.4.0 or newer, so its automatic summary does not cut off a long reading in the middle.

## If something does not work

- **I hear nothing on Linux.** Ask your agent to install a voice and a sound player (`espeak-ng` and one of `paplay`, `aplay`, `ffplay`).
- **"node: command not found".** Install Node.js 18 or newer from nodejs.org.
- **A voice service fails.** Ask your agent: "check my voice service". You will hear the computer voice meanwhile.
- **No voice in my language.** On Windows add one in Settings, Time & Language, Speech (Manage voices). Those newer voices are only used if PowerShell 7 is installed (free, <https://aka.ms/powershell>); tell-me-out-loud uses it by itself when it is there.

## For technical people

**Install from a terminal.** The same two steps as in the chat, one command per line (run them one after the other):

```bash
claude plugin marketplace add alvarobatelli/tell-me-out-loud
claude plugin install tell-me-out-loud@tell-me-out-loud
```

Then start a new Claude Code session (or run `/reload-plugins` in an open one).

**Other install options.** `npx skills add alvarobatelli/tell-me-out-loud` (without `-g` it installs into the current project; the `skills` installer asks for Node 22.20 or newer, tell-me-out-loud itself runs on Node 18). Or copy the folder `skills/tell-me-out-loud` into your agent's skills folder by hand. There are no hooks: it never starts by itself.

**Shared settings folder.** Settings and keys live in `~/.voice-recap` (set `VOICE_RECAP_HOME` to use another folder), the same folder voice-recap uses, so one setup serves both. The recordings of tell-me-out-loud go to the subfolder `out-loud` (the last 5 requests, whatever `keep_audio` says for voice-recap, which is never changed) and "say it again" plays the last request of this project, never the last summary of voice-recap. Every spoken request also writes `spoke.json`, so voice-recap 0.4.0 or newer does not interrupt a long reading with its own automatic summary.

**The voice engine is a copy.** Speech, playback, settings and the voice services are copied byte for byte from voice-recap by `node tools/sync-engine.mjs <folder of the voice-recap repository>`, which also writes `skills/tell-me-out-loud/scripts/engine-manifest.json` (the source version and a sha256 for each file). A test fails if a copied file is edited by hand. Improvements to the engine go into voice-recap first, then are copied here (this version needs the engine of voice-recap 0.5.0). The messages (`lib/i18n.mjs`), the command line (`lib/cli.mjs`) and the entry script are this project's own.

**Limits.** Up to 6,000 characters (about 5 to 6 minutes) per request; longer texts are shortened by the agent or read in parts.

**Keys as environment variables.** Instead of the `keys.env` file you can set `GEMINI_API_KEY`, `ELEVENLABS_API_KEY`, `MINIMAX_API_KEY`, `GOOGLE_API_KEY` (or `GOOGLE_APPLICATION_CREDENTIALS`, the path of a service account JSON file), `MISTRAL_API_KEY` or `XAI_API_KEY`. The key file wins. `config show` says where each key comes from. A local server that asks for a key uses `LOCAL_TTS_API_KEY` (optional).

**Commands.** `node skills/tell-me-out-loud/scripts/tell-me-out-loud.mjs <command>`:

| Command | What it does |
|---|---|
| `speak [--lang xx] [--provider p] [--voice v]` | reads the text from standard input and speaks it; `--provider` and `--voice` apply to this request only |
| `repeat` | plays the last request again, with no new synthesis |
| `stop` | stops the audio |
| `voices [--provider p] [--lang xx]` | lists voices |
| `config show` / `config set <field> <value>` | shows or changes the settings (keys show only as configured or missing; the local voice address and model are `local.url` and `local.model`, and the local program command is never shown) |
| `config detect-local` | looks for a local voice server at the usual address and saves nothing |
| `key <provider> [--lang xx]` | opens `keys.env` in your editor |
| `test [--provider p] [--lang xx]` | speaks a test phrase |

Unknown options are refused with a message, never ignored.

**Tests and CI.** `node --test` (no packages to install, no network). GitHub Actions runs it on Windows and Linux with Node 18, 20, 22 and 24 on every push and pull request. The macOS check (Node 22) runs only when started by hand.

## Support

tell-me-out-loud is free and always will be. If it was useful, you can buy me a coffee:

[![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?logo=buymeacoffee&logoColor=000)](https://buymeacoffee.com/alvarobatelli)

## License

MIT. See [LICENSE](LICENSE).
