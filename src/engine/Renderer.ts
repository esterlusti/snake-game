import type { Board } from "./Board";
import type { Food } from "./Food";
import type { Snake } from "./Snake";
import type { GameStatus } from "./types";

export interface NeonTheme {
  background: string;
  grid: string;
  snakeHead: string;
  snakeBody: string;
  snakeGlow: string;
  foodNormal: string;
  foodBonus: string;
  text: string;
}

export const NEON_THEME: NeonTheme = {
  background: "#05060a",
  grid: "rgba(60, 200, 255, 0.06)",
  snakeHead: "#9ef9ff",
  snakeBody: "#22d3ee",
  snakeGlow: "#0ea5e9",
  foodNormal: "#f472b6",
  foodBonus: "#facc15",
  text: "#e0f7ff",
};

export class Renderer {
  constructor(
    private ctx: CanvasRenderingContext2D,
    private cellSize: number,
    private theme: NeonTheme = NEON_THEME,
  ) {}

  draw(board: Board, snake: Snake, food: Food, status: GameStatus): void {
    const w = board.width * this.cellSize;
    const h = board.height * this.cellSize;
    const ctx = this.ctx;

    ctx.fillStyle = this.theme.background;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = this.theme.grid;
    ctx.lineWidth = 1;
    for (let x = 0; x <= board.width; x++) {
      ctx.beginPath();
      ctx.moveTo(x * this.cellSize + 0.5, 0);
      ctx.lineTo(x * this.cellSize + 0.5, h);
      ctx.stroke();
    }
    for (let y = 0; y <= board.height; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * this.cellSize + 0.5);
      ctx.lineTo(w, y * this.cellSize + 0.5);
      ctx.stroke();
    }

    const f = food.item;
    const isBonus = f.type === "bonus";
    ctx.shadowBlur = 18;
    ctx.shadowColor = isBonus ? this.theme.foodBonus : this.theme.foodNormal;
    ctx.fillStyle = isBonus ? this.theme.foodBonus : this.theme.foodNormal;
    this.fillCell(f.pos.x, f.pos.y, 0.7);

    ctx.shadowBlur = 14;
    ctx.shadowColor = this.theme.snakeGlow;
    snake.segments.forEach((seg, i) => {
      ctx.fillStyle = i === 0 ? this.theme.snakeHead : this.theme.snakeBody;
      this.fillCell(seg.x, seg.y, i === 0 ? 0.95 : 0.85);
    });

    ctx.shadowBlur = 0;

    if (status === "paused" || status === "gameover" || status === "idle") {
      ctx.fillStyle = "rgba(5, 6, 10, 0.65)";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = this.theme.text;
      ctx.font = "bold 28px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const label =
        status === "paused" ? "PAUSED" : status === "gameover" ? "GAME OVER" : "PRESS ANY KEY";
      ctx.fillText(label, w / 2, h / 2);
      if (status !== "idle") {
        ctx.font = "14px ui-monospace, monospace";
        ctx.fillText("press R or tap to restart", w / 2, h / 2 + 28);
      }
    }
  }

  private fillCell(x: number, y: number, scale: number): void {
    const size = this.cellSize * scale;
    const offset = (this.cellSize - size) / 2;
    const px = x * this.cellSize + offset;
    const py = y * this.cellSize + offset;
    const r = Math.max(2, size * 0.18);
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(px + r, py);
    ctx.arcTo(px + size, py, px + size, py + size, r);
    ctx.arcTo(px + size, py + size, px, py + size, r);
    ctx.arcTo(px, py + size, px, py, r);
    ctx.arcTo(px, py, px + size, py, r);
    ctx.closePath();
    ctx.fill();
  }
}
