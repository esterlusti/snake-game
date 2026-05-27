"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Game } from "@/engine/Game";
import { Renderer } from "@/engine/Renderer";
import { InputManager } from "@/engine/InputManager";
import { WebAudioManager } from "@/engine/AudioManager";
import { LocalStorageHighScore } from "@/engine/HighScoreStore";
import { HUD } from "./HUD";

const BOARD_W = 24;
const BOARD_H = 18;
const CELL = 26;

export function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Game | null>(null);

  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [status, setStatus] = useState<"idle" | "running" | "paused" | "gameover">("idle");
  const [walls, setWalls] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const renderer = new Renderer(ctx, CELL);
    const input = new InputManager();
    input.attach(wrapper);

    const game = new Game({
      board: { width: BOARD_W, height: BOARD_H, walls: true },
      renderer,
      input,
      audio: new WebAudioManager(),
      highScore: new LocalStorageHighScore(),
    });

    const off = game.on((e) => {
      if (e.type === "score") setScore(e.score);
      else if (e.type === "highScore") setHighScore(e.score);
      else if (e.type === "level") setLevel(e.level);
      else if (e.type === "status") setStatus(e.status);
    });

    setHighScore(game.snapshot.highScore);
    gameRef.current = game;
    game.start();

    return () => {
      off();
      game.stop();
      input.detach();
      gameRef.current = null;
    };
  }, []);

  const restart = useCallback(() => gameRef.current?.restart(), []);
  const pause = useCallback(() => gameRef.current?.togglePause(), []);
  const toggleWalls = useCallback(() => {
    setWalls((w) => {
      const next = !w;
      gameRef.current?.setWalls(next);
      return next;
    });
  }, []);

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-3">
      <HUD
        score={score}
        highScore={highScore}
        level={level}
        walls={walls}
        onToggleWalls={toggleWalls}
        onRestart={restart}
        onPause={pause}
        paused={status === "paused"}
        gameOver={status === "gameover"}
      />
      <div
        ref={wrapperRef}
        tabIndex={0}
        className="relative overflow-hidden rounded-2xl border border-cyan-400/30 outline-none"
        style={{
          boxShadow:
            "0 0 40px rgba(34,211,238,0.25), inset 0 0 20px rgba(34,211,238,0.08)",
        }}
        onClick={() => wrapperRef.current?.focus()}
      >
        <canvas
          ref={canvasRef}
          width={BOARD_W * CELL}
          height={BOARD_H * CELL}
          className="block"
          style={{
            height: "min(65vh, calc(90vw * 18 / 24))",
            width: "auto",
            aspectRatio: `${BOARD_W} / ${BOARD_H}`,
          }}
        />
      </div>
    </div>
  );
}
