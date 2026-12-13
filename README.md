# SplitLite — Personal Expense Splitter

A small **MERN** app to split shared expenses equally within a group and see who owes whom.

Built as a technical assessment project for the Software Developer Intern role at Frigga Cloud.

## Description

Create a group with friends, add expenses (who paid + amount), and instantly view:

- per-person balances
- simple settle-up suggestions (A → B)

Scope is intentionally limited: no auth, no partial custom splits UI, no notifications.

## Features

- Create groups with 2+ members
- Add expenses (equal split across group members)
- View expense history
- Compute balances and settle-up suggestions
- Works with MongoDB Atlas / local Mongo, or an in-memory Mongo fallback for quick demos

## Tech stack

| Layer | Tech |
| --- | --- |
| Frontend | React (Vite) |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose (`mongodb-memory-server` if no URI) |

## Setup

### Prerequisites

- Node.js 18+
- (Optional) MongoDB Atlas URI or local MongoDB

### Install

```bash
git clone <your-repo-url>
cd splitlite
npm run install:all
```

### Run

Terminal 1 — API:

```bash
cd server
cp .env.example .env   # optional: set MONGODB_URI
npm run dev
```

Terminal 2 — UI:

```bash
cd client
npm run dev
```

Open `http://localhost:5173`.

If `MONGODB_URI` is empty, the API starts an in-memory MongoDB automatically (data resets when the server stops).

## Demo walkthrough

1. Create a group: `Goa trip` with members `Asha, Ravi, Meera`
2. Add expense: Dinner `1500` paid by `Asha`
3. Add expense: Cab `600` paid by `Ravi`
4. Check **Balances** and **Settle up**

## Screenshots / demo

Group created and ready for expenses:

![Groups view](docs/screenshot-groups.png)

Expenses, balances, and settle-up suggestions:

![Balances view](docs/screenshot-balances.png)

Short usage walkthrough (create group → add expenses → balances): see `docs/USAGE.md`.

## Code0 usage (required)

During development I used Frigga’s **Code0** VS Code extension for the tasks below. For each one I also verified the result myself.

1. **Express route scaffolding for groups/expenses**  
   Used Code0 to draft `POST /api/groups` and `POST /api/groups/:id/expenses`.  
   **I checked:** request validation (min 2 members, amount > 0, `paidBy` must be a member) and status codes.

2. **Equal-split balance logic**  
   Asked Code0 for a net-balance approach and settle-up pairing.  
   **I checked:** manual example — Asha pays 1500 for 3 people → each owes 500; then Ravi pays 600 → final settlements match hand calculation.

3. **React create-group + add-expense forms**  
   Used Code0 to sketch controlled inputs and submit handlers.  
   **I checked:** UI error messages from API failures and that selecting a group reloads detail state correctly.

4. **Mongo model design (embedded expenses)**  
   Used Code0 to compare embedded expenses vs separate collection.  
   **I checked:** chose embedded expenses for this small scope and confirmed create/add-expense persistence via API responses.

5. **Vite proxy / CORS wiring**  
   Used Code0 while debugging frontend→backend calls.  
   **I checked:** `/api` proxy in `vite.config.js` and CORS on Express so local dev works without hard-coded URLs.

## Project structure

```text
server/          Express API + Mongoose models
client/          React (Vite) UI
README.md        This file
```

## API (minimal)

- `GET /api/groups`
- `POST /api/groups` `{ name, members[] }`
- `GET /api/groups/:id` → group + balances + settlements
- `POST /api/groups/:id/expenses` `{ description, amount, paidBy }`

## Note on AI-assisted code

I can explain every part of this app: data model, balance math, API routes, and React state flow. Anything suggested by tools (including Code0) was reviewed and tested before keeping it.
