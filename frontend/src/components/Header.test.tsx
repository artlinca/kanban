import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { initialBoard } from "@/lib/board";
import { useBoard } from "@/lib/store";
import { Header } from "./Header";

vi.mock("./Caustics", () => ({ Caustics: () => null }));

beforeEach(() => {
  useBoard.setState(initialBoard);
  render(<Header />);
});

test("renames the board", async () => {
  const input = screen.getByLabelText("Board title");
  await userEvent.clear(input);
  await userEvent.type(input, " Summer plans {Enter}");
  expect(input).toHaveValue("Summer plans");
  expect(useBoard.getState().title).toBe("Summer plans");
});

test("Escape cancels and a blank title is rejected", async () => {
  const input = screen.getByLabelText("Board title");
  await userEvent.type(input, " changed{Escape}");
  expect(input).toHaveValue(initialBoard.title);
  await userEvent.clear(input);
  await userEvent.tab();
  expect(input).toHaveValue(initialBoard.title);
  expect(useBoard.getState().title).toBe(initialBoard.title);
});
