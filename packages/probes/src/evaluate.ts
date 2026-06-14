#!/usr/bin/env tsx
import { readFileSync, readdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { classifyFromProbe, type DefectClassId } from "@study/taxonomy";
import type { ProbeInput } from "@study/taxonomy";
import { inspectMapConfigFile } from "./inspectConfig";
import { inspectGeoJsonFile } from "./inspectGeoJson";

const repoRoot = resolve(fileURLToPath(new URL("../../../", import.meta.url)));
const scenariosDir = resolve(repoRoot, "fixtures/scenarios");

type Scenario = {
  id: string;
  description: string;
  expected: DefectClassId[];
  probe?: ProbeInput;
  configFile?: string;
  geojsonFile?: string;
  authTenant?: string;
};

function loadScenarios(): Scenario[] {
  const files = readdirSync(scenariosDir).filter((f) => f.endsWith(".yaml") || f.endsWith(".yml"));
  return files.flatMap((file) => {
    const raw = parse(readFileSync(join(scenariosDir, file), "utf-8"));
    if (Array.isArray(raw)) return raw as Scenario[];
    return [raw as Scenario];
  });
}

function runScenario(scenario: Scenario): { pass: boolean; actual: DefectClassId[] } {
  let actual: DefectClassId[] = [];

  if (scenario.probe) {
    actual = classifyFromProbe(scenario.probe);
  }

  if (scenario.configFile) {
    const result = inspectMapConfigFile(
      resolve(repoRoot, scenario.configFile),
      scenario.authTenant ?? "utility-alpha"
    );
    if (!result.ok) actual.push("T12");
    if (result.warnings.some((w) => w.includes("T1"))) actual.push("T1");
    if (result.warnings.some((w) => w.includes("T9"))) actual.push("T9");
  }

  if (scenario.geojsonFile) {
    const result = inspectGeoJsonFile(resolve(repoRoot, scenario.geojsonFile));
    if (!result.ok) actual.push("T5");
    if (result.warnings.some((w) => w.includes("T3"))) actual.push("T3");
  }

  actual = [...new Set(actual)];
  const pass = scenario.expected.every((e) => actual.includes(e));
  return { pass, actual };
}

async function main(): Promise<void> {
  const scenarios = loadScenarios();
  let passed = 0;
  let failed = 0;

  console.log(`Running ${scenarios.length} scenario(s)...\n`);

  for (const scenario of scenarios) {
    const { pass, actual } = runScenario(scenario);
    const status = pass ? "PASS" : "FAIL";
    console.log(`[${status}] ${scenario.id}: ${scenario.description}`);
    console.log(`  expected: ${scenario.expected.join(", ")}`);
    console.log(`  actual:   ${actual.join(", ") || "(none)"}\n`);
    if (pass) passed++;
    else failed++;
  }

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
