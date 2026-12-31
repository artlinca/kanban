import { create } from "zustand";
import { persist } from "zustand/middleware";
import { type BoardData, type CardFields, initialBoard, moveCard } from "./board";

type BoardStore = BoardData & {
  renameBoard: (title: string) => void;
  renameColumn: (columnId: string, title: string) => void;
  addCard: (columnId: string, fields: CardFields) => void;
  updateCard: (cardId: string, fields: CardFields) => void;
  deleteCard: (cardId: string) => void;
  moveCard: (cardId: string, toColumnId: string, index: number) => void;
};

export const useBoard = create<BoardStore>()(
  persist(
    (set) => ({
      ...initialBoard,
      renameBoard: (title) => set({ title }),
      renameColumn: (columnId, title) =>
        set(({ columns }) => ({
          columns: columns.map((c) => (c.id === columnId ? { ...c, title } : c)),
        })),
      addCard: (columnId, fields) =>
        set(({ columns, cards }) => {
          const id = crypto.randomUUID();
          return {
            cards: { ...cards, [id]: { id, ...fields } },
            columns: moveCard(columns, id, columnId, 0),
          };
        }),
      updateCard: (cardId, fields) =>
        set(({ cards }) => ({ cards: { ...cards, [cardId]: { id: cardId, ...fields } } })),
      deleteCard: (cardId) =>
        set(({ columns, cards }) => {
          const rest = { ...cards };
          delete rest[cardId];
          return {
            cards: rest,
            columns: columns.map((c) => ({
              ...c,
              cardIds: c.cardIds.filter((id) => id !== cardId),
            })),
          };
        }),
      moveCard: (cardId, toColumnId, index) =>
        set(({ columns }) => ({ columns: moveCard(columns, cardId, toColumnId, index) })),
    }),
    {
      name: "kanban-board",
      version: 1,
      // Boards saved before priorities existed
      migrate: (saved) => {
        const board = saved as BoardStore;
        const cards = Object.values(board.cards).map((card) => ({ ...card, priority: "medium" as const }));
        return { ...board, cards: Object.fromEntries(cards.map((card) => [card.id, card])) };
      },
    },
  ),
);
