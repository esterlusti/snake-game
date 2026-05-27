"use client";

interface HUDProps {
  score: number;
  highScore: number;
  level: number;
  walls: boolean;
  onToggleWalls: () => void;
  onRestart: () => void;
  onPause: () => void;
  paused: boolean;
  gameOver: boolean;
}

export function HUD({
  score,
  highScore,
  level,
  walls,
  onToggleWalls,
  onRestart,
  onPause,
  paused,
  gameOver,
}: HUDProps) {
  return (
    <div className="w-full text-cyan-100">
      <div className="grid grid-cols-3 gap-2">
        <Stat label="SCORE" value={score} />
        <Stat label="HIGH" value={highScore} highlight />
        <Stat label="LEVEL" value={level} />
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-cyan-300/80 select-none cursor-pointer">
          <input
            type="checkbox"
            checked={walls}
            onChange={onToggleWalls}
            className="accent-cyan-400"
          />
          Walls kill
        </label>
        <div className="flex gap-2">
          <Btn onClick={onPause} disabled={gameOver}>
            {paused ? "Resume" : "Pause"}
          </Btn>
          <Btn onClick={onRestart} primary>
            Restart
          </Btn>
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: number;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border px-3 py-1.5 text-center backdrop-blur-sm ${
        highlight
          ? "border-fuchsia-400/40 bg-fuchsia-500/5"
          : "border-cyan-400/30 bg-cyan-500/5"
      }`}
      style={{
        boxShadow: highlight
          ? "0 0 14px rgba(232,121,249,0.15)"
          : "0 0 14px rgba(34,211,238,0.12)",
      }}
    >
      <div
        className={`text-[9px] tracking-[0.25em] ${
          highlight ? "text-fuchsia-300" : "text-cyan-300"
        }`}
      >
        {label}
      </div>
      <div
        className={`font-mono text-xl font-semibold leading-tight tabular-nums ${
          highlight ? "text-fuchsia-200" : "text-cyan-100"
        }`}
      >
        {value}
      </div>
    </div>
  );
}

function Btn({
  children,
  onClick,
  primary = false,
  disabled = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  primary?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`rounded-md border px-4 py-1.5 text-xs uppercase tracking-widest transition ${
        primary
          ? "border-cyan-300/70 bg-cyan-400/15 text-cyan-50 hover:bg-cyan-400/25"
          : "border-cyan-300/30 bg-transparent text-cyan-200 hover:bg-cyan-400/10"
      } disabled:cursor-not-allowed disabled:opacity-40`}
    >
      {children}
    </button>
  );
}
