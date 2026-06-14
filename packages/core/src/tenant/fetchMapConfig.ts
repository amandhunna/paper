// Extracted pattern from production utility map platform; sanitized for research.

export type FetchMapConfigFailureReason =
  | "not_found"
  | "network"
  | "http"
  | "invalid";

export type FetchMapConfigResult<T> =
  | { ok: true; data: T }
  | { ok: false; reason: FetchMapConfigFailureReason; status?: number };

export async function fetchMapConfigJson<T>(options: {
  label: string;
  tenantId: string;
  url: string;
  validate: (data: unknown) => data is T;
}): Promise<FetchMapConfigResult<T>> {
  const { tenantId: _tenantId, label: _label, url, validate } = options;
  let response: Response;
  try {
    response = await fetch(url);
  } catch {
    return { ok: false, reason: "network" };
  }

  if (!response.ok) {
    if (response.status === 404) {
      return { ok: false, reason: "not_found", status: response.status };
    }
    return { ok: false, reason: "http", status: response.status };
  }

  const data = (await response.json()) as unknown;
  if (!validate(data)) {
    return { ok: false, reason: "invalid" };
  }
  return { ok: true, data };
}

export async function loadMapConfigForTenant<T>(options: {
  tenantId: string;
  url: string;
  validate: (data: unknown) => data is T;
  onLoaded: (tenantId: string, data: T) => void;
  onFallback: (tenantId: string) => void;
}): Promise<FetchMapConfigResult<T>> {
  const result = await fetchMapConfigJson({
    label: "map-config",
    tenantId: options.tenantId,
    url: options.url,
    validate: options.validate,
  });
  if (result.ok) {
    options.onLoaded(options.tenantId.trim(), result.data);
  } else {
    options.onFallback(options.tenantId.trim());
  }
  return result;
}
