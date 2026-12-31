import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useState } from "react";
import type { Card, Column } from "@/lib/board";
import { useBoard } from "@/lib/store";
import { SortableCard } from "./Card";
import { CardForm } from "./CardForm";
import { EditableTitle } from "./EditableTitle";

type Props = { column: Column; cards: Card[]; color: string };

export function BoardColumn({ column, cards, color }: Props) {
  const [adding, setAdding] = useState(false);
  const renameColumn = useBoard((state) => state.renameColumn);
  const addCard = useBoard((state) => state.addCard);
  const { setNodeRef } = useDroppable({ id: column.id });

  return (
    <section
      ref={setNodeRef}
      aria-label={column.title}
      className="flex min-h-0 flex-col rounded-[22px] bg-white/[0.025] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.05)]"
    >
      <div className="flex items-center gap-1 py-2 pr-2 pl-4">
        <span className="size-1.5 shrink-0 rounded-full" style={{ background: color }} />
        <EditableTitle
          label="Column name"
          title={column.title}
          onRename={(title) => renameColumn(column.id, title)}
          className="h-8 flex-1 text-base hover:bg-white/7 focus:bg-white/8 sm:text-sm"
        />
        <span aria-label="Card count" role="status" className="px-1 text-[13px] text-white/55 tabular-nums">
          {cards.length}
        </span>
        <button
          type="button"
          aria-label={`Add card to ${column.title}`}
          onClick={() => setAdding(true)}
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-[10px] text-white/70 transition-colors hover:bg-white/10 hover:text-white"
        >
          <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>
      {adding && (
        <div className="mx-2 mb-3">
          <CardForm onSave={(fields) => addCard(column.id, fields)} onClose={() => setAdding(false)} />
        </div>
      )}
      <SortableContext items={column.cardIds} strategy={verticalListSortingStrategy}>
        <ul className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-2 pt-0.5 pb-2 *:shrink-0">
          {cards.map((card) => (
            <SortableCard key={card.id} card={card} />
          ))}
          {cards.length === 0 && (
            <li className="grid h-24 place-items-center rounded-[18px] border border-dashed border-white/15 text-[13px] text-white/55">
              Drop a card here 👋
            </li>
          )}
        </ul>
      </SortableContext>
    </section>
  );
}
