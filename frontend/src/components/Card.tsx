import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { type KeyboardEvent, type ReactNode, useState } from "react";
import { flushSync } from "react-dom";
import { type Card, PRIORITIES } from "@/lib/board";
import { useBoard } from "@/lib/store";
import { CardForm } from "./CardForm";

const shape = "relative rounded-[18px] p-3.5 pb-2";

const STEPS: Record<string, [columns: number, rows: number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** Shift and an arrow key move the focused card one step. */
function moveWithKeys(event: KeyboardEvent, cardId: string) {
  const step = STEPS[event.key];
  if (!step || !event.shiftKey || event.target !== event.currentTarget) return;
  event.preventDefault();

  const { columns, moveCard } = useBoard.getState();
  const from = columns.findIndex((c) => c.cardIds.includes(cardId));
  const to = columns[from + step[0]];
  if (!to) return;
  const row = columns[from].cardIds.indexOf(cardId) + step[1];
  const index = Math.max(0, Math.min(row, to.cardIds.length));

  flushSync(() => moveCard(cardId, to.id, index));
  document.getElementById(cardId)!.focus();
}

function CardContent({ card, children }: { card: Card; children?: ReactNode }) {
  const { label, emoji, color } = PRIORITIES[card.priority];

  return (
    <>
      <h3 className="text-[15px]/5 font-medium wrap-anywhere">{card.title}</h3>
      {card.details && (
        <p className="mt-1.5 text-[13px]/[18px] wrap-anywhere whitespace-pre-wrap text-white/60">
          {card.details}
        </p>
      )}
      <div className="mt-2 -mr-1.5 flex h-8 items-center">
        <span
          className="mr-auto flex h-6 items-center gap-1 rounded-lg px-2 text-xs font-medium"
          style={{ color, background: `${color}1f` }}
        >
          <span aria-hidden="true">{emoji}</span>
          {label}
          <span className="sr-only"> priority</span>
        </span>
        {children}
      </div>
    </>
  );
}

type IconButtonProps = { label: string; path: string; onClick: () => void };

function IconButton({ label, path, onClick }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-8 cursor-pointer place-items-center rounded-[10px] text-white/50 transition-colors hover:bg-white/10 hover:text-white"
    >
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={path} />
      </svg>
    </button>
  );
}

export function SortableCard({ card }: { card: Card }) {
  const { updateCard, deleteCard } = useBoard.getState();
  const [editing, setEditing] = useState(false);
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    attributes: { role: "listitem", roleDescription: "draggable card" },
  });
  const style = { transform: CSS.Translate.toString(transform), transition };

  function closeForm() {
    flushSync(() => setEditing(false));
    document.getElementById(card.id)!.focus();
  }

  if (editing) {
    return (
      <li ref={setNodeRef} style={style}>
        <CardForm card={card} onSave={(fields) => updateCard(card.id, fields)} onClose={closeForm} />
      </li>
    );
  }

  return (
    <li
      ref={(node) => {
        setNodeRef(node);
        setActivatorNodeRef(node);
      }}
      style={style}
      {...attributes}
      {...listeners}
      id={card.id}
      onKeyDown={(event) => moveWithKeys(event, card.id)}
      aria-label={card.title}
      className={
        isDragging
          ? `${shape} bg-[#9aa4ff]/8 outline-[1.5px] -outline-offset-[1.5px] outline-[#9aa4ff]/70 outline-dashed *:invisible`
          : `${shape} cursor-grab touch-manipulation bg-card shadow-[inset_0_0_0_1px_rgb(255_255_255/0.07),inset_0_1px_0_rgb(255_255_255/0.05)] transition-colors select-none hover:bg-[#1b1b26]`
      }
    >
      <CardContent card={card}>
        <IconButton
          label={`Edit ${card.title}`}
          path="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1M14.5 6.5l3 3"
          onClick={() => setEditing(true)}
        />
        <IconButton
          label={`Delete ${card.title}`}
          path="M6 6l12 12M18 6 6 18"
          onClick={() => deleteCard(card.id)}
        />
      </CardContent>
    </li>
  );
}

export function LiftedCard({ card }: { card: Card }) {
  return (
    <div
      className={`${shape} rotate-2 cursor-grabbing bg-[#1f1f2c] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14),0_24px_48px_rgb(0_0_0/0.5)]`}
    >
      <CardContent card={card} />
    </div>
  );
}
