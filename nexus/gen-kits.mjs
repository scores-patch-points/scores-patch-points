#!/usr/bin/env node
// nexus/gen-kits.mjs — EVERY REPO KNOWS WHAT IT IS, FROM ONE SOURCE.
// Generates nexus/kits/<repo>/CLAUDE.md for each public repo that has none, from the manifest (nexus/nexus.json), the repo's card (nexus/cards/<repo>.md),
// the nexus-wide rules (nexus/rules.json) and the survey (default branch). Nothing is typed twice: the kit says what the repo is and is NOT (its card), its
// doors, its gate and its siblings (a gap is stated as a gap), and the rules every repo of the nexus carries. `npm test` fails when nexus/kits/ differs from
// what this generates. Installing a kit into its repo is a separate, owner-approved step (nexus/install-kits.mjs).
//   node nexus/gen-kits.mjs --write     write nexus/kits/*/CLAUDE.md
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { load } from "./gen-map.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const MAP_URL = "https://github.com/scores-patch-points/scores-patch-points";
export const ARCHIVE_URL = "https://github.com/scores-patch-points/archive/blob/main/INDEX.md";
const HISTORY = `What has been tried and what is established: ${ARCHIVE_URL} (private; or \`gh api repos/scores-patch-points/archive/contents/INDEX.md -H "Accept: application/vnd.github.raw"\`). Read it before you design an experiment; put finished or abandoned experiment work there.`;
export const rules = () => JSON.parse(fs.readFileSync(path.join(HERE, "rules.json"), "utf8")).rules;

// NO WRONG DOOR (nexus/no-wrong-door.md): the two answers every repo gives, in the same words: where the one reader is, and how everything is installed. Here, in every kit and block, and in the READMEs
export const door = () => fs.readFileSync(path.join(HERE, "no-wrong-door.md"), "utf8").trimEnd();

// the note every repo carries about the one reading path (nexus/reading.md)
export const reading = () => fs.readFileSync(path.join(HERE, "reading.md"), "utf8").trimEnd();

// the card body without its heading line (the italic provenance line, e.g. the package and runtime, stays)
const cardBody = (card) => String(card ?? "").split("\n").filter((l, i) => !(i === 0 && l.startsWith("### "))).join("\n").trim();

export function kitFor(repo, { cards, manifest, survey, ruleList }) {
  const branch = survey?.repos?.[repo.name]?.defaultBranch ?? "main";
  const doors = repo.doors?.length ? repo.doors.map((d) => `  - \`${d}\``).join("\n") : "  - TYPED GAP: no door is declared for this repo yet. Say so; do not guess one.";
  const gate = repo.gate?.cmd ? `\`${repo.gate.cmd}\`` : `TYPED GAP (${repo.gate?.why ?? "not stated"}). Say so; do not claim it passes.`;
  const sibs = repo.siblings?.length ? repo.siblings.map((s) => `\`${s}\``).join(", ") : "none declared";
  const body = repo.level === "map" ? "- **Does:** assigns every repo its level, boundary and account; holds the nexus manifest, the cards, the survey and the generators.\n- **Doesn't include:** the ground itself: that is the record the map points to." : cardBody(cards[repo.name]);
  return [
    `# ${repo.name}: ${repo.summary}`,
    "",
    `> Generated from the nexus manifest (\`scores-patch-points/nexus\`). Do not edit by hand: change \`nexus/nexus.json\` or \`nexus/cards/${repo.name}.md\` in the map repo and regenerate; the map's tests catch drift.`,
    "",
    door(),
    "",
    "## What this repo is",
    `One repo of the **nexus** (\`scores-patch-points\`). Level \`${repo.level}\`. Default branch \`${branch}\`.${repo.placement === "proposed" ? " Its place on the map is PROPOSED; the owner has not confirmed it." : ""}`,
    "",
    body,
    "",
    "## Doors, gate, siblings",
    "- Doors:",
    doors,
    `- Gate (run it before you finish): ${gate}`,
    `- Siblings: ${sibs} (never reached into: rule 15)`,
    "",
    "## Rules in every repo of the nexus",
    ...ruleList.map((r, i) => `${i + 1}. ${r.rule}`),
    "",
    "## Before you start",
    `- \`git fetch\`; work from \`origin/${branch}\` and name the commit you read.`,
    `- ${HISTORY}`,
    "",
    reading(),
    "",
  ].join("\n");
}

// a repo gets a kit when the nexus MANAGES its CLAUDE.md (manifest "kit": "managed", set once the kit is installed) or when the survey found it has none
export const needsKit = (repo, survey) => !repo.private && repo.level !== "L3" && (repo.kit === "managed" || (survey?.repos?.[repo.name] && survey.repos[repo.name].claudeMd === false));

// Repos that keep their OWN CLAUDE.md (manifest "kit": "block") carry only a marked, generated block inside it; the rest of the file stays the repo's own.
export const BEGIN = "<!-- nexus:begin (generated from scores-patch-points/scores-patch-points nexus/blocks; do not edit between the markers) -->";
export const END = "<!-- nexus:end -->";
export function blockFor(repo, { survey, ruleList }) {
  const branch = survey?.repos?.[repo.name]?.defaultBranch ?? "main";
  const doors = repo.doors?.length ? repo.doors.map((d) => `  - \`${d}\``).join("\n") : "  - TYPED GAP: no door is declared. Say so; do not guess one.";
  const gate = repo.gate?.cmd ? `\`${repo.gate.cmd}\`` : `TYPED GAP (${repo.gate?.why ?? "not stated"}). Say so; do not claim it passes.`;
  const sibs = repo.siblings?.length ? repo.siblings.map((s) => `\`${s}\``).join(", ") : "none declared";
  return [
    BEGIN,
    door(),
    "",
    `## The nexus: where this repo sits`,
    `You are in one repo of the **nexus** (\`scores-patch-points\`). This repo: level \`${repo.level}\`, ${repo.summary}. Default branch \`${branch}\`.`,
    `- Doors:`,
    doors,
    `- Gate (run it before you finish): ${gate}`,
    `- Siblings: ${sibs} (never reached into: rule 15)`,
    `- ${HISTORY}`,
    "",
    "Rules in every repo of the nexus:",
    ...ruleList.map((r, i) => `${i + 1}. ${r.rule}`),
    "",
    reading(),
    END,
    "",
  ].join("\n");
}

// put (or replace) the block in an existing file: right after its first heading line; everything else is untouched
export function withBlock(text, block) {
  const b = text.indexOf(BEGIN), e = text.indexOf(END);
  if (b >= 0 && e > b) return text.slice(0, b) + block + text.slice(e + END.length).replace(/^\n/, "");
  const lines = text.split("\n"), h = lines.findIndex((l) => l.startsWith("# "));
  lines.splice(h + 1, 0, "", block.trimEnd());
  return lines.join("\n");
}
export const blockOf = (text) => { const b = text.indexOf(BEGIN), e = text.indexOf(END); return b >= 0 && e > b ? text.slice(b, e + END.length) + "\n" : null; };

export function generateBlocks(l = load(), ruleList = rules()) {
  const out = {};
  for (const r of l.manifest.repos) if (r.kit === "block") out[r.name] = blockFor(r, { ...l, ruleList });
  return out;
}
export function readBlocks() {
  const dir = path.join(HERE, "blocks"), out = {};
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir)) if (f.endsWith(".md")) out[f.slice(0, -3)] = fs.readFileSync(path.join(dir, f), "utf8");
  return out;
}

export function generateKits(l = load(), ruleList = rules()) {
  const out = {};
  for (const r of l.manifest.repos) if (needsKit(r, l.survey)) out[r.name] = kitFor(r, { ...l, ruleList });
  return out;
}

export function readKits() {
  const dir = path.join(HERE, "kits"), out = {};
  if (!fs.existsSync(dir)) return out;
  for (const n of fs.readdirSync(dir)) { const f = path.join(dir, n, "CLAUDE.md"); if (fs.existsSync(f)) out[n] = fs.readFileSync(f, "utf8"); }
  return out;
}

if (process.argv[1] && import.meta.url === new URL(`file://${path.resolve(process.argv[1])}`).href && process.argv.includes("--write")) {
  const kits = generateKits();
  for (const [n, t] of Object.entries(kits)) { fs.mkdirSync(path.join(HERE, "kits", n), { recursive: true }); fs.writeFileSync(path.join(HERE, "kits", n, "CLAUDE.md"), t); }
  const blocks = generateBlocks();
  fs.mkdirSync(path.join(HERE, "blocks"), { recursive: true });
  for (const [n, t] of Object.entries(blocks)) fs.writeFileSync(path.join(HERE, "blocks", n + ".md"), t);
  console.log(`gen-kits: wrote ${Object.keys(blocks).length} blocks: ${Object.keys(blocks).join(", ")}`);
  console.log(`gen-kits: wrote ${Object.keys(kits).length} kits: ${Object.keys(kits).join(", ")}`);
}
