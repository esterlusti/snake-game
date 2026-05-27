import type { Position } from "./types";

export interface BoardOptions {
  width: number;
  height: number;
  walls: boolean;
}

export class Board {
  readonly width: number;
  readonly height: number;
  walls: boolean;

  constructor(opts: BoardOptions) {
    this.width = opts.width;
    this.height = opts.height;
    this.walls = opts.walls;
  }

  isInside(p: Position): boolean {
    return p.x >= 0 && p.x < this.width && p.y >= 0 && p.y < this.height;
  }

  wrap(p: Position): Position {
    return {
      x: ((p.x % this.width) + this.width) % this.width,
      y: ((p.y % this.height) + this.height) % this.height,
    };
  }

  cellCount(): number {
    return this.width * this.height;
  }
}
