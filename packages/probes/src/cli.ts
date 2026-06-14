#!/usr/bin/env tsx
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { inspectMapConfigFile } from "./inspectConfig";
import { inspectGeoJsonFile } from "./inspectGeoJson";
import { classifyProbe } from "./runtimeStats";
import type { ProbeInput } from "@study/taxonomy";

const repoRoot = resolve(fileURLToPath(new URL("../../../", import.meta.url)));

function usage(): void {
  console.log(`
study-inspect — D+A research inspection CLI

  inspect config --tenant <id> [--file <path>]
  inspect geojson <path>
  inspect classify --probe <json-file>
  inspect test   (runs pnpm test in workspace)
`);
}

async function main(): Promise<void> {
  const args = process.argv.slice(2).filter((a) => a !== "--");
  const cmd = args[0];

  if (!cmd || cmd === "help" || cmd === "--help") {
    usage();
    process.exit(0);
  }

  if (cmd === "config") {
    const tenantIdx = args.indexOf("--tenant");
    const tenant = tenantIdx >= 0 ? args[tenantIdx + 1] : "utility-alpha";
    const fileIdx = args.indexOf("--file");
    const file =
      fileIdx >= 0
        ? args[fileIdx + 1]!
        : resolve(
            repoRoot,
            `fixtures/map-config/utility-alpha/map-config.valid.json`
          );
    const result = inspectMapConfigFile(file, tenant ?? "utility-alpha");
    console.log(JSON.stringify(result, null, 2));
    process.exit(result.ok ? 0 : 1);
  }

  if (cmd === "geojson") {
    const path = resolve(repoRoot, args[1] ?? "fixtures/geojson/utility-alpha/regions.geojson");
    const result = inspectGeoJsonFile(path);
    console.log(JSON.stringify(result, null, 2));
    process.exit(result.ok ? 0 : 1);
  }

  if (cmd === "classify") {
    const probeIdx = args.indexOf("--probe");
    const probePath =
      probeIdx >= 0
        ? resolve(repoRoot, args[probeIdx + 1]!)
        : resolve(repoRoot, "fixtures/scenarios/sample-probe.json");
    const probe = JSON.parse(readFileSync(probePath, "utf-8")) as ProbeInput;
    const result = classifyProbe(probe);
    console.log(JSON.stringify(result, null, 2));
    process.exit(0);
  }

  if (cmd === "test") {
    const { execSync } = await import("node:child_process");
    execSync("pnpm test", { cwd: repoRoot, stdio: "inherit" });
    process.exit(0);
  }

  console.error(`Unknown command: ${cmd}`);
  usage();
  process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
