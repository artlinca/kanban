export const PRIORITIES = {
  low: { label: "Low", emoji: "🌱", color: "#5ee39b" },
  medium: { label: "Medium", emoji: "⚡", color: "#ffcf7f" },
  high: { label: "High", emoji: "🔥", color: "#ff9fb0" },
};

export type Priority = keyof typeof PRIORITIES;
export type Card = { id: string; title: string; details: string; priority: Priority };
export type CardFields = Omit<Card, "id">;
export type Column = { id: string; title: string; cardIds: string[] };
export type BoardData = { title: string; columns: Column[]; cards: Record<string, Card> };

export function moveCard(
  columns: Column[],
  cardId: string,
  toColumnId: string,
  index: number,
): Column[] {
  return columns.map((column) => {
    const cardIds = column.cardIds.filter((id) => id !== cardId);
    if (column.id === toColumnId) cardIds.splice(index, 0, cardId);
    return { ...column, cardIds };
  });
}

const cards: Card[] = [
  { id: "card-1", title: "Customer stories page", priority: "medium", details: "Three launch customers have agreed to be featured. Needs photos and quotes." },
  { id: "card-2", title: "Compare newsletter tools", priority: "low", details: "Shortlist two options that support double opt-in." },
  { id: "card-3", title: "Dark theme for the docs", priority: "low", details: "" },
  { id: "card-4", title: "Write pricing FAQ", priority: "high", details: "Cover refunds, seat changes and annual billing." },
  { id: "card-5", title: "Redirect old blog links", priority: "medium", details: "Export the current URLs and map each one to its new address." },
  { id: "card-6", title: "Build the new homepage", priority: "high", details: "Hero, product tour and footer are in. Testimonials are next." },
  { id: "card-7", title: "Set up analytics events", priority: "medium", details: "Track sign-up starts, sign-up completions and demo requests." },
  { id: "card-8", title: "Checkout on small screens", priority: "high", details: "The order summary covers the pay button on narrow phones." },
  { id: "card-9", title: "Accessibility pass", priority: "medium", details: "Keyboard order, contrast and form labels on every page." },
  { id: "card-10", title: "Choose a typeface", priority: "low", details: "Geist, in three weights." },
  { id: "card-11", title: "Agree on launch date", priority: "medium", details: "Tuesday morning, so the whole team is around." },
];

export const initialBoard: BoardData = {
  title: "Website relaunch 🚀",
  columns: [
    { id: "column-1", title: "Backlog", cardIds: ["card-1", "card-2", "card-3"] },
    { id: "column-2", title: "To Do", cardIds: ["card-4", "card-5"] },
    { id: "column-3", title: "In Progress", cardIds: ["card-6", "card-7"] },
    { id: "column-4", title: "Review", cardIds: ["card-8", "card-9"] },
    { id: "column-5", title: "Done", cardIds: ["card-10", "card-11"] },
  ],
  cards: Object.fromEntries(cards.map((card) => [card.id, card])),
};
