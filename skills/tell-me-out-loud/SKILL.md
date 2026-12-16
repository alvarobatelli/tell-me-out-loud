---
name: tell-me-out-loud
description: Use when the person asks to hear something out loud ("tell me out loud", "read it out loud", "say it out loud", "read this aloud", "diga em voz alta", "fala alto", "lê em voz alta", "me conta em voz alta"), for example the latest news about a topic out loud, the result of a search or of research, an answer, or a text they paste. Also when they ask to hear the last thing again ("say it again", "repete", "fala de novo"), to stop the audio, or to change how it sounds (voice, speaking service such as MiniMax or Google, speed, key), or when they want a voice that already runs on their computer ("use my Kokoro", "use my local voice", "usa o meu Kokoro", "usa a minha voz local"). Asking for a spoken summary of the work the agent just did is for the voice-recap skill, not this one. A question asked in text ("what is the news about X?") gets an answer in text. Finishing a task or answering is not a request for audio, so never use this skill on your own.
allowed-tools: Bash(node "${CLAUDE_SKILL_DIR}/scripts/tell-me-out-loud.mjs" *)
---

# Tell me out loud

The person asks to hear something. You prepare it for the ear, and a small script (`tell-me-out-loud.mjs`, plain Node, no packages) turns it into speech and plays it, so they listen instead of reading the screen.

**How to talk to the person:** plain words, short sentences, no jargon (no "CLI", "env var", "stdin", "provider" if you can say "voice service"). Guide them one step at a time. **You run every command yourself; never ask the person to open a terminal or type a command.** Never ask for an API key in the chat.

## When to use

- The person asks to hear something out loud ("tell me out loud the latest news about solar energy", "diga em voz alta o que você achou na pesquisa", "read this aloud"): do it.
- Several pieces of content could be spoken: speak what they asked for, nothing more.
- The person asks to hear it again ("say it again", "repete"): see "What the person says".
- The person wants to change the voice, the service, the speed or the language: see "Change settings".
- **A spoken summary of what the agent just did** ("read me the summary of your work", "me fala o resumo do que você fez") is the voice-recap skill, not this one. If it is installed, use it. If not, tell the person this skill reads content, not work summaries, and offer the summary as text.
- A question in text ("what is the news about X?") gets a text answer. Finishing a task, "thanks", a short answer: do not speak. **Never speak without being asked.** This skill has no hooks and never starts by itself.

## Run the script

The script is `scripts/tell-me-out-loud.mjs` inside the folder that holds this `SKILL.md`. Always put the path in double quotes: it may contain spaces or accents. Below, `<cmd>` means `node "${CLAUDE_SKILL_DIR}/scripts/tell-me-out-loud.mjs"`. In Claude Code `${CLAUDE_SKILL_DIR}` is already replaced by the real folder when you read this, and the command is pre-approved, so type it exactly in this form. In any other agent it stays as written: replace it by the folder you read this file from (if unsure, search for `tell-me-out-loud.mjs`).

Speak a text. It goes in through standard input, and `--lang` is the language code of the text (`en`, `pt-BR`, `es`, `fr`):

```bash
node "${CLAUDE_SKILL_DIR}/scripts/tell-me-out-loud.mjs" speak --lang en <<'EOF'
News about solar energy, last 7 days. First: the city council approved a plan to put panels on 40 schools, according to Reuters on Monday. Want me to go deeper on any of them?
EOF
```

In PowerShell pipe a here-string instead (`@'` newline text newline `'@ | node ... speak --lang en`). Windows PowerShell 5.1 garbles accents in that pipe unless you first run `$OutputEncoding = [Text.UTF8Encoding]::new($false)` in the same command (PowerShell 7 and Git Bash do not need it).

The audio plays in the background: do not wait for it and do not run it again. `speak` also accepts `--provider <service>` and `--voice <voice>` to try something for this one request without saving it.

The script accepts up to 6,000 characters (about 5 to 6 minutes of audio) in one request. A text over 1,500 characters is made in parts and played as one audio with one voice, so give the command a time limit of 3 minutes (in Claude Code, `timeout: 180000` on the Bash call). If the audio takes more than a few seconds to prepare, tell the person in the chat: "Preparing the audio". With a local voice (see "Local voice") on a computer with no graphics card, a long news briefing can take about a minute and a half to be made in full, so keep the `timeout: 180000` for any text over 1,500 characters and say "Preparing the audio"; for a text near the 6,000-character limit use `timeout: 600000`. A local text of more than 300 characters starts speaking after its first part: `speak` then returns at once with "Started speaking ... The rest is still being made". The rest is made while it plays, in the background: do not wait for it and do not run it again. "Stop" cuts the whole speech.

## Write for the ear

Every request has two versions of the content:

1. **The spoken version** goes to the script. Short sentences made for the ear, in the language of the conversation. No links, no code, no file paths, no markdown, no bullets, no tables, no emoji. Say the source by name ("according to Reuters"), not by address. Numbers the way a person would say them.
2. **The written version** stays in the chat, with the links of the sources, so the person can open them.

Keep the speech to what was asked: about 300 words (two minutes) unless they asked for more or less. "Shorter" and "more detailed" change the size, see "What the person says". Say only what you checked: if you did not verify something, say so or leave it out.

Good: "Two stories today. A new battery plant opens in Ohio, says the Associated Press on Tuesday. And ..."
Bad: "See https://example.com/a-long-link for the full story (source: AP)".

## News mode

For "tell me out loud the latest news about X" and "me fala as últimas notícias de X":

1. **Search with your own tools** (web search). If the last30days skill is installed and the person asked "what are people saying about X", use it for that part.
2. **Window:** the last 7 days, unless they say another ("today's", "this month").
3. **Format, about two minutes (300 words):**
   - Opening: the topic and the period ("News about X, last 7 days.").
   - 3 to 5 stories, the most important first. Each one: what happened in one or two sentences, the source by name, and when ("on Monday", "na segunda-feira", said the natural way in that language).
   - Closing, exactly one question: "Want me to go deeper on any of them?"
4. **Short version** = only the headlines, about 30 seconds. **Detailed** = as much as fits in the 6,000 characters.
5. **Nothing found** in the period: say so in one sentence and offer a wider period. Do not fill the gap.
6. **No search tool** (the agent has no web search, or no permission to use it): say in one fixed sentence that you cannot search for news here and that you will not speak news from memory, then offer to read a text the person pastes. In English: "I can't search for news here, and I won't speak news from memory. If you paste a text, I can read it out loud." Say the same in the language of the conversation. **Never speak news from memory.**
7. **Source and date.** No source, no story. If the search gives no date, look for it on the page itself. If it is still missing, the story enters only when there is no other dated story to reach 3, and you say it as "no date confirmed".

Local topics use sources from the region and the language of the person; general topics use international sources. A source in another language is translated and rewritten in the language of the speech, never read in its own.

## Reading the text word for word

Only when the person asks for it ("read it exactly", "palavra por palavra", "lê exatamente"). Without that request you rewrite for the ear.

- Read their own text, or text they pasted, as it is, in parts if needed. Over 6,000 characters: read up to the limit, say where you stopped, and offer to continue. When they say "continue" ("continua"), read the next block of the same text.
- **Never read a whole article from someone else.** Summarize it in your own words, with at most a short quote, and say where it comes from. This protects the authors' copyright.

## Privacy

With an online voice service, the text is sent to that service. The computer's own voice and a local voice (`local-server`, `local-command`) keep the text on the computer. If the content looks private (an e-mail, a personal document) and the voice is online, tell the person once that the text goes to the voice service and offer the computer's voice (`--provider system`). Never speak a key, a password or a document number. Leave out names of customers or other people and e-mail addresses unless the person needs them spoken.

## Language

Speak in the language of the conversation, unless the person asks for another (`--lang`). The saved voice is per language, so each language can have its own. If a voice service has no voice for that language, the script says so; pass that on in plain words. Free everywhere: the computer's own voice is the default, with no key and no account.

The words that start a request work in any language (the examples here are English and Portuguese): recognize the equivalent in the person's own language.

## What the person says

| The person says | You do |
|---|---|
| "tell me out loud ..." / "diga em voz alta ..." | Prepare the content, then `<cmd> speak --lang <code>`. |
| "stop" / "para" / "cala" / "be quiet" | `<cmd> stop` (cuts the whole speech, all parts). |
| "say it again" / "repete" | `<cmd> repeat` (plays the last request again, with no new synthesis; valid until the next request; after a stop in the middle of a long speech it plays what was made; while the speech still runs it says so, and you tell the person to say "stop" first or wait). |
| "shorter" / "mais curto" | Make it shorter and speak it. With nothing spoken before, ask what they want to hear. |
| "more detailed" / "mais detalhado" | Make it longer, up to the limit, and speak it. With nothing spoken before, ask what they want to hear. |
| "continue" / "continua" | Only after a word-for-word reading that passed the limit: read the next block. |
| voice, speed, service, key | See "Change settings". |

Pausing in the middle and resuming are not offered: "stop" and "say it again" cover that.

## States

- **Preparing:** if it will take more than a few seconds, say "Preparing the audio" in the chat.
- **An online service failed:** the whole request is spoken again with the computer's voice (never two voices in one speech). Say so in one line.
- **The speech ended:** nothing changes on screen. "Say it again" keeps working until the next request.
- **"Stop" with nothing playing:** the script says nothing is playing; pass it on.
- **Nothing to speak** (empty search): one sentence saying so, no audio.
- **Text over the limit:** shorten it until it fits and tell the person you shortened it; or, in a word-for-word reading, read up to the limit, say where you stopped and offer "continue".

## Change settings

The settings and keys are **shared with voice-recap** (the same folder, `~/.voice-recap`, or `VOICE_RECAP_HOME`): someone who set up one of them has the other ready. The recordings of this skill live in their own subfolder, and only the last 5 requests are kept.

Voice services: `system` (the voice of the computer, default, no key), `minimax`, `google`, `gemini`, `elevenlabs`, `mistral`, `xai`. Gemini, ElevenLabs, Mistral and xAI are experimental (not tested with a real key yet). Two more run on the person's own computer, free and with no key: `local-server` and `local-command` (see "Local voice").

| The person says | You do |
|---|---|
| "use my Kokoro" / "use my local voice" / "install Kokoro for me" / "usa o meu Kokoro" / "usa a minha voz local" / "instala o Kokoro para mim" | Follow "Local voice" below. |
| "I want the MiniMax voice" (any online service) | Follow "Add a key" below, then choose a voice and test. |
| "which voices are there?" | `<cmd> voices --provider <service> --lang <code>`; offer two or three, voices of that language come first. |
| "use this voice" | `<cmd> config set voices.<service>.<lang> <voice id>` then `<cmd> test --lang <code>`. |
| "talk faster" / "slower" | `<cmd> config set speed 1.2` (0.5 to 2.0; 1.0 is normal). |
| "make it sound calmer" | `<cmd> config set style "calm and warm"` (only some services use it; `<cmd> config show` says which). |
| "always speak Portuguese" | `<cmd> config set language pt-BR` (back to following the conversation: `config set language auto`) |
| "my key stopped working" | Follow "Add a key" again, then `<cmd> test`. |
| "back to the normal voice" | `<cmd> config set provider system` |
| "what are my settings?" / "does it work?" | `<cmd> config show` / `<cmd> test` (keys show only as configured or missing) |

### Add a key (never in the chat)

1. Tell the person what is about to happen: "I will open a small file; you paste your key in it."
2. Run `<cmd> key <service> --lang <their language code>`. It opens the file in Notepad (TextEdit on a Mac) and prints where to get the key. Google accepts either a simple key (`GOOGLE_API_KEY`) or the path of a service account file (`GOOGLE_APPLICATION_CREDENTIALS`, the path, not the contents).
3. Tell them, as numbered steps: get the key at the link below (create one if they have none); paste it right after the `=` sign; save with Ctrl+S (Cmd+S on a Mac); close the file; say "done".
4. After "done": `<cmd> voices --provider <service> --lang <code>`, let them pick, `config set voices...`, `config set provider <service>`, `<cmd> test`.

Where to get a key: minimax https://platform.minimax.io/user-center/basic-information/interface-key, google https://console.cloud.google.com/apis/credentials, gemini https://aistudio.google.com/apikey, elevenlabs https://elevenlabs.io/app/api/api-keys, mistral https://console.mistral.ai/api-keys, xai https://console.x.ai/team/default/api-keys.

If the person pastes a key into the chat anyway: do not use or repeat it. Say it is now in the chat history, so they should create a new key at the service and replace it with the steps above. Never read `keys.env` and never print environment variables.

### Local voice (one that already runs on the computer)

For a person who already has Kokoro or another voice running on their own computer, or who asks you to install Kokoro. It is free, needs no key, works without internet, and the text never leaves the computer. If a voice already runs, you only point this skill at it. You install or download something only when the person asks you to install Kokoro, and only as step 3 describes.

1. Run `<cmd> config detect-local`. It looks only at the usual address (`127.0.0.1` port 8880, where Kokoro-FastAPI listens) and saves nothing.
2. **Found a server:** `<cmd> config set provider local-server`. Look at the voices with `<cmd> voices --lang <code>`, let the person pick, save it with `<cmd> config set voices.local-server.<lang> <voice id>` (Kokoro: `pf_dora` for pt-BR, `af_heart` for English), then `<cmd> test --lang <code>`. A server on another port of this same computer: `<cmd> config set local.url http://localhost:<port>/v1`, and `<cmd> config set local.model <name>` if its model is not called `kokoro`. A server on another machine is refused by `config set` on purpose; only edit `config.json` for it if the person asks for it by name.
3. **Found nothing:** ask whether their voice is a server (and at which address) or a program (and which one). A server: step 2. A program: step 4.
   - **They have no Kokoro and want one**, or they said "install Kokoro for me" / "instala o Kokoro para mim": offer the two ways in plain words. **Docker:** `docker run -p 8880:8880 ghcr.io/remsky/kokoro-fastapi-cpu:latest`, then step 2. **Python:** `pip install -U kokoro-onnx`, download `kokoro-v1.0.onnx` (https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/kokoro-v1.0.onnx) and `voices-v1.0.bin` (https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/voices-v1.0.bin), about 350 MB together, into a folder the person chooses inside their user folder, and write there the adapter `kokoro_adapter.py` from the section "Free natural voice: Kokoro" of the README at https://github.com/alvarobatelli/tell-me-out-loud; then step 4. Say what will be downloaded and how big it is, and wait for a clear yes before you install or download anything.
4. **A program (`local-command`):** it must follow this contract. The skill starts it once per speech (a long text starts it a second time, for the rest of the text), with no shell. For each part it writes one line of JSON on the program's standard input, in UTF-8: `{"text": "...", "out": "<a .wav file>", "voice": "...", "lang": "pt-BR", "speed": 1}`. The program writes the WAV to the file in `out` and answers with one line on its standard output: `ok`, or `error: <reason>`. Other lines are ignored. When its input closes, it ends. On Windows point to the program itself (`python.exe`), never to a `.bat` or `.cmd` file.
   - Show the person the exact `local.command` you are about to save: a list whose first item is the full path of the program and whose other items are its arguments (for example `["<full path of the program>", "<full path of the adapter script>"]`). Say what it will run, and ask for a clear yes. Wait for that answer: never write it on your own. Only after a clear yes, edit `config.json` in the settings folder (`.voice-recap` in the home folder) and add `"local": { "command": [ ... ] }`, keeping the other fields. Never save this command without that yes, and never through `config set`: it refuses on purpose, because the command is a program that will run.
   - Then `<cmd> config set provider local-command`, save the voice the program expects with `<cmd> config set voices.local-command.<lang> <voice id>` if it needs one, and `<cmd> test --lang <code>`.
5. With a local voice a long text starts speaking after its first part and the rest is made while it plays (see "Run the script" for the timeouts).
6. Going back: `<cmd> config set provider system` (the normal voice of the computer), or another service the person already set up.
7. If a local voice does not answer, the computer's voice speaks instead and a note says why. Check the server or the program is running, and `<cmd> config detect-local` again.

## When something fails

There are two cases. **A failure** prints a plain sentence and exits with code 1. **A fall back** exits with code 0: the online service failed but the computer's voice spoke instead, and notes follow the first line (what went wrong, what was used instead). A success with notes is not a plain success: always pass the notes on to the person, in your own plain words, and fix the cause the same way. In both cases include the text in the chat. The sentences below tell you what to do:

| What it says | You do |
|---|---|
| no key / key not accepted | "Add a key" above, then `<cmd> test`. The script already spoke with the computer's voice. |
| no credit, no connection, took too long | Say so in one line; offer to wait and retry, or `<cmd> config set provider system`. |
| something it could not play | `<cmd> test --provider <service>`; if it fails again, `config set provider system`. |
| too long | Shorten it, or read it in parts under 6,000 characters each, and run again. |
| no sound player (Linux) | Offer to install `alsa-utils` (or `pulseaudio-utils`, or `ffmpeg`); ask before running anything with `sudo`. |
| no voice installed (Linux) | Install `espeak-ng` (for example `sudo apt install espeak-ng`). |
| a voice service says it is switched off or needs billing (Google) | Not a key problem: tell the person to turn on the Text-to-Speech API and billing in their Google Cloud project (the message has the link); do not replace the key. |
| the service is busy ("too many requests") | Say to wait a minute and try again; it is not a credit problem. |
| "The last speech stopped at part N of M" | A long local speech stopped part-way (the voice program or server stopped answering). Tell the person where it stopped, offer to play what was made ("say it again"), and check the local voice as in the next row. |
| the local voice program is not set up right / did not answer (`local-server`, `local-command`) | `<cmd> config detect-local`; check the server or the program is running and the saved command is right ("Local voice"); if it cannot be fixed now, `<cmd> config set provider system`. |
| setting not valid / not understood | `<cmd> config show`, then fix it with `config set`. |
| "Something went wrong" | An error nobody expected. Run `<cmd> test --provider system`: if that works, go back to the computer voice with `config set provider system` and give the content as text; if it also fails, give it as text only and tell the person plainly that the audio is not working. |
| `node: command not found` | This skill needs Node.js 18 or newer (nodejs.org). Say so and give the content as text only. |

Do not paste error traces at the person.
