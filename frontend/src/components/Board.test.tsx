import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vitest";
import { initialBoard } from "@/lib/board";
import { useBoard } from "@/lib/store";
import { Board } from "./Board";

const column = (name: string) => within(screen.getByRole("region", { name }));

beforeEach(() => {
  useBoard.setState(initialBoard);
  render(<Board />);
});

test("renames a column with Enter", async () => {
  const input = column("Backlog").getByLabelText("Column name");
  await userEvent.clear(input);
  await userEvent.type(input, "  Ideas {Enter}");
  expect(screen.getByRole("region", { name: "Ideas" })).toBeInTheDocument();
  expect(input).toHaveValue("Ideas");
});

test("Escape cancels a rename", async () => {
  const input = column("Backlog").getByLabelText("Column name");
  await userEvent.type(input, " changed{Escape}");
  expect(input).toHaveValue("Backlog");
  expect(useBoard.getState().columns[0].title).toBe("Backlog");
});

test("a blank name is rejected", async () => {
  const input = column("Backlog").getByLabelText("Column name");
  await userEvent.clear(input);
  await userEvent.tab();
  expect(input).toHaveValue("Backlog");
});

test("adds a card and closes the form", async () => {
  const todo = column("To Do");
  await userEvent.click(todo.getByRole("button", { name: "Add card to To Do" }));
  await userEvent.type(todo.getByLabelText("Title"), "Write tests");
  await userEvent.type(todo.getByLabelText("Details"), "All of them");
  await userEvent.click(todo.getByRole("radio", { name: "High" }));
  await userEvent.click(todo.getByRole("button", { name: "Add card" }));
  expect(await todo.findByRole("listitem", { name: "Write tests" })).toHaveTextContent(/All of them.*High/);
  expect(todo.getByLabelText("Card count")).toHaveTextContent("3");
  expect(todo.queryByLabelText("Title")).not.toBeInTheDocument();
});

test("does not add a card with a blank title", async () => {
  const todo = column("To Do");
  await userEvent.click(todo.getByRole("button", { name: "Add card to To Do" }));
  await userEvent.type(todo.getByLabelText("Title"), "   {Enter}");
  expect(todo.getByLabelText("Card count")).toHaveTextContent("2");
});

test("deletes cards, then shows the empty state", async () => {
  const done = column("Done");
  await userEvent.click(done.getByRole("button", { name: "Delete Choose a typeface" }));
  expect(done.queryByText("Choose a typeface")).not.toBeInTheDocument();
  await userEvent.click(done.getByRole("button", { name: "Delete Agree on launch date" }));
  expect(done.getByText("Drop a card here 👋")).toBeInTheDocument();
});

test("edits a card's title, details and priority", async () => {
  const done = column("Done");
  await userEvent.click(done.getByRole("button", { name: "Edit Choose a typeface" }));
  expect(done.getByRole("radio", { name: "Low" })).toBeChecked();
  const title = done.getByLabelText("Title");
  expect(title).toHaveValue("Choose a typeface");
  await userEvent.clear(title);
  await userEvent.type(title, "Choose two typefaces");
  await userEvent.clear(done.getByLabelText("Details"));
  await userEvent.click(done.getByRole("radio", { name: "High" }));
  await userEvent.click(done.getByRole("button", { name: "Save" }));

  const card = done.getByRole("listitem", { name: "Choose two typefaces" });
  expect(card).toHaveTextContent(/High/);
  expect(card).not.toHaveTextContent("Geist");
  expect(card).toHaveFocus();
});

test("Escape cancels an edit", async () => {
  const done = column("Done");
  await userEvent.click(done.getByRole("button", { name: "Edit Choose a typeface" }));
  await userEvent.type(done.getByLabelText("Title"), " changed{Escape}");
  expect(done.getByRole("listitem", { name: "Choose a typeface" })).toBeInTheDocument();
});
