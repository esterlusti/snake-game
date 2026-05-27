import type { Board } from "./Board";
import type { Snake } from "./Snake";
import type { FoodItem, FoodType, Position } from "./types";

export type Rng = () => number;

const BONUS_CHANCE = 0.15;
const POINTS: Record<FoodType, number> = { normal: 10, bonus: 50 };

export class Food {
  private _item: FoodItem;

  constructor(board: Board, snake: Snake, private rng: Rng = Math.random) {
    this._item = this.spawn(board, snake);
  }

  get item(): FoodItem {
    return this._item;
  }

  respawn(board: Board, snake: Snake): FoodItem {
    this._item = this.spawn(board, snake);
    return this._item;
  }

  private spawn(board: Board, snake: Snake): FoodItem {
    const free: Position[] = [];
    for (let y = 0; y < board.height; y++) {
      for (let x = 0; x < board.width; x++) {
        if (!snake.containsCell({ x, y })) free.push({ x, y });
      }
    }
    if (free.length === 0) {
      return { pos: { x: 0, y: 0 }, type: "normal", points: POINTS.normal };
    }
    const pos = free[Math.floor(this.rng() * free.length)];
    const type: FoodType = this.rng() < BONUS_CHANCE ? "bonus" : "normal";
    return { pos, type, points: POINTS[type] };
  }
}
