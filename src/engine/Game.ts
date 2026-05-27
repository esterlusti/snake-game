import { Board, type BoardOptions } from "./Board";
import { Snake } from "./Snake";
import { Food, type Rng } from "./Food";
import type { AudioManager } from "./AudioManager";
import type { HighScoreStore } from "./HighScoreStore";
import type { InputManager, GameIntent } from "./InputManager";
import type { Renderer } from "./Renderer";
import type { GameSnapshot, GameStatus } from "./types";

export interface GameDeps {
  board: BoardOptions;
  renderer: Renderer;
  input: InputManager;
  audio: AudioManager;
  highScore: HighScoreStore;
  rng?: Rng;
  startTickMs?: number;
  minTickMs?: number;
  raf?: (cb: FrameRequestCallback) => number;
  cancelRaf?: (id: number) => void;
}

export type GameEvent =
  | { type: "score"; score: number }
  | { type: "highScore"; score: number }
  | { type: "status"; status: GameStatus }
  | { type: "level"; level: number };

export type GameListener = (event: GameEvent) => void;

const DEFAULT_START_TICK = 160;
const DEFAULT_MIN_TICK = 55;

export class Game {
  private board: Board;
  private snake: Snake;
  private food: Food;
  private renderer: Renderer;
  private input: InputManager;
  private audio: AudioManager;
  private highScore: HighScoreStore;
  private rng: Rng;
  private startTickMs: number;
  private minTickMs: number;
  private raf: (cb: FrameRequestCallback) => number;
  private cancelRaf: (id: number) => void;

  private _score = 0;
  private _level = 1;
  private _high = 0;
  private _status: GameStatus = "idle";
  private rafId: number | null = null;
  private lastFrameTime = 0;
  private accumulator = 0;
  private listeners = new Set<GameListener>();
  private unsubInput?: () => void;

  constructor(deps: GameDeps) {
    this.board = new Board(deps.board);
    this.renderer = deps.renderer;
    this.input = deps.input;
    this.audio = deps.audio;
    this.highScore = deps.highScore;
    this.rng = deps.rng ?? Math.random;
    this.startTickMs = deps.startTickMs ?? DEFAULT_START_TICK;
    this.minTickMs = deps.minTickMs ?? DEFAULT_MIN_TICK;
    this.raf =
      deps.raf ??
      (typeof window !== "undefined" ? window.requestAnimationFrame.bind(window) : ((cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 16) as unknown as number));
    this.cancelRaf =
      deps.cancelRaf ??
      (typeof window !== "undefined" ? window.cancelAnimationFrame.bind(window) : ((id: number) => clearTimeout(id)));

    const startPos = { x: Math.floor(this.board.width / 2), y: Math.floor(this.board.height / 2) };
    this.snake = new Snake(startPos, 4, "RIGHT");
    this.food = new Food(this.board, this.snake, this.rng);
    this._high = this.highScore.get();
  }

  get snapshot(): GameSnapshot {
    return {
      snake: this.snake.segments,
      direction: this.snake.direction,
      food: this.food.item,
      score: this._score,
      highScore: this._high,
      level: this._level,
      status: this._status,
      board: { width: this.board.width, height: this.board.height, walls: this.board.walls },
    };
  }

  on(fn: GameListener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  start(): void {
    if (this._status === "running") return;
    this.unsubInput?.();
    this.unsubInput = this.input.subscribe(this.handleIntent);
    this.setStatus("running");
    this.lastFrameTime = 0;
    this.accumulator = 0;
    this.rafId = this.raf(this.loop);
  }

  pause(): void {
    if (this._status !== "running") return;
    this.setStatus("paused");
  }

  resume(): void {
    if (this._status !== "paused") return;
    this.lastFrameTime = 0;
    this.setStatus("running");
  }

  togglePause(): void {
    if (this._status === "running") this.pause();
    else if (this._status === "paused") this.resume();
  }

  restart(): void {
    const startPos = { x: Math.floor(this.board.width / 2), y: Math.floor(this.board.height / 2) };
    this.snake = new Snake(startPos, 4, "RIGHT");
    this.food = new Food(this.board, this.snake, this.rng);
    this._score = 0;
    this._level = 1;
    this.emit({ type: "score", score: 0 });
    this.emit({ type: "level", level: 1 });
    this.accumulator = 0;
    this.lastFrameTime = 0;
    this.setStatus("running");
  }

  setWalls(walls: boolean): void {
    this.board.walls = walls;
  }

  stop(): void {
    if (this.rafId != null) this.cancelRaf(this.rafId);
    this.rafId = null;
    this.unsubInput?.();
    this.unsubInput = undefined;
  }

  /** Single tick — exposed for tests. */
  step(): void {
    this.tick();
  }

  private handleIntent = (i: GameIntent) => {
    this.audio.resume();
    if (i.kind === "turn") {
      if (this._status === "idle") {
        this.restart();
      } else if (this._status === "gameover") {
        return;
      } else if (this._status === "paused") {
        this.resume();
      }
      this.snake.turn(i.direction);
    } else if (i.kind === "pause") {
      this.togglePause();
    } else if (i.kind === "restart") {
      this.restart();
    }
  };

  private currentTickMs(): number {
    const decay = Math.min(this._level - 1, 20) * 6;
    return Math.max(this.minTickMs, this.startTickMs - decay);
  }

  private loop = (now: number) => {
    if (this.lastFrameTime === 0) this.lastFrameTime = now;
    const dt = now - this.lastFrameTime;
    this.lastFrameTime = now;

    if (this._status === "running") {
      this.accumulator += dt;
      const interval = this.currentTickMs();
      while (this.accumulator >= interval && this._status === "running") {
        this.tick();
        this.accumulator -= interval;
      }
    }

    this.renderer.draw(this.board, this.snake, this.food, this._status);
    this.rafId = this.raf(this.loop);
  };

  private tick(): void {
    let head = this.snake.nextHead();

    if (!this.board.isInside(head)) {
      if (this.board.walls) {
        this.die();
        return;
      }
      head = this.board.wrap(head);
    }

    // Self-collision check: head against any existing segment.
    if (this.snake.containsCell(head)) {
      this.die();
      return;
    }

    this.snake.advance(head);

    const f = this.food.item;
    if (head.x === f.pos.x && head.y === f.pos.y) {
      const growBy = f.type === "bonus" ? 3 : 1;
      this.snake.grow(growBy);
      this._score += f.points;
      this.emit({ type: "score", score: this._score });
      if (f.type === "bonus") this.audio.bonus();
      else this.audio.chomp();
      const newLevel = Math.floor(this._score / 50) + 1;
      if (newLevel !== this._level) {
        this._level = newLevel;
        this.emit({ type: "level", level: newLevel });
      }
      this.food.respawn(this.board, this.snake);
    }
  }

  private die(): void {
    this.audio.death();
    if (this._score > this._high) {
      this._high = this._score;
      this.highScore.set(this._high);
      this.emit({ type: "highScore", score: this._high });
    }
    this.setStatus("gameover");
  }

  private setStatus(s: GameStatus): void {
    this._status = s;
    this.emit({ type: "status", status: s });
  }

  private emit(e: GameEvent): void {
    this.listeners.forEach((l) => l(e));
  }
}
