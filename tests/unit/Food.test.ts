import { describe, expect, it } from "vitest";
import { Board } from "@/engine/Board";
import { Snake } from "@/engine/Snake";
import { Food } from "@/engine/Food";

describe("Food", () => {
  it("never spawns on a snake cell", () => {
    const b = new Board({ width: 5, height: 1, walls: true });
    const s = new Snake({ x: 4, y: 0 }, 4, "RIGHT");
    const f = new Food(b, s, () => 0);
    expect(s.containsCell(f.item.pos)).toBe(false);
    expect(f.item.pos).toEqual({ x: 0, y: 0 });
  });

  it("respawns deterministically when given a seeded rng", () => {
    const b = new Board({ width: 4, height: 4, walls: true });
    const s = new Snake({ x: 0, y: 0 }, 1, "RIGHT");
    const seq = [0.1, 0.5, 0.99, 0.5];
    let i = 0;
    const rng = () => seq[i++ % seq.length];
    const f = new Food(b, s, rng);
    const first = f.item.pos;
    f.respawn(b, s);
    expect(f.item.pos).not.toEqual(first);
  });

  it("bonus food is worth more than normal", () => {
    const b = new Board({ width: 5, height: 5, walls: true });
    const s = new Snake({ x: 2, y: 2 }, 1, "RIGHT");
    const f = new Food(b, s, () => 0.01);
    expect(f.item.type).toBe("bonus");
    expect(f.item.points).toBeGreaterThan(10);
  });
});
