"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";

export const DEFAULT_CHAT_WIDTH = 384;
const MIN_CHAT_WIDTH = 288;
const MIN_APP_WIDTH = 320;
const KEY_STEP = 16;

type AiWorkspaceResizeHandleProps = {
  /** チャット欄の幅(px) */
  width: number;
  onResize: (width: number) => void;
  /** チャット欄がある側 */
  side: "left" | "right";
};

const maxChatWidth = (handle: HTMLElement) => handle.parentElement!.clientWidth - MIN_APP_WIDTH;

export function AiWorkspaceResizeHandle({ width, onResize, side }: AiWorkspaceResizeHandleProps) {
  const [drag, setDrag] = useState<{ x: number; width: number }>();
  // チャット欄が右にあるときは、境界を左へ動かすと広がる
  const direction = side === "left" ? 1 : -1;

  function resize(handle: HTMLElement, next: number) {
    onResize(Math.round(Math.max(MIN_CHAT_WIDTH, Math.min(next, maxChatWidth(handle)))));
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    // ウィンドウを狭めたあとは、見えている幅が width より小さいことがある
    setDrag({ x: event.clientX, width: Math.min(width, maxChatWidth(event.currentTarget)) });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const current = Math.min(width, maxChatWidth(event.currentTarget));
    const next = {
      ArrowLeft: current - KEY_STEP * direction,
      ArrowRight: current + KEY_STEP * direction,
      Home: MIN_CHAT_WIDTH,
      End: Infinity,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    resize(event.currentTarget, next);
  }

  return (
    <div
      role="separator"
      aria-label="チャット欄の幅"
      aria-orientation="vertical"
      aria-valuenow={width}
      aria-valuemin={MIN_CHAT_WIDTH}
      tabIndex={0}
      title="ドラッグで幅を変える。ダブルクリックで元に戻す"
      data-dragging={drag !== undefined}
      // 線は 1px のまま、つかめる範囲を広げる。左側は隣のスクロールバーを覆わないように狭くする
      className={`bg-border hover:bg-ring focus-visible:bg-ring data-[dragging=true]:bg-primary relative z-10 hidden w-px shrink-0 cursor-col-resize touch-none outline-none select-none after:absolute after:inset-y-0 after:-left-0.5 after:w-2.5 focus-visible:ring-2 focus-visible:ring-ring/50 lg:block ${side === "right" ? "lg:order-1" : ""}`}
      onPointerDown={handlePointerDown}
      onPointerMove={(event) => {
        if (drag) resize(event.currentTarget, drag.width + (event.clientX - drag.x) * direction);
      }}
      onLostPointerCapture={() => setDrag(undefined)}
      onDoubleClick={(event) => resize(event.currentTarget, DEFAULT_CHAT_WIDTH)}
      onKeyDown={handleKeyDown}
    />
  );
}
