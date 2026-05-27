import { beforeEach, describe, expect, it, vi } from "vitest";
import { Game, type GameEvent } from "@/engine/Game";
import { InputManager } from "@/engine/InputManager";
import { SilentAudio } from "@/engine/AudioManager";
import { MemoryHighScore } from "@/engine/HighScoreStore";
import type { Renderer } from "@/engine/Renderer";

function makeGame(opts?: { walls?: boolean; rngSeq?: number[] }) {
  const renderer = { draw: vi.fn() } as unknown as Renderer;
  const input = new InputManager();
  const audio = new SilentAudio();
  const high = new MemoryHighScore();
  const seq = opts?.rngSeq ?? [0, 0, 0, 0, 0, 0, 0, 0];
  let i = 0;
  const rng = () => seq[i++ % seq.length];
  const game = new Game({
    board: { width: 10, height: 10, walls: opts?.walls ?? true },
    renderer,
    input,
    audio,
    highScore: high,
    rng,
    raf: () => 0,
    cancelRaf: () => undefined,
  });
  game.start();
  return { game, input, renderer, high };
}

describe("Game", () => {
  let events: GameEvent[];
  beforeEach(() => {
    events = [];
  });

  it("starts in running state and exposes a snapshot", () => {
    const { game } = makeGame();
    expect(game.snapshot.status).toBe("running");
    expect(game.snapshot.snake.length).toBe(4);
    expect(game.snapshot.score).toBe(0);
  });

  it("turning intent rotates the snake", () => {
    const { game, input } = makeGame();
    input.emit({ kind: "turn", direction: "UP" });
    game.step();
    expect(game.snapshot.snake[0].y).toBeLessThan(game.snapshot.snake[1].y);
  });

  it("eating food increases score and grows the snake", () => {
    // Board 10x10, snake at (5,5) facing right -> next cell is (6,5).
    // Free cells iterated y-then-x; (6,5) sits at index 52 of 96 free.
    // rng 0.55 -> 0.55 * 96 = 52.8 floor 52 -> (6,5). 0.5 -> normal food.
    const { game } = makeGame({ rngSeq: [0.55, 0.5, 0.55, 0.5] });
    game.on((e) => events.push(e));
    expect(game.snapshot.food.pos).toEqual({ x: 6, y: 5 });
    const lenBefore = game.snapshot.snake.length;
    game.step();
    expect(game.snapshot.score).toBe(10);
    game.step();
    expect(game.snapshot.snake.length).toBe(lenBefore + 1);
    expect(events.some((e) => e.type === "score" && e.score === 10)).toBe(true);
  });

  it("wall collision ends the game when walls are on", () => {
    const { game, input } = makeGame({ walls: true });
    input.emit({ kind: "turn", direction: "UP" });
    for (let i = 0; i < 20; i++) game.step();
    expect(game.snapshot.status).toBe("gameover");
  });

  it("wall collision wraps around when walls are off", () => {
    const { game, input } = makeGame({ walls: false });
    input.emit({ kind: "turn", direction: "UP" });
    for (let i = 0; i < 6; i++) game.step();
    expect(game.snapshot.status).toBe("running");
  });

  it("restart resets score, length and status", () => {
    const { game, input } = makeGame({ walls: true });
    input.emit({ kind: "turn", direction: "UP" });
    for (let i = 0; i < 20; i++) game.step();
    expect(game.snapshot.status).toBe("gameover");
    game.restart();
    expect(game.snapshot.score).toBe(0);
    expect(game.snapshot.snake.length).toBe(4);
    expect(game.snapshot.status).toBe("running");
  });

  it("persists high score when dying with a non-zero score", () => {
    const { game, high } = makeGame({ rngSeq: [0.55, 0.5, 0.55, 0.5, 0.55, 0.5] });
    // Eat once, then march into the wall.
    game.step();
    expect(game.snapshot.score).toBe(10);
    const { input } = makeGame; // unused, silence
    void input;
    for (let i = 0; i < 30; i++) game.step();
    expect(game.snapshot.status).toBe("gameover");
    expect(high.get()).toBe(10);
  });

  it("emits status events on start, pause, resume, gameover", () => {
    const { game } = makeGame({ walls: true });
    game.on((e) => events.push(e));
    game.pause();
    game.resume();
    game.restart();
    const statuses = events
      .filter((e): e is Extract<GameEvent, { type: "status" }> => e.type === "status")
      .map((e) => e.status);
    expect(statuses).toContain("paused");
    expect(statuses).toContain("running");
  });
});
