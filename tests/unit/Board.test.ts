import { describe, expect, it } from "vitest";
import { Board } from "@/engine/Board";

describe("Board", () => {
  const b = new Board({ width: 10, height: 8, walls: true });

  it("knows inside/outside", () => {
    expect(b.isInside({ x: 0, y: 0 })).toBe(true);
    expect(b.isInside({ x: 9, y: 7 })).toBe(true);
    expect(b.isInside({ x: -1, y: 0 })).toBe(false);
    expect(b.isInside({ x: 10, y: 0 })).toBe(false);
    expect(b.isInside({ x: 0, y: 8 })).toBe(false);
  });

  it("wraps coordinates", () => {
    expect(b.wrap({ x: -1, y: 0 })).toEqual({ x: 9, y: 0 });
    expect(b.wrap({ x: 10, y: 0 })).toEqual({ x: 0, y: 0 });
    expect(b.wrap({ x: 5, y: 8 })).toEqual({ x: 5, y: 0 });
    expect(b.wrap({ x: 5, y: -1 })).toEqual({ x: 5, y: 7 });
  });

  it("reports cell count", () => {
    expect(b.cellCount()).toBe(80);
  });
});
