import type { Direction } from "./types";

export type GameIntent =
  | { kind: "turn"; direction: Direction }
  | { kind: "pause" }
  | { kind: "restart" };

export type IntentListener = (intent: GameIntent) => void;

const KEYMAP: Record<string, GameIntent> = {
  ArrowUp: { kind: "turn", direction: "UP" },
  ArrowDown: { kind: "turn", direction: "DOWN" },
  ArrowLeft: { kind: "turn", direction: "LEFT" },
  ArrowRight: { kind: "turn", direction: "RIGHT" },
  w: { kind: "turn", direction: "UP" },
  s: { kind: "turn", direction: "DOWN" },
  a: { kind: "turn", direction: "LEFT" },
  d: { kind: "turn", direction: "RIGHT" },
  W: { kind: "turn", direction: "UP" },
  S: { kind: "turn", direction: "DOWN" },
  A: { kind: "turn", direction: "LEFT" },
  D: { kind: "turn", direction: "RIGHT" },
  " ": { kind: "pause" },
  p: { kind: "pause" },
  P: { kind: "pause" },
  r: { kind: "restart" },
  R: { kind: "restart" },
  Enter: { kind: "restart" },
};

const SWIPE_THRESHOLD_PX = 24;

export class InputManager {
  private listeners = new Set<IntentListener>();
  private touchStart: { x: number; y: number } | null = null;
  private attached = false;
  private target: HTMLElement | null = null;

  attach(target: HTMLElement | Window = window): void {
    if (this.attached) return;
    this.attached = true;
    this.target = target instanceof Window ? null : target;
    window.addEventListener("keydown", this.onKeyDown);
    const touchTarget: EventTarget = target;
    touchTarget.addEventListener("touchstart", this.onTouchStart as EventListener, { passive: true });
    touchTarget.addEventListener("touchend", this.onTouchEnd as EventListener, { passive: true });
  }

  detach(): void {
    if (!this.attached) return;
    this.attached = false;
    window.removeEventListener("keydown", this.onKeyDown);
    const touchTarget: EventTarget = this.target ?? window;
    touchTarget.removeEventListener("touchstart", this.onTouchStart as EventListener);
    touchTarget.removeEventListener("touchend", this.onTouchEnd as EventListener);
    this.target = null;
  }

  subscribe(fn: IntentListener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  /** For testing: inject an intent directly. */
  emit(intent: GameIntent): void {
    this.listeners.forEach((l) => l(intent));
  }

  private onKeyDown = (e: KeyboardEvent) => {
    const intent = KEYMAP[e.key];
    if (!intent) return;
    e.preventDefault();
    this.emit(intent);
  };

  private onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    this.touchStart = { x: t.clientX, y: t.clientY };
  };

  private onTouchEnd = (e: TouchEvent) => {
    if (!this.touchStart) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - this.touchStart.x;
    const dy = t.clientY - this.touchStart.y;
    this.touchStart = null;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    if (Math.max(absX, absY) < SWIPE_THRESHOLD_PX) return;
    if (absX > absY) {
      this.emit({ kind: "turn", direction: dx > 0 ? "RIGHT" : "LEFT" });
    } else {
      this.emit({ kind: "turn", direction: dy > 0 ? "DOWN" : "UP" });
    }
  };
}
