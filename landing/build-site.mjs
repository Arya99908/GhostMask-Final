import { cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const output = path.join(root, "site-dist");

const files = [
  "favicon.svg",
  "logo.png",
  "assets/backgrounds/backgrounds.css",
  "assets/backgrounds/backgrounds.js",
  "assets/diagrams/diagram.css",
  "assets/diagrams/diagram.js",
  "assets/diagrams/mount.js",
  "assets/effects/fluted-glass/effect.js",
  "assets/effects/fx.js",
  "assets/effects/gradient-mesh/effect.js",
  "assets/icons/icon.css",
  "assets/icons/ui-check.svg",
  "assets/icons/ui-cpu.svg",
  "assets/icons/ui-file-text.svg",
  "assets/icons/ui-globe.svg",
  "assets/icons/ui-server.svg",
  "assets/icons/ui-shield.svg",
  "assets/icons/ui-terminal.svg",
  "assets/layout/layout.css",
  "assets/layout/layout.js",
  "assets/moments/counter-rolls/moment.css",
  "assets/moments/counter-rolls/moment.js",
  "assets/moments/lib.js",
  "assets/moments/line-carries-colour/moment.css",
  "assets/moments/line-carries-colour/moment.js",
  "assets/moments/moments.js",
  "assets/motion/motion.css",
  "assets/motion/motion.js",
  "assets/system.css",
  "assets/system.js",
  "assets/ui/base.css",
  "assets/ui/cards.css",
  "assets/ui/checklist/fragment.css",
  "assets/ui/checklist/fragment.js",
  "assets/ui/diff-review/fragment.css",
  "assets/ui/diff-review/fragment.js",
  "assets/ui/terminal-run/fragment.css",
  "assets/ui/terminal-run/fragment.js",
  "assets/ui/toggles/fragment.css",
  "assets/ui/toggles/fragment.js",
  "assets/ui/ui.js",
  "assets/ui/window/fragment.css",
  "assets/ui/window/fragment.js",
];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(path.join(root, "index.html"), path.join(output, "index.html"));

for (const file of files) {
  const source = path.join(root, file);
  const destination = path.join(output, file);
  await mkdir(path.dirname(destination), { recursive: true });
  await cp(source, destination);
}

console.log(`Built Vercel landing output with ${files.length + 1} local files.`);
