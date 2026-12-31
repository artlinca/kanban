import { expect, type Locator, type Page, test } from "@playwright/test";

const column = (page: Page, name: string) => page.getByRole("region", { name, exact: true });
const card = (page: Page, name: string) => page.getByRole("listitem", { name, exact: true });

async function expectCards(page: Page, name: string, titles: string[]) {
  await expect(column(page, name).getByRole("heading")).toHaveText(titles);
}

async function drag(page: Page, from: Locator, to: Locator, y = 0.5) {
  const a = (await from.boundingBox())!;
  const b = (await to.boundingBox())!;
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height * y, { steps: 20 });
  await page.mouse.up();
  // The lifted copy is gone once the drop animation ends.
  await expect(page.getByRole("heading", { name: (await from.getAttribute("aria-label"))! })).toHaveCount(1);
}

let errors: string[];

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
});

test.afterEach(() => expect(errors).toEqual([]));

test("opens with five filled columns that fit the screen", async ({ page }) => {
  await expect(page.getByRole("region")).toHaveCount(5);
  await expect(page.getByRole("listitem")).toHaveCount(11);
  const main = page.getByRole("main");
  expect(await main.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
});

test("the board title can be changed and survives a reload", async ({ page }) => {
  const title = page.getByLabel("Board title");
  await expect(title).toHaveValue("Website relaunch 🚀");
  await title.fill("Summer plans 🌞");
  await title.press("Enter");
  await page.reload();
  await expect(title).toHaveValue("Summer plans 🌞");
});

test("rename, add and delete survive a reload", async ({ page }) => {
  await column(page, "Backlog").getByLabel("Column name").fill("Ideas");
  await page.keyboard.press("Enter");

  await page.getByRole("button", { name: "Add card to To Do" }).click();
  await page.getByLabel("Title", { exact: true }).fill("Plan the launch party");
  await page.getByLabel("Details").fill("Cake first");
  await page.getByRole("button", { name: "Add card", exact: true }).click();
  await expect(card(page, "Plan the launch party")).toContainText("Cake first");

  await page.getByRole("button", { name: "Delete Accessibility pass" }).click();
  await expect(card(page, "Accessibility pass")).toHaveCount(0);

  await page.reload();
  await expectCards(page, "Ideas", ["Customer stories page", "Compare newsletter tools", "Dark theme for the docs"]);
  await expectCards(page, "To Do", ["Plan the launch party", "Write pricing FAQ", "Redirect old blog links"]);
  await expectCards(page, "Review", ["Checkout on small screens"]);
});

test("editing a card and its priority survives a reload", async ({ page }) => {
  await expect(card(page, "Write pricing FAQ")).toContainText("High");
  await page.getByRole("button", { name: "Edit Write pricing FAQ" }).click();
  await page.getByLabel("Title", { exact: true }).fill("Write billing FAQ");
  await page.getByLabel("Details").fill("Start with refunds");
  await page.locator("label", { hasText: "Low" }).click();
  await page.getByRole("button", { name: "Save" }).click();

  for (const reload of [false, true]) {
    if (reload) await page.reload();
    await expect(card(page, "Write billing FAQ")).toContainText("Start with refunds");
    await expect(card(page, "Write billing FAQ")).toContainText("Low");
    await expectCards(page, "To Do", ["Write billing FAQ", "Redirect old blog links"]);
  }
});

test("keeps a board saved before priorities existed", async ({ page }) => {
  await page.evaluate(() => {
    const state = {
      columns: [1, 2, 3, 4, 5].map((n) => ({ id: `column-${n}`, title: `Mine ${n}`, cardIds: n === 1 ? ["old"] : [] })),
      cards: { old: { id: "old", title: "Old card", details: "Kept" } },
    };
    localStorage.setItem("kanban-board", JSON.stringify({ state, version: 0 }));
  });
  await page.reload();
  await expectCards(page, "Mine 1", ["Old card"]);
  await expect(page.getByLabel("Board title")).toHaveValue("Website relaunch 🚀");
  await expect(card(page, "Old card")).toContainText("Medium");
});

test("drags a card to another column", async ({ page }) => {
  await drag(page, card(page, "Write pricing FAQ"), column(page, "Done"), 0.9);
  const done = ["Choose a typeface", "Agree on launch date", "Write pricing FAQ"];
  await expectCards(page, "Done", done);
  await expectCards(page, "To Do", ["Redirect old blog links"]);
  await page.reload();
  await expectCards(page, "Done", done);
});

test("drags a card to the top of another column", async ({ page }) => {
  await drag(page, card(page, "Agree on launch date"), card(page, "Customer stories page"), 0.1);
  await expectCards(page, "Backlog", ["Agree on launch date", "Customer stories page", "Compare newsletter tools", "Dark theme for the docs"]);
});

test("reorders within a column", async ({ page }) => {
  await drag(page, card(page, "Customer stories page"), card(page, "Dark theme for the docs"));
  const order = ["Compare newsletter tools", "Dark theme for the docs", "Customer stories page"];
  await expectCards(page, "Backlog", order);
  await page.reload();
  await expectCards(page, "Backlog", order);
});

test("drops a card into an empty column", async ({ page }) => {
  await page.getByRole("button", { name: "Delete Choose a typeface" }).click();
  await page.getByRole("button", { name: "Delete Agree on launch date" }).click();
  await expect(column(page, "Done")).toContainText("Drop a card here");
  await drag(page, card(page, "Accessibility pass"), column(page, "Done"));
  await expectCards(page, "Done", ["Accessibility pass"]);
  await page.reload();
  await expectCards(page, "Done", ["Accessibility pass"]);
});

test("moves the focused card with Shift and the arrow keys", async ({ page }) => {
  const item = card(page, "Write pricing FAQ");
  await item.focus();
  await page.keyboard.press("Shift+ArrowDown");
  await expectCards(page, "To Do", ["Redirect old blog links", "Write pricing FAQ"]);
  await page.keyboard.press("Shift+ArrowRight");
  await expectCards(page, "In Progress", ["Build the new homepage", "Write pricing FAQ", "Set up analytics events"]);
  await expect(item).toBeFocused();
  await page.keyboard.press("Shift+ArrowUp");
  await page.keyboard.press("Shift+ArrowUp");
  const order = ["Write pricing FAQ", "Build the new homepage", "Set up analytics events"];
  await expectCards(page, "In Progress", order);
  await page.reload();
  await expectCards(page, "In Progress", order);
});

test("keyboard moves stop at the edges of the board", async ({ page }) => {
  await card(page, "Agree on launch date").focus();
  await page.keyboard.press("Shift+ArrowRight");
  await page.keyboard.press("Shift+ArrowDown");
  await expectCards(page, "Done", ["Choose a typeface", "Agree on launch date"]);
});

test("Escape cancels a drag", async ({ page }) => {
  const from = (await card(page, "Write pricing FAQ").boundingBox())!;
  const to = (await column(page, "Done").boundingBox())!;
  await page.mouse.move(from.x + 50, from.y + 30);
  await page.mouse.down();
  await page.mouse.move(to.x + 50, to.y + 300, { steps: 10 });
  await expect(column(page, "Done").getByLabel("Card count")).toHaveText("3");
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expectCards(page, "To Do", ["Write pricing FAQ", "Redirect old blog links"]);
  await expectCards(page, "Done", ["Choose a typeface", "Agree on launch date"]);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("only the board scrolls sideways", async ({ page }) => {
    await expect(column(page, "Backlog")).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    expect(await page.getByRole("main").evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  });

  test("a long board title stays inside the header", async ({ page }) => {
    await page.getByLabel("Board title").fill("A very long board title that cannot fit on a phone");
    await page.keyboard.press("Enter");
    await expect(page.getByText("11 cards")).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test("a long press drags a card", async ({ page }) => {
    const from = (await card(page, "Customer stories page").boundingBox())!;
    const to = (await card(page, "Dark theme for the docs").boundingBox())!;
    const x = from.x + 80;
    const start = from.y + 40;
    const end = to.y + to.height / 2 + 10;
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", y?: number) =>
      cdp.send("Input.dispatchTouchEvent", { type, touchPoints: y === undefined ? [] : [{ x, y }] });
    await touch("touchStart", start);
    await expect(page.getByRole("status").filter({ hasText: "over Backlog" })).toHaveCount(1);
    for (let i = 1; i <= 10; i++) await touch("touchMove", start + ((end - start) * i) / 10);
    await touch("touchEnd");
    await expectCards(page, "Backlog", ["Compare newsletter tools", "Dark theme for the docs", "Customer stories page"]);
  });
});
