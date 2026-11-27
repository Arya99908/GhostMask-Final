# GhostMask — review before sharing

GhostMask lets you inspect what a model receives and approve one or more values for insertion into selected fields. It is a new project built from the roadmap, not a recovered existing app.

**Version 0.2:** a working local review release. Selective mode keeps useful public content, masks detected/private regions, runs offline English OCR, and lets you add masks before exporting or using a local model. Strict mode hides all source pixels and text. Detection is imperfect: review both image and text. Use synthetic data while evaluating it.

See [the 0.2 release report](docs/implementation/V2_RELEASE_REPORT.md) for current scope. Older reports describe the preserved 0.1 baseline.

## Run

Node 22+ and npm are required. Tested runtime versions and results are in `docs/implementation/RELEASE_REPORT.md`.

```sh
cd GhostMask-Final
npm ci
npm run typecheck
npm test
npm run build
npm run demo
```

Open `http://127.0.0.1:4173`. In Chrome, open `chrome://extensions`, enable Developer mode, choose Load unpacked, and select this project's `dist` folder. Click the GhostMask toolbar action while the demo tab is active. That click grants temporary access to this tab. The extension does not automatically scan browsing.

In the panel, choose a supported webpage, then click **Start fresh task** before **Capture & Protect Page**; capture stays disabled until both steps are complete. Click the GhostMask toolbar icon while the target tab is active to grant temporary access to that tab. If Chrome still blocks capture, the panel offers an optional all-sites permission request; Chrome will show the access prompt and it is never granted automatically.

## Presentation landing page

The [presentation landing page](https://ghostmask-final-landing.vercel.app) is deployed from `landing/`. The source uses the system font stack and local assets. Serve it locally from the project root:

```sh
python3 -m http.server 4174 --directory landing
```

Then open `http://127.0.0.1:4174`.

The compact Vercel build copies only the files used by the landing page. Run `npm run build:landing` to create it locally. The allowlist is in `landing/build-site.mjs`; Vercel settings are in `landing/vercel.json`.

1. Start a task with the simulator selected. It is deterministic and sends no model request.
2. Capture the demo. Inspect the sanitized image and text. Add private phrases or draw masks where needed. Expand the local-only original only for comparison.
3. For one field, choose `field-2`, enter `approved@example.test`, and approve the local value. For several fields, enter values in the batch section and approve them together.
4. Review the exact payload, request a proposal, inspect it, and use the separate insertion button to confirm.
5. Check the fields and receipts. GhostMask does not click Submit. Batch insertions are checked one by one; if the page changes partway through, earlier verified fields may stay filled while remaining approvals are cleared.
6. Add dynamic content on the page. Sending an old capture must block. Resume and capture again.
7. Abort to discard local observations and approvals. Closing/reloading the panel also loses them. No secret vault is persisted.

For a presentation, keep the synthetic demo tab open, use the simulator, and select Strict mode for the simplest predictable flow. The simulator makes no model request. Local model options need a separately running Ollama or LM Studio server.

## Real local model

The optional route uses Ollama's `qwen3:0.6b` on this Mac. It receives reviewed sanitized text, form metadata and token references, **not** local token values or screenshots. No cloud provider is integrated.

```sh
OLLAMA_HOST=127.0.0.1:11434 OLLAMA_ORIGINS='chrome-extension://*' OLLAMA_NUM_PARALLEL=1 OLLAMA_MAX_LOADED_MODELS=1 ollama serve
ollama pull qwen3:0.6b
```

Run the pull in a second terminal. The extension origin wildcard is for local development; restrict it to your installed extension ID for a private setup. Other local software can also reach an unauthenticated loopback Ollama server. Stop the foreground server with Ctrl-C when finished. This project does not install a login service. The model unloads after each request. Select Local Ollama when starting a new task.

## Reproduce browser checks

```sh
npx playwright install chromium
npm run build
node scripts/build-test.mjs
npm run test:browser
python3 scripts/fixture_manifest.py --check
python3 -m unittest discover tests
```

Browser tests use a disposable Chromium profile and a **test-only** extension copy with broad host permission. This replaces the manual toolbar permission gesture for automation. The release build retains `activeTab`; these tests do not certify the toolbar gesture, Chrome Store acceptance, all browsers or all websites. The test harness is never included in `dist`.

## Save a sanitized page

Choose Selective masking and the Summarize task. Capture, inspect both outputs, add masks or protected phrases, then review this exact version. Save its PNG, text or receipt. Choose Local Ollama for a real summary; the simulator clearly states that it generated no model summary. LM Studio uses localhost:1234 and requires your loaded model identifier; that adapter has not been tested against a live LM Studio installation.

## Read next

- [Source search and competitors](docs/implementation/SOURCE_RESEARCH.md)
- [Architecture and threat model](docs/implementation/ARCHITECTURE.md)
- [Version 0.2 scope and measured results](docs/implementation/V2_RELEASE_REPORT.md)
- [Panel presentation and deployment](docs/implementation/PRESENTATION_RELEASE.md)
- [3-minute judge demo script and Q&A](docs/implementation/JUDGE_DEMO_SCRIPT.md)
- [Roadmap status](docs/implementation/ROADMAP_CHECKLIST.md)
- [Agent tasks](docs/implementation/AGENT_TASKS.md)
- [Skills actually used](docs/implementation/SKILL_USAGE.md)

The extension is a local prototype. The landing page is a separate static site and does not deploy or run the extension. Explain project concepts in plain language at an eighth-grade reading level by default.
