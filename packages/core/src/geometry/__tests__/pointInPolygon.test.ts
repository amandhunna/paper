import { describe, expect, it } from "vitest";
import {
  isLngLatInsidePolygonalGeometry,
  isLngLatOutsidePolygon,
} from "../pointInPolygon";

describe("pointInPolygon", () => {
  const unitSquare = {
    type: "Polygon" as const,
    coordinates: [
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
        [0, 0],
      ],
    ],
  };

  it("inside center", () => {
    expect(isLngLatInsidePolygonalGeometry([0.5, 0.5], unitSquare)).toBe(true);
    expect(isLngLatOutsidePolygon([0.5, 0.5], unitSquare)).toBe(false);
  });

  it("outside corner", () => {
    expect(isLngLatInsidePolygonalGeometry([2, 2], unitSquare)).toBe(false);
    expect(isLngLatOutsidePolygon([2, 2], unitSquare)).toBe(true);
  });

  it("hole: point in hole is outside polygon fill", () => {
    const withHole = {
      type: "Polygon" as const,
      coordinates: [
        [
          [0, 0],
          [4, 0],
          [4, 4],
          [0, 4],
          [0, 0],
        ],
        [
          [1, 1],
          [3, 1],
          [3, 3],
          [1, 3],
          [1, 1],
        ],
      ],
    };
    expect(isLngLatInsidePolygonalGeometry([2, 2], withHole)).toBe(false);
    expect(isLngLatInsidePolygonalGeometry([0.5, 0.5], withHole)).toBe(true);
  });
});
