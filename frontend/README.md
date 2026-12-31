# 📋 Kanban

A single-board Kanban app. The board is saved in the browser's localStorage.

To run it, see the [main README](../README.md).

Drag cards with a mouse, or press and hold on a touch screen. With the keyboard,
focus a card and press Shift with an arrow key. Click the board title or a column name to rename it,
or the pencil on a card to edit its title, details and priority (🌱 Low, ⚡ Medium, 🔥 High).

## ✅ Checks

```
npm run lint
npm test
npx playwright install chromium   # first time only
npm run test:e2e                  # builds the app, then tests it in a browser
```
