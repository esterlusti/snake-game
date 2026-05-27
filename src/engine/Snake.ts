import type { Direction, Position } from "./types";

const DELTA: Record<Direction, Position> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

const OPPOSITE: Record<Direction, Direction> = {
  UP: "DOWN",
  DOWN: "UP",
  LEFT: "RIGHT",
  RIGHT: "LEFT",
};

export class Snake {
  private _segments: Position[];
  private _direction: Direction;
  private _pendingDirection: Direction;
  private _pendingGrow = 0;

  constructor(start: Position, length: number, direction: Direction = "RIGHT") {
    this._direction = direction;
    this._pendingDirection = direction;
    const d = DELTA[direction];
    this._segments = [];
    for (let i = 0; i < length; i++) {
      this._segments.push({ x: start.x - d.x * i, y: start.y - d.y * i });
    }
  }

  get segments(): ReadonlyArray<Position> {
    return this._segments;
  }

  get head(): Position {
    return this._segments[0];
  }

  get direction(): Direction {
    return this._direction;
  }

  get length(): number {
    return this._segments.length;
  }

  turn(next: Direction): void {
    if (next === OPPOSITE[this._direction] || next === this._direction) return;
    this._pendingDirection = next;
  }

  grow(amount = 1): void {
    this._pendingGrow += amount;
  }

  /** Compute the next head position (without mutating). */
  nextHead(): Position {
    const d = DELTA[this._pendingDirection];
    return { x: this.head.x + d.x, y: this.head.y + d.y };
  }

  /** Advance the snake one cell in the committed direction. */
  advance(newHead: Position): void {
    this._direction = this._pendingDirection;
    this._segments.unshift(newHead);
    if (this._pendingGrow > 0) {
      this._pendingGrow--;
    } else {
      this._segments.pop();
    }
  }

  containsCell(p: Position, ignoreHead = false): boolean {
    const start = ignoreHead ? 1 : 0;
    for (let i = start; i < this._segments.length; i++) {
      if (this._segments[i].x === p.x && this._segments[i].y === p.y) return true;
    }
    return false;
  }

  hitsSelf(): boolean {
    return this.containsCell(this.head, true);
  }
}
