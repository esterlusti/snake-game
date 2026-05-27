import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HUD } from "@/components/HUD";

describe("HUD", () => {
  const baseProps = {
    score: 0,
    highScore: 0,
    level: 1,
    walls: true,
    onToggleWalls: vi.fn(),
    onRestart: vi.fn(),
    onPause: vi.fn(),
    paused: false,
    gameOver: false,
  };

  it("renders score, high, level", () => {
    render(<HUD {...baseProps} score={42} highScore={99} level={3} />);
    expect(screen.getByText("SCORE")).toBeInTheDocument();
    expect(screen.getByText("42")).toBeInTheDocument();
    expect(screen.getByText("99")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("toggles walls", async () => {
    const onToggleWalls = vi.fn();
    render(<HUD {...baseProps} onToggleWalls={onToggleWalls} />);
    await userEvent.click(screen.getByRole("checkbox"));
    expect(onToggleWalls).toHaveBeenCalledTimes(1);
  });

  it("restart and pause fire callbacks", async () => {
    const onRestart = vi.fn();
    const onPause = vi.fn();
    render(<HUD {...baseProps} onRestart={onRestart} onPause={onPause} />);
    await userEvent.click(screen.getByRole("button", { name: /restart/i }));
    await userEvent.click(screen.getByRole("button", { name: /pause/i }));
    expect(onRestart).toHaveBeenCalledTimes(1);
    expect(onPause).toHaveBeenCalledTimes(1);
  });

  it("pause button shows Resume label when paused", () => {
    render(<HUD {...baseProps} paused={true} />);
    expect(screen.getByRole("button", { name: /resume/i })).toBeInTheDocument();
  });

  it("pause button disabled on game over", () => {
    render(<HUD {...baseProps} gameOver={true} />);
    expect(screen.getByRole("button", { name: /pause/i })).toBeDisabled();
  });
});
