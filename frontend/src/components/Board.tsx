import {
  type Announcements,
  closestCenter,
  type CollisionDetection,
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  DragOverlay,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  type UniqueIdentifier,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useState } from "react";
import { type Column, moveCard } from "@/lib/board";
import { useBoard } from "@/lib/store";
import { LiftedCard } from "./Card";
import { BoardColumn } from "./Column";

const COLORS = ["#9aa4ff", "#7fd6ff", "#ffcf7f", "#ff9fb0", "#5ee39b"];

export function Board() {
  const board = useBoard();
  const { cards } = board;
  // While dragging, columns are previewed here and only saved on drop.
  const [drag, setDrag] = useState<{ cardId: string; columns: Column[] } | null>(null);
  const columns = drag?.columns ?? board.columns;

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
  );

  const columnOf = (id: UniqueIdentifier) =>
    columns.find((c) => c.id === id || c.cardIds.includes(String(id)))!;

  // The pointer picks the column, then the nearest card in it.
  const detectCollision: CollisionDetection = (args) => {
    const hits = pointerWithin(args);
    const column = columns.find((c) => hits.some((hit) => hit.id === c.id));
    if (!column?.cardIds.length) return hits;
    return closestCenter({
      ...args,
      droppableContainers: args.droppableContainers.filter((c) =>
        column.cardIds.includes(String(c.id)),
      ),
    });
  };

  function onDragOver({ active, over }: DragOverEvent) {
    if (!over) return;
    const target = columnOf(over.id);
    if (target === columnOf(active.id)) return;
    const overIndex = target.cardIds.indexOf(String(over.id));
    const isBelow =
      active.rect.current.translated!.top > over.rect.top + over.rect.height / 2;
    const index = overIndex < 0 ? target.cardIds.length : overIndex + (isBelow ? 1 : 0);
    const cardId = String(active.id);
    setDrag({ cardId, columns: moveCard(columns, cardId, target.id, index) });
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    const cardId = String(active.id);
    const { id, cardIds } = columnOf(cardId);
    const overIndex = over ? cardIds.indexOf(String(over.id)) : -1;
    board.moveCard(cardId, id, overIndex < 0 ? cardIds.indexOf(cardId) : overIndex);
    setDrag(null);
  }

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const title = (id: UniqueIdentifier) => cards[id]?.title;
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${title(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over ? `${title(active.id)} is over ${columnOf(over.id).title}.` : undefined,
    onDragEnd: ({ active }) => `Dropped ${title(active.id)} in ${columnOf(active.id).title}.`,
    onDragCancel: ({ active }) => `Move cancelled. ${title(active.id)} was put back.`,
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={detectCollision}
      accessibility={{
        announcements,
        screenReaderInstructions: {
          draggable: "Press Shift and an arrow key to move this card.",
        },
      }}
      onDragStart={({ active }) =>
        setDrag({ cardId: String(active.id), columns: board.columns })
      }
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={() => setDrag(null)}
    >
      <main className="grid min-h-0 flex-1 grid-cols-[repeat(5,minmax(264px,1fr))] grid-rows-[minmax(0,1fr)] gap-3 overflow-x-auto p-3">
        {columns.map((column, i) => (
          <BoardColumn
            key={column.id}
            column={column}
            cards={column.cardIds.map((id) => cards[id])}
            color={COLORS[i]}
          />
        ))}
      </main>
      <DragOverlay dropAnimation={reducedMotion ? null : undefined}>
        {drag && <LiftedCard card={cards[drag.cardId]} />}
      </DragOverlay>
    </DndContext>
  );
}
