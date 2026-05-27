export interface HighScoreStore {
  get(): number;
  set(value: number): void;
}

const KEY = "snake.highScore";

export class LocalStorageHighScore implements HighScoreStore {
  get(): number {
    if (typeof window === "undefined") return 0;
    const raw = window.localStorage.getItem(KEY);
    const n = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  set(value: number): void {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(KEY, String(value));
  }
}

export class MemoryHighScore implements HighScoreStore {
  private value = 0;
  get(): number {
    return this.value;
  }
  set(v: number): void {
    this.value = v;
  }
}
