![Deploy on Render](https://img.shields.io/badge/Deployed%20on-Render-blue?logo=render)

# 🪨✂️📄 RPS League

Rock-Paper-Scissors web app for match tracking, leaderboards, and player stats. The backend consumes an external API to populate database periodically. The frontend provides a responsive interface for users to view live and historical game results, explore leaderboards and analyze player statistics.

Made for the Reaktor Summer Internship 2026 Assignment

---

## ✨ Features

- Real-time result streaming with relay based SSE design
- Player statistics, leaderboards and past game result
- Filtering and cursor-based pagination
- Periodic syncing with external API
- Data retention: games older than `RETENTION_DAYS` are summarised per player per day and deleted, so stats and leaderboards stay complete while storage stays bounded
- Responsive UI made with React, MUI & Redux
- REST API made with Node.js, Express and Prisma with PostgreSQL for the database.

---

## 📁 Project Structure

```text
backend/
├── index.ts         # Server entry point
├── prisma/          # Database schema & migrations
│   ├── schema.prisma
│   └── migrations/
├── routers/         # API route handlers
├── services/        # Business logic (SSE, player stats, etc.)
├── types/           # TypeScript type definitions
├── utils/           # Utility functions
└── lib/             # Shared backend library code

frontend/
├── app/             # Main app, routes, components
│   ├── components/  # Reusable UI components
│   ├── routes/      # Page components
│   ├── store/       # State management (Redux)
│   ├── constants/   # Shared constants
│   └── icons/       # SVG/icon components
├── public/          # Static assets
└── build/client/    # Production build output
```

---

## 🚀 Getting Started

### Prerequisites

- Docker
- VS Code with Dev Containers extension enabled

### 🛠️ Setup Steps

1. Copy and save `.env.example` as `.env` in the `.devcontainer`, `backend` and `frontend` folders. Edit the files as needed:
   - The `POSTGRES_*` values in `.devcontainer/.env` must match the user, password and database in `DATABASE_URL` in `backend/.env`.
   - `API_PAT` must be the same in `backend/.env` and `frontend/.env`. Generate one with `openssl rand -hex 32`.
2. Open VS Code and reopen with devcontainer.
3. From the project root, open a terminal and run the following commands:

```bash
# Move to backend folder
cd backend
# Install backend dependencies
npm install
# Generate Prisma client
npm run prisma:generate
# Apply database migrations
npx prisma migrate dev

# Move to frontend folder
cd ../frontend
# Install frontend dependencies
npm install
```

---

## 🛠️ Usage

Go to the backend folder and run:

```bash
npm run dev
```

By default, the backend API runs at: http://localhost:3000

Go to the frontend folder and run:

```bash
npm run dev
```

By default, the frontend app runs at: http://localhost:7000

---

## 🧑‍💻 Tech Stack

- **Backend**: Node.js, Express, Prisma
- **Frontend**: React, Vite, Redux, MUI
- **Database**: PostgreSQL
- **Container**: Docker

---

## 💡 Thoughts & Challenges

- The `/history` endpoint of Bad API only returned paginated data. The pages were time-based with 1 hour window. New pages were generated every 1 hour away. At the same time `/live` streamed a result at random interval. To record data consistently and not to have any gaps between backend server downtimes, I decided to only commit data from history to the backend database. `/live` only relayed data to the frontend.

- Data fetching always started with empty string cursor whenever the server started, it runs two instances of the same function. One set at 10s interval walk from the empty string cursor till the end until either a null cursor is found or the 1st element of the fetched data was already in the database. Since the cursor-based pagination are stable, this was a safe assumption. The second instance runs every 1 hour to only get the latest page.

- One of the challenges was figuring out the validation logic to discard invalid data. The moves initially assumed to be string constants of `ROCK`, `PAPER`, `SCISSORS`, weren't the only ones as any case characters and different words were frequent. Timestamp also wasn't consistent as majority of time came in as milliseconds but there were numbers that represented seconds instead. A significant portion also came in as Date strings.

- There were also game results that had the same player as both playerA and playerB. As there was no playerId provided by the backend, the player names were considered unique and used as primary key.
