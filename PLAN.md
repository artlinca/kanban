# 📋 Kanban MVP Plan

## Decisions

- Next.js 16 (App Router, TypeScript) in `frontend/`, board rendered on the client only
- Tailwind CSS 4 for styling
- Zustand for state; its `persist` middleware saves the board to localStorage. No backend or database
- `@dnd-kit/core` and `@dnd-kit/sortable` for drag and drop (`@dnd-kit/react` is still pre-1.0)
- Vitest and Testing Library for unit tests, Playwright for integration tests
- Default columns: Backlog, To Do, In Progress, Review, Done
- Design: Northwind from Uberdesigner, with its frosted glass moved from the sidebar to the header
- Cards can be added, edited, moved and deleted
- Each card has a priority: 🌱 Low, ⚡ Medium (default) or 🔥 High

## Phase 1: Design

- [x] Uberdesigner direction chosen by the user
- [x] Template prompt retrieved; fonts, colours, spacing, surfaces and motion extracted as design tokens
- [x] Demo-only parts of the template (autoplay, fake cursor, extra features) excluded

## Phase 2: Scaffolding

- [x] Next.js app created in `frontend/` with latest stable libraries
- [x] `.gitignore` covers dependencies, build output, test reports and env files
- [x] `npm run lint`, `npm run build`, `npm test` and `npm run test:e2e` all run

## Phase 3: Board state

Data shape: `title`, `columns: { id, title, cardIds }[]` and `cards: Record<id, { id, title, details, priority }>`

- [x] Actions: rename column, add card, delete card, move card
- [x] Dummy data fills all five columns on first open
- [x] Changes survive a reload
- [x] Unit tests cover every action, including reordering within a column, moving across columns, moving into an empty column, and restoring saved data

## Phase 4: Interface

- [x] Five fixed columns with card counts; no way to add or remove a column
- [x] Column title renames inline: Enter or blur saves, Escape cancels, a blank title is rejected
- [x] Add card form in each column: title required, details optional
- [x] Delete button on each card
- [x] Drag within and between columns by mouse and touch, with a drag overlay and clear drop position; Shift and arrow keys move the focused card
- [x] Empty columns accept drops and look intentional
- [x] Five columns fit at 1440px; the board scrolls horizontally on smaller screens
- [x] Visible focus states, readable contrast, reduced motion respected
- [x] Component tests cover rename, add and delete

## Phase 5: Integration testing

Playwright, run against the production build:

- [x] First open shows five columns with dummy data
- [x] Rename, add and delete each work and persist after reload
- [x] Drag to another column, reorder within a column, and drop into an empty column; each persists
- [x] Keyboard moves work
- [x] No console errors
- [x] Screenshots reviewed at desktop and mobile sizes; defects fixed

## Phase 6: Handover

- [x] Lint, build, unit and integration tests all pass
- [x] README has short run and test instructions
- [x] Server running, with the URL given to the user

## Phase 7: Priority and editing ✏️

- [x] Priority picker when adding or editing a card; priority shown on every card
- [x] Title, details and priority of any card can be edited in place; Escape cancels
- [x] Boards saved before this change keep their cards, which become Medium
- [x] Unit and integration tests cover all of the above
- [x] Emojis used in the app and docs

## Phase 8: Editable board title 🏷️

- [x] Board title renames inline: Enter or blur saves, Escape cancels, a blank title is rejected
- [x] The title survives a reload; boards saved earlier keep their cards and start with the sample title
- [x] Unit and integration tests cover it, including a long title on a phone

## Phase 9: Deployment 📦

- [x] `frontend/` runs on Node.js with `npm run build` and `npm start`
- [x] `deploy/Containerfile` builds an nginx image that runs as a non-root user
- [x] `deploy/k8s.yaml` has a Deployment and a Service; tested with `podman kube play`
- [x] All browser tests pass against the Node.js server, the container and the Kubernetes file
- [ ] Tested on a real Kubernetes cluster
- [x] README covers all three
