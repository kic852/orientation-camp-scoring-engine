# WS-Activity — 和聲揸fit人 scorekeeping

A mobile-oriented web application for **和聲揸fit人**, used for live scorekeeping during the event. Scores are stored in **PostgreSQL**.

## Tech stack

| Layer    | Stack                          |
| -------- | ------------------------------ |
| Frontend | React 19, Vite 6, TypeScript   |
| Backend  | Node.js, Express, TypeScript   |
| Database | PostgreSQL                     |

Project layout:

- `web/` — Vite + React client
- `backend/` — REST API and database access

## What the app does

1. Users enter their name and pick a **Grp Of EC** umbrella: 紅組, 藍組, 黑組, 紫組.
2. Users choose a **role** (shown in the top-right):
   - **跟組 EC**
   - **Hold Game EC**
   - **商店老闆**

### 跟組 EC

- Choose which group they follow.
- **Check 分** — view that group’s **Game Marks**.
- **搶分 Game** — record the winning group; choose the losing group and whether they **resigned**:
  - Not resigned: winner **+100** Game Marks, loser **−100**.
  - Resigned: winner **+50**, loser **−50**.

### Hold Game EC

- Toggle between **佔領** and **攞分 Game**.

**佔領**

- Pick a **Flag Venue**, then which **Grp** holds it.
- Actions: **佔領 10 分鐘** (add Flag Marks per venue rules), **完Game** (double venue marks to Flag Marks), **新一組佔領** (change occupant).

**攞分 Game**

- Games include e.g. 乒乓波接龍, 歌詞接龍, 情境唱歌, 狼人真言, 康樂棋眼明手快, 中大歷史知識問答, 人生遊戲, 圖片配對 — each with rules for awarding or adjusting **Game Marks** (including 補答, betting, and photo-size tiers where specified in the product spec).

### 商店老闆

- Choose which **Grp** is buying skill cards (can change selection).
- Twelve skill types with prices; UI shows group **Game Marks** and **總需** (total cost).
- **Buy** deducts total from the group’s Game Marks if sufficient; otherwise show insufficient marks.

## Database (conceptual)

**Game Marks**

- `Grp` (primary key) — per-group row.
- **Game Marks** — points from games.
- **Flag Marks** — points from flag venues.

**Flag Status**

- **Flag Venue** — venue identifier.
- **Grp** — group currently holding that venue.

## Configuration data (from spec)

- **24 groups**: 藍1–藍6, 黑1–黑6, 紅1–紅6, 紫1–紫6.
- **Flag venues** map to base Flag Marks (e.g. S3/S4/N1/N3 → 1; S6/S8/N5 → 2; 鏡房 → 3).
- **攞分 Game** base marks and **skill card** prices are defined in the original requirements (see admin/settings in-app where configurable).

## Extra pages

- **Admin** — manage flag venues, games, skill cards, marks, game descriptions; monitor activity logs in real time.
- **Dashboard** — leaderboards for **Flag Marks** and **Game Marks** per group.

## Local development

### Prerequisites

- Node.js (LTS recommended)
- PostgreSQL

### Backend

```bash
cd backend
cp env.example .env
# Edit .env with your DB credentials and CORS origin
npm install
npm run build
npm run db:migrate   # or your documented DB init flow
npm run dev
```

Default API port in `env.example` is **3001** (adjust if needed).

### Frontend

```bash
cd web
npm install
npm run dev
```

Point the frontend at your API URL (see `backend/env.example` and any `VITE_*` or deployment docs in `web/`).

## Documentation

- `backend/README.md` — backend-specific notes
- `web/README.md` — frontend-specific notes
- Deployment: `deployment-guide.md`, `render-deployment-guide.md`, `render-quick-start.md` at repo root

## License

Add a `LICENSE` file if you want to specify terms for a public repository.
