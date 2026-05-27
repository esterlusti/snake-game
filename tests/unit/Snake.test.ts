import { describe, expect, it } from "vitest";
import { Snake } from "@/engine/Snake";

describe("Snake", () => {
  it("starts with the requested length stretched against its direction", () => {
    const s = new Snake({ x: 5, y: 5 }, 3, "RIGHT");
    expect(s.length).toBe(3);
    expect(s.head).toEqual({ x: 5, y: 5 });
    expect(s.segments[2]).toEqual({ x: 3, y: 5 });
  });

  it("advances one cell", () => {
    const s = new Snake({ x: 5, y: 5 }, 3, "RIGHT");
    s.advance(s.nextHead());
    expect(s.head).toEqual({ x: 6, y: 5 });
    expect(s.length).toBe(3);
  });

  it("grows when fed", () => {
    const s = new Snake({ x: 5, y: 5 }, 3, "RIGHT");
    s.grow();
    s.advance(s.nextHead());
    expect(s.length).toBe(4);
  });

  it("rejects 180-degree turns", () => {
    const s = new Snake({ x: 5, y: 5 }, 3, "RIGHT");
    s.turn("LEFT");
    expect(s.nextHead()).toEqual({ x: 6, y: 5 });
  });

  it("detects self-collision after wrapping back", () => {
    const s = new Snake({ x: 5, y: 5 }, 5, "RIGHT");
    s.turn("DOWN");
    s.advance(s.nextHead());
    s.turn("LEFT");
    s.advance(s.nextHead());
    s.turn("UP");
    s.advance(s.nextHead());
    expect(s.hitsSelf()).toBe(true);
  });

  it("containsCell ignoring head distinguishes head from body", () => {
    const s = new Snake({ x: 5, y: 5 }, 3, "RIGHT");
    expect(s.containsCell({ x: 5, y: 5 })).toBe(true);
    expect(s.containsCell({ x: 5, y: 5 }, true)).toBe(false);
  });
});
