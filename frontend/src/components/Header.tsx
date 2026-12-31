import type { PointerEvent } from "react";
import { useBoard } from "@/lib/store";
import { Caustics } from "./Caustics";
import { EditableTitle } from "./EditableTitle";

function followPointer(event: PointerEvent<HTMLElement>) {
  const { left, top } = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--x", `${event.clientX - left}px`);
  event.currentTarget.style.setProperty("--y", `${event.clientY - top}px`);
}

export function Header() {
  const title = useBoard((state) => state.title);
  const renameBoard = useBoard((state) => state.renameBoard);
  const count = useBoard((state) => Object.keys(state.cards).length);

  return (
    <header
      onPointerMove={followPointer}
      className="relative mx-3 mt-3 flex h-20 shrink-0 items-center gap-2.5 overflow-hidden rounded-3xl px-5"
    >
      <Caustics />
      <div className="absolute inset-0 bg-linear-to-b from-white/16 to-white/8" />
      <div className="rim pointer-events-none absolute inset-0 rounded-[inherit]" />
      <svg viewBox="0 0 36 36" className="relative size-9 shrink-0" aria-hidden="true">
        <rect width="36" height="36" rx="11" fill="#fff" />
        <path d="M11 10v16M18 10v9M25 10v13" fill="none" stroke="#14132a" strokeWidth="3.4" strokeLinecap="round" />
      </svg>
      <h1 className="relative flex min-w-0 flex-1">
        <EditableTitle
          label="Board title"
          title={title}
          onRename={renameBoard}
          className="field-sizing-content h-10 max-w-full text-xl tracking-tight hover:bg-white/10 focus:bg-white/14"
        />
      </h1>
      <p className="relative ml-2 shrink-0 text-sm text-white/80 tabular-nums">
        {count} {count === 1 ? "card" : "cards"}
      </p>
    </header>
  );
}
