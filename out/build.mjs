#!/usr/bin/env node
/**
 * Assemble modular paper sections into out/paper-full.md
 * Usage: node out/build.mjs [--practitioner]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = __dirname;

const FULL_SECTIONS = [
  "00-metadata.md",
  "01-abstract.md",
  "02-introduction.md",
  "03-background.md",
  "04-system-context.md",
  "05-taxonomy.md",
  "06-inspection-pipeline.md",
  "07-selection-policy.md",
  "08-case-studies.md",
  "09-evaluation.md",
  "10-related-work.md",
  "11-discussion.md",
  "12-conclusion.md",
  "appendix-a-checklist.md",
  "appendix-b-repro.md",
];

const PRACTITIONER_SECTIONS = [
  "00-metadata.md",
  "01-abstract.md",
  "02-introduction.md",
  "03-background.md",
  "04-system-context.md",
  "05-taxonomy.md",
  "06-inspection-pipeline.md",
  "07-selection-policy.md",
  "08-case-studies.md",
  "09-evaluation.md",
  "10-related-work.md",
  "11-discussion.md",
  "12-conclusion.md",
  "appendix-a-checklist.md",
];

const isPractitioner = process.argv.includes("--practitioner");
const sections = isPractitioner ? PRACTITIONER_SECTIONS : FULL_SECTIONS;
const outputName = isPractitioner ? "paper-practitioner.md" : "paper-full.md";

const header = `# From Shapefile to Selection

> Assembled ${new Date().toISOString().slice(0, 10)} from \`out/*\` modular sections.
> ${isPractitioner ? "Practitioner cut (FOSS4G)" : "Full academic cut"}

---

`;

const parts = sections.map((file) => {
  const path = join(outDir, file);
  const content = readFileSync(path, "utf8");
  return `<!-- source: ${file} -->\n\n${content}`;
});

const footer = `\n---\n\n## References\n\nSee \`out/references.bib\` and §9 numbered references.\n`;

const assembled = header + parts.join("\n\n---\n\n") + footer;
const outPath = join(outDir, outputName);

writeFileSync(outPath, assembled, "utf8");

const wordCount = assembled.split(/\s+/).filter(Boolean).length;
console.log(`Built ${outputName}`);
console.log(`  Sections: ${sections.length}`);
console.log(`  Approx words: ${wordCount}`);
