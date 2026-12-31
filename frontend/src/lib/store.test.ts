import { beforeEach, expect, test } from "vitest";
import { initialBoard, moveCard } from "./board";
import { useBoard } from "./store";

const board = () => useBoard.getState();
const ids = (n: number) => board().columns[n].cardIds;

beforeEach(() => useBoard.setState(initialBoard));

test("starts with five filled columns", () => {
  expect(board().columns.map((c) => c.title)).toEqual(["Backlog", "To Do", "In Progress", "Review", "Done"]);
  expect(board().columns.every((c) => c.cardIds.length > 0)).toBe(true);
  expect(board().columns.flatMap((c) => c.cardIds).sort()).toEqual(Object.keys(board().cards).sort());
});

test("renames the board", () => {
  board().renameBoard("Summer plans");
  expect(board().title).toBe("Summer plans");
});

test("renames only the chosen column", () => {
  board().renameColumn("column-2", "Next");
  expect(board().columns.map((c) => c.title)).toEqual(["Backlog", "Next", "In Progress", "Review", "Done"]);
});

test("adds a card to the top of a column", () => {
  board().addCard("column-2", { title: "New", details: "Some details", priority: "high" });
  expect(ids(1)).toHaveLength(3);
  expect(board().cards[ids(1)[0]]).toMatchObject({ title: "New", details: "Some details", priority: "high" });
});

test("updates a card without moving it", () => {
  const fields = { title: "Changed", details: "", priority: "low" as const };
  board().updateCard("card-2", fields);
  expect(board().cards["card-2"]).toEqual({ id: "card-2", ...fields });
  expect(ids(0)).toEqual(["card-1", "card-2", "card-3"]);
});

test("deletes a card from its column and the card list", () => {
  board().deleteCard("card-2");
  expect(ids(0)).toEqual(["card-1", "card-3"]);
  expect(board().cards["card-2"]).toBeUndefined();
});

test.each([
  ["down", "card-1", 2, ["card-2", "card-3", "card-1"]],
  ["up", "card-3", 0, ["card-3", "card-1", "card-2"]],
  ["nowhere", "card-2", 1, ["card-1", "card-2", "card-3"]],
])("moves a card %s within a column", (_, id, index, expected) => {
  board().moveCard(id, "column-1", index);
  expect(ids(0)).toEqual(expected);
});

test("moves a card into the middle of another column", () => {
  board().moveCard("card-1", "column-2", 1);
  expect(ids(0)).toEqual(["card-2", "card-3"]);
  expect(ids(1)).toEqual(["card-4", "card-1", "card-5"]);
});

test("moves a card into an empty column", () => {
  const columns = [
    { id: "a", title: "A", cardIds: ["x"] },
    { id: "b", title: "B", cardIds: [] },
  ];
  expect(moveCard(columns, "x", "b", 0).map((c) => c.cardIds)).toEqual([[], ["x"]]);
});

test("restores the saved board", async () => {
  board().renameColumn("column-1", "Ideas");
  board().moveCard("card-1", "column-5", 0);
  const saved = localStorage.getItem("kanban-board")!;
  useBoard.setState(initialBoard);
  localStorage.setItem("kanban-board", saved);
  await useBoard.persist.rehydrate();
  expect(board().columns[0].title).toBe("Ideas");
  expect(ids(4)).toEqual(["card-1", "card-10", "card-11"]);
});

test("gives cards saved before priorities existed a medium priority", async () => {
  const state = {
    columns: [{ id: "column-1", title: "Mine", cardIds: ["old"] }],
    cards: { old: { id: "old", title: "Old card", details: "Kept" } },
  };
  localStorage.setItem("kanban-board", JSON.stringify({ state, version: 0 }));
  await useBoard.persist.rehydrate();
  expect(board().columns).toEqual(state.columns);
  expect(board().cards).toEqual({
    old: { id: "old", title: "Old card", details: "Kept", priority: "medium" },
  });
});
