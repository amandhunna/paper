# Sanitization

This repo is a **sanitized research artifact**. All data and naming must stay synthetic.

## Required

- Use `utility-alpha` as the canonical demo tenant.
- Store fixtures under `fixtures/geojson/`, `fixtures/map-config/`, `fixtures/scenarios/`.
- Use MapLibre with inline GeoJSON — no API tokens, no live tileset URLs.
- Reference defect classes by ID (T1–T13), not by production incident names.

## Forbidden

- Real utility or tenant names from any production platform.
- Production tileset URLs, CDN paths, or API keys.
- `.env` secrets committed to the repo.
- Domain-specific business rules (wildfire, mitigation, planning) — this is a generic mixed line–polygon map study.

## When adding fixtures

- GeoJSON: EPSG:4326, synthetic coordinates, clearly named defect variants (`circuits-offset.geojson`, `boundary-invalid.geojson`).
- Map config: under `fixtures/map-config/utility-alpha/` with descriptive filenames (`map-config.wrong-alias.json`).
- Scenarios: YAML in `fixtures/scenarios/` with `expected: [T*]` arrays.
