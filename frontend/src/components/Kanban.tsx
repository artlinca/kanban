"use client";

import { use } from "react";
import { browser } from "react-dom";
import { Board } from "./Board";
import { Header } from "./Header";

export function Kanban() {
  use(browser("The board is saved in localStorage."));

  return (
    <div className="flex h-dvh flex-col">
      <Header />
      <Board />
    </div>
  );
}
