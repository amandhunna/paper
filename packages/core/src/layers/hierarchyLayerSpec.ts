// Extracted pattern from production utility map platform; sanitized for research.

export type HierarchyLevel = 0 | 1 | 2;

export type HierarchyLayerPair = {
  sourceId: string;
  sourceLayer: string;
  fillLayerId: string;
  boundaryLayerId: string;
  primaryKey: string;
  level: HierarchyLevel;
};

export function getLevelFillLayerId(level: number, sourceIndex = 0): string {
  return `level-${level}-fill-${sourceIndex + 1}`;
}

export function getLevelBoundaryLayerId(level: number, sourceIndex = 0): string {
  return `level-${level}-boundary-${sourceIndex + 1}`;
}

export function buildHierarchySourceId(level: number, sourceIndex = 0): string {
  return `level-${level}-source-${sourceIndex + 1}`;
}

export type HierarchySourceInput = {
  level: HierarchyLevel;
  tilesetUrl: string;
  sourceLayer: string;
  primaryKey: string;
  sourceIndex?: number;
};

/** Fill + line pair for polygon hierarchy boundaries (vector tile pattern). */
export function buildHierarchyLayerPair(input: HierarchySourceInput): HierarchyLayerPair {
  const sourceIndex = input.sourceIndex ?? 0;
  const sourceId = buildHierarchySourceId(input.level, sourceIndex);
  return {
    sourceId,
    sourceLayer: input.sourceLayer,
    fillLayerId: getLevelFillLayerId(input.level, sourceIndex),
    boundaryLayerId: getLevelBoundaryLayerId(input.level, sourceIndex),
    primaryKey: input.primaryKey,
    level: input.level,
  };
}

export function buildStandardHierarchyStack(
  tilesetTenantId: string
): HierarchyLayerPair[] {
  const base = `mapbox://tileset-provider.${tilesetTenantId}`;
  return [
    buildHierarchyLayerPair({
      level: 0,
      tilesetUrl: `${base}_states`,
      sourceLayer: `${tilesetTenantId}_states`,
      primaryKey: "state",
    }),
    buildHierarchyLayerPair({
      level: 1,
      tilesetUrl: `${base}_regions`,
      sourceLayer: `${tilesetTenantId}_regions`,
      primaryKey: "region_id",
    }),
    buildHierarchyLayerPair({
      level: 2,
      tilesetUrl: `${base}_subregions`,
      sourceLayer: `${tilesetTenantId}_subregions`,
      primaryKey: "subreg_id",
    }),
  ];
}
