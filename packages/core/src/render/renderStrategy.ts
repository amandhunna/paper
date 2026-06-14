// Extracted pattern from production utility map platform; sanitized for research.

export const MAP_LITERAL_CHUNK_SIZE = 200;
export const MAP_MAX_IN_LITERALS_PER_FILTER = 200;
export const MAP_MAX_ANY_BRANCHES_PER_FILTER = 8;
export const FILTER_MODE_MAX_CIRCUITS = 800;
export const FILTER_MODE_MAX_PER_BUCKET = 200;
export const FEATURE_STATE_MIN_CIRCUITS = 801;

export type RenderStrategy = "filterPerLevel" | "featureState";

export type CircuitStats = {
  totalCircuits: number;
  maxBucketSize: number;
  maxAnyBranches: number;
};

export const countAnyBranchesForBucket = (bucketSize: number): number => {
  if (bucketSize <= 0) return 0;
  return Math.ceil(bucketSize / MAP_LITERAL_CHUNK_SIZE);
};

export const computeCircuitStats = (bucketSizes: number[]): CircuitStats => {
  const maxBucketSize = Math.max(0, ...bucketSizes);
  const maxAnyBranches = Math.max(
    0,
    ...bucketSizes.map((size) => countAnyBranchesForBucket(size))
  );
  return {
    totalCircuits: bucketSizes.reduce((a, b) => a + b, 0),
    maxBucketSize,
    maxAnyBranches,
  };
};

export const resolveRenderStrategy = (stats: CircuitStats): RenderStrategy => {
  if (stats.totalCircuits >= FEATURE_STATE_MIN_CIRCUITS) return "featureState";
  if (stats.totalCircuits > FILTER_MODE_MAX_CIRCUITS) return "featureState";
  if (stats.maxBucketSize > FILTER_MODE_MAX_PER_BUCKET) return "featureState";
  if (stats.maxAnyBranches > MAP_MAX_ANY_BRANCHES_PER_FILTER) return "featureState";
  return "filterPerLevel";
};
