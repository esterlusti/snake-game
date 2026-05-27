import { SnakeGame } from "@/components/SnakeGame";

export default function Home() {
  return (
    <main className="flex h-screen flex-col items-center justify-center gap-3 overflow-hidden px-4 py-3">
      <h1
        className="font-mono text-2xl font-bold tracking-[0.3em] text-cyan-200 sm:text-3xl"
        style={{ textShadow: "0 0 14px rgba(34,211,238,0.55)" }}
      >
        SNAKE
      </h1>
      <SnakeGame />
      <p className="text-center text-[10px] uppercase tracking-[0.3em] text-cyan-300/50">
        Arrows · WASD · Swipe · Space pause · R restart
      </p>
    </main>
  );
}
