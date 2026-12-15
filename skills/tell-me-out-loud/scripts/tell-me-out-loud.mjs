#!/usr/bin/env node
// tell-me-out-loud: read any text out loud. All the work is in lib/cli.mjs.
import { run } from "./lib/cli.mjs";

await run(process.argv.slice(2));
