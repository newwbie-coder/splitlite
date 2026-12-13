# SplitLite — Usage tutorial

## Run locally (Windows / Mac / Linux)

You need **two terminals** in the project folder.

### Terminal 1 — API

```bash
cd server
npm install
npm run dev
```

API: `http://localhost:5000`  
Without `MONGODB_URI`, Mongo runs **in memory** (data clears when you stop the server).

### Terminal 2 — UI

```bash
cd client
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## Demo flow (~2 minutes)

1. **Create a group** (left card)
   - Name: `Goa trip`
   - Members: `Asha, Ravi, Meera` (comma-separated, at least 2)
   - Click **Create**

2. **Select the group** in the list (blue highlight)

3. **Add expenses** (right card)
   - Example 1: `Dinner`, `1500`, paid by **Asha**
   - Example 2: `Cab`, `600`, paid by **Ravi**

4. **Read results**
   - **Expenses** — history (newest on top)
   - **Balances** — who is owed / who owes (equal split across all members)
   - **Settle up** — simple payments (A → B)

### Quick math check

- Dinner ₹1500 ÷ 3 → each owes ₹500; Asha paid → Asha **+1000** net before cab
- Cab ₹600 ÷ 3 → each owes ₹200; Ravi paid → adjust Ravi/Asha/Meera accordingly
- App rounds to 2 decimal places

---

## Video

Record a local walkthrough while running both servers, or use the assessment demo recording if provided with your submission.

Suggested script for your own recording:

1. Show both terminals running
2. Create group + two expenses
3. Scroll to **Balances** and **Settle up**
4. Mention stack: React + Express + MongoDB