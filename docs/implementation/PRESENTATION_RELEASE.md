# Panel presentation release

Verified: 27 November 2026.

## Public materials

- Landing page: [ghostmask-final-landing.vercel.app](https://ghostmask-final-landing.vercel.app)
- Source repository: [Arya99908/GhostMask-Final](https://github.com/Arya99908/GhostMask-Final)
- Editable six-slide deck with speaker notes: [GhostMask-Panel-Presentation.pptx](../../presentation/GhostMask-Panel-Presentation.pptx)

The landing page is a separate static site. It introduces GhostMask and links to the source; it does not host the Chrome extension, a model, or a backend.

## Run the panel demo

From the repository root:

```sh
npm ci
npm run build
npm run demo
```

Open `http://127.0.0.1:4173`, then load the repository's `dist/` directory from `chrome://extensions` using **Load unpacked**. Open GhostMask from its toolbar icon while the demo page is active. In the panel, select the target page and click **Start fresh task** before **Capture & Protect Page**. The capture button remains disabled until a page and task are ready.

Choose the simulator and Strict mode for a repeatable demo without model requests. Capture the page, review the sanitized image and text, add a mask if useful, approve the synthetic `field-2` value, review the payload and proposal, then use the separate insertion button. Verify the field and receipt. GhostMask does not submit the page.

The extension uses `activeTab` for temporary access to the page opened from the toolbar. If Chrome still blocks a capture, the panel offers an optional all-sites permission request. Chrome asks before granting it; GhostMask does not request it automatically. Some managed Chrome profiles block Developer mode or unpacked extensions. Use a profile where extension development is allowed for the live demo.

## Verification record

- `npm run verify`: TypeScript check and build passed; 42 code tests passed; 5 Chromium browser flows passed; the reserved frozen evaluation remained skipped.
- `python3 -m unittest discover tests`: 8 passed.
- `python3 scripts/fixture_manifest.py --check`: passed with a bit-for-bit manifest match.
- Production landing smoke check: HTTP 200 for the page, logo, and favicon; six page sections; 41 browser requests, all same-origin; no failed requests, console errors, or page errors. The menu opened at 390 px without horizontal overflow.
- The presentation deck contains six rendered and inspected slides. Its panel image is a Playwright screenshot, not a claim that the managed Chrome profile has GhostMask installed.

## Scope and limits

GhostMask is a local research and demo prototype, not a Chrome Web Store release or production privacy product. Selective detection can miss private content; inspect both image and text before sharing. The simulator makes no model request. Real model demos require a separately running local Ollama server. LM Studio has not been verified against a live installation, and broad browser, accessibility, and professional security reviews remain incomplete.
