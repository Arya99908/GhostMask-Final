# GhostMask 0.2 — 3-Minute Live Judge Demo Script

## Pre-Flight Checklist (30 seconds before presenting)

1. Terminal 1:
   ```sh
   cd GhostMask-Final
   npm run demo
   ```
2. Optional local landing preview in Terminal 2:
   ```sh
   python3 -m http.server 4174 --directory landing/site-dist
   ```
3. Optional local LLM (if showing live Ollama instead of the deterministic Simulator):
   ```sh
   OLLAMA_HOST=127.0.0.1:11434 OLLAMA_ORIGINS='chrome-extension://*' OLLAMA_NUM_PARALLEL=1 OLLAMA_MAX_LOADED_MODELS=1 ollama serve
   ```
4. Chrome:
   - Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select `GhostMask-Final/dist/`.
   - Open `http://127.0.0.1:4173` in a tab.
   - Click the **GhostMask** toolbar icon while that tab is active to grant `activeTab` access and open the Side Panel.

---

## 0:00 – 0:30 · The Hook (Why GhostMask Exists)

> "Browser AI agents make form filling easy, but today they ask you to ship entire screenshots and raw DOM trees—including unrelated private notes, tokens, and personal emails—to a model.
> GhostMask puts a **local privacy firewall** in Chrome's Side Panel between the page and the model. Nothing leaves until you inspect the masked screenshot, inspect the redacted text, and approve scoped single-use UUID tokens."

---

## 0:30 – 2:15 · The Live Walkthrough

### 1. Capture & Selective Offline Redaction (0:30 – 1:05)
- In Step 1 (**Boundary**), select the `http://127.0.0.1:4173` tab.
- Keep **Privacy Mode** on **Selective masking + review** (with offline English OCR enabled under Advanced Settings) and **Task Goal** on **Fill fields I approve**.
- Click **Start fresh task**, then **Capture & Protect Page**.
- Point to Step 2 (**Inspect & Adjust Redactions**):
  - Show the **Sanitized View for Assistant**: the public reimbursement policy remains readable, while `Taylor Example`, `SYNTH-PRIVATE-NOTE-44`, and `taylor@example.test` are painted over with opaque `#18222f` pixels.
  - Show **Redacted Text Extracted**: sensitive spans are replaced with `[MASKED]`.
  - Drag a quick rectangle directly on the sanitized screenshot (or add a phrase under *Protect extra phrases*) to demonstrate interactive user masking before sharing.

### 2. Separate Viewing from Filling with Scoped Tokens (1:05 – 1:45)
- Scroll to Step 3 (**Safe Form Assistance**).
- In **Prepare Values for Detected Fields** (or single-field approval):
  - Check `field-2 (Contact email)` and enter `approved@example.test`. Click **Approve Selected Values**.
- Point to the **Review & Execute** payload box:
  - Emphasize that the JSON contains **zero raw screenshots** and **zero typed email values**—only safe field metadata (`field-2`) and a random, single-use UUID token.
- Click **I reviewed this payload** → **Ask for action proposal** → **Insert and verify locally**.
- Show `approved@example.test` filled into `Contact email` on the demo page and point out the verified audit receipt. Note that **GhostMask never clicks Submit**.

### 3. Fail-Closed Stale-Capture Guard (1:45 – 2:15)
- On the demo page, click **Add private content** (`#dynamic`), which injects `Added private value: SYNTH-DYNAMIC-99` into the DOM.
- Back in the panel, try to proceed or review/propose on the stale capture: GhostMask **blocks immediately** with `STALE_CAPTURE` and pauses the task rather than leaking newly added content.
- Click **Resume** in the footer, re-capture, or click **Abort and clear** to prove all volatile observations and tokens are wiped from memory.

---

## 2:15 – 3:00 · Architecture & Honest Boundaries

- **Central Gateway:** Every model request passes through `Gateway` (`Simulator`, `Ollama qwen3:0.6b`, or `LM Studio`). Raw pixels and token secrets never enter the wire payload.
- **No Persistent Secret Vault:** Tokens live strictly in volatile panel memory with task/origin/document/field/policy-version scoping and 60-second TTLs.
- **Honest Scope:** GhostMask 0.2 is a local research prototype for English HTML pages—not a universal privacy guarantee across arbitrary sites, cross-origin iframes, or canvas apps. Detection can miss things, which is why human review of both image and text is built into the core flow.

---

## Judge Q&A Cheat Sheet

- **Q: Why not just blur sensitive fields on the live DOM?**
  *A: DOM overlays don't sanitize what gets serialized or screenshotted. GhostMask paints opaque `#18222f` pixels directly into an exported PNG buffer, verifies the painted pixels byte-by-byte, and strips raw text separately.*
- **Q: Could a prompt injection on the webpage hijack the model into stealing data?**
  *A: Even if a model returns a forged target or wrong token, `Session.propose()` and `Session.execute()` verify the token against the user-approved grant list, field category, origin, document ID, and DOM generation before resolving locally.*
- **Q: Why doesn't GhostMask support cloud models yet?**
  *A: This 0.2 prototype isolates all inference to loopback (`127.0.0.1`) or the zero-network Simulator so the privacy boundary can be audited deterministically before adding external providers.*
- **Q: Why is `Message` (`field-3`) locked by default?**
  *A: GhostMask enforces least-privilege field categories (`Contact details` only by default). Users explicitly opt into `Unclassified fields` in Step 1 settings before any model can propose filling them.*
