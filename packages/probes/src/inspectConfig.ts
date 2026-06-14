import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  isValidMapCenterEntry,
  resolveTilesetTenantId,
  setMapConfigForTests,
} from "@study/core";
import type { MapCenterEntry } from "@study/core";

export type ConfigInspectResult = {
  ok: boolean;
  tenant: string;
  errors: string[];
  warnings: string[];
  tilesetTenantId?: string;
};

export function inspectMapConfigFile(
  filePath: string,
  authTenant: string
): ConfigInspectResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!existsSync(filePath)) {
    return { ok: false, tenant: authTenant, errors: [`File not found: ${filePath}`], warnings };
  }

  let data: unknown;
  try {
    data = JSON.parse(readFileSync(filePath, "utf-8"));
  } catch {
    return { ok: false, tenant: authTenant, errors: ["Invalid JSON"], warnings };
  }

  if (!isValidMapCenterEntry(data)) {
    errors.push("Missing required fields: longitude, latitude, zoom");
    return { ok: false, tenant: authTenant, errors, warnings };
  }

  const entry = data as MapCenterEntry;
  setMapConfigForTests(authTenant, entry);
  const tilesetTenantId = resolveTilesetTenantId(authTenant);

  if (entry.tilesetTenantId && entry.tilesetTenantId !== authTenant) {
    warnings.push(
      `tilesetTenantId alias "${entry.tilesetTenantId}" differs from auth tenant "${authTenant}" (T1 check)`
    );
  }

  if (!entry.circuitTileStateSuffixes?.length) {
    warnings.push("circuitTileStateSuffixes empty — multi-state networks may fail (T9)");
  }

  return {
    ok: errors.length === 0,
    tenant: authTenant,
    errors,
    warnings,
    tilesetTenantId,
  };
}
