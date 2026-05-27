export type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

export interface Position {
  x: number;
  y: number;
}

export type FoodType = "normal" | "bonus";

export interface FoodItem {
  pos: Position;
  type: FoodType;
  points: number;
}

export type GameStatus = "idle" | "running" | "paused" | "gameover";

export interface GameSnapshot {
  snake: ReadonlyArray<Position>;
  direction: Direction;
  food: FoodItem;
  score: number;
  highScore: number;
  level: number;
  status: GameStatus;
  board: { width: number; height: number; walls: boolean };
}
