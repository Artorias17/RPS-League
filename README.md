# 🪨✂️📄 RPS League

Rock-Paper-Scissors web app for match tracking, leaderboards, and player stats. The backend consumes an external API to populate database periodically. The frontend provides a responsive interface for users to view live and historical game results, explore leaderboards and analyze player statistics.

Made for the Reaktor Summer Internship 2026 Assignment

---

## ✨ Features

- Real-time result streaming with relay based SSE design
- Player statistics, leaderboards and past game result
- Filtering and cursor-based pagination
- Periodic syncing with external API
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

<ul>
  <li>
    <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg" alt="Docker" width="30" height="30" style="vertical-align:text-bottom; margin-right:8px;" />
    <span style="vertical-align:text-bottom; margin-left:4px; font-size:16px;">Docker</span>
  </li>
  <li>
    <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg" alt="VS Code" width="24" height="24" style="vertical-align:text-bottom; margin-right:8px;" />
    <span style="vertical-align:text-bottom; margin-left:4px; font-size:16px;">VS Code with Dev Containers extension enabled</span>
  </li>
</ul>

### 🛠️ Setup Steps

1. Copy and save `.env.example` as `.env` in both the `backend` and `frontend` folders. Edit the files as needed.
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

<div style="margin-bottom:16px; text-align:left;">
  <strong>Backend</strong><br>
  <div style="display:flex; gap:24px; align-items:flex-start;margin-top:8px">
    <div style="text-align:center;">
      <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg" alt="Node.js" width="32" /><br>Node.js
    </div>
    <div style="text-align:center;">
      <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/express/express-original.svg" alt="Express" width="32" /><br>Express
    </div>
    <div style="text-align:center;">
      <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/prisma/prisma-original.svg" alt="Prisma" width="32" /><br>Prisma
    </div>
  </div>
</div>

<div style="margin-bottom:16px; text-align:left;">
  <strong>Frontend</strong><br>
  <div style="display:flex; gap:24px;align-items:flex-start;margin-top:8px">
    <div style="text-align:center;">
      <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg" alt="React" width="32" /><br>React
    </div>
    <div style="text-align:center;">
      <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vitejs/vitejs-original.svg" alt="Vite" width="32" /><br>Vite
    </div>
    <div style="text-align:center;">
      <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/redux/redux-original.svg" alt="Redux" width="32" /><br>Redux
    </div>
    <div style="text-align:center;">
      <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/materialui/materialui-original.svg" alt="MUI" width="32" /><br>MUI
    </div>
  </div>
</div>

<div style="margin-bottom:16px; text-align:left;">
  <strong>Database</strong><br>
  <div style="display:flex; gap:24px;align-items:flex-start;margin-top:8px">
    <div style="text-align:center;">
      <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg" alt="PostgreSQL" width="32" /><br>PostgreSQL
    </div>
  </div>
</div>

<div style="margin-bottom:16px; text-align:left;">
  <strong>Container</strong><br>
  <div style="display:flex; gap:24px;align-items:flex-start;margin-top:8px">
    <div style="text-align:center;">
      <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg" alt="Docker" width="32" /><br>Docker
    </div>
  </div>
</div>

---

## 💡 Thoughts & Challenges

- The `/history` endpoint of Bad API only returned paginated data. The pages were time-based with 1 hour window. New pages were generated every 1 hour away. At the same time `/live` streamed a result at random interval. To record data consistently and not to have any gaps between backend server downtimes, I decided to only commit data from history to the backend database. `/live` only relayed data to the frontend.

- Data fetching always started with empty string cursor whenever the server started, it runs two instances of the same function. One set at 10s interval walk from the empty string cursor till the end until either a null cursor is found or the 1st element of the fetched data was already in the database. Since the cursor-based pagination are stable, this was a safe assumption. The second instance runs every 1 hour to only get the latest page.

- One of the challenges was figuring out the validation logic to discard invalid data. The moves initially assumed to be string constants of `ROCK`, `PAPER`, `SCISSORS`, weren't the only ones as any case characters and different words were frequent. Timestamp also wasn't consistent as majority of time came in as milliseconds but there were numbers that represented seconds instead. A significant portion also came in as Date strings.

- There were also game results that had the same player as both playerA and playerB. As there was no playerId provided by the backend, the player names were considered unique and used as primary key.
