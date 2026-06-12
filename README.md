# ⚡ TaskFlow Pro

> A modern enterprise project management platform inspired by Trello, Asana, ClickUp, and Jira — built in React with zero external dependencies.

---

## 🚀 Features

- **Landing Page** — Hero, features, pricing, and footer
- **Kanban Board** — Drag-and-drop columns (Backlog → Done) with 10 seeded tasks
- **Board / List Toggle** — Switch between kanban and table views
- **Task Detail Modal** — Interactive subtasks, comments, priority, assignee, progress
- **Dashboard** — Animated stat counters, project cards, live activity feed, team status
- **Analytics** — Bar chart (6-month trend), donut chart, team workload tracker
- **Calendar** — Monthly grid with color-coded events
- **Team** — Member cards with online status, task count, and performance
- **Notifications** — Bell with unread badge, dropdown notification center
- **Global Search** — Topbar search input

---

## 🛠 Tech Stack (Frontend Demo)

| Layer       | Tech                          |
|-------------|-------------------------------|
| Framework   | React 18 (functional + hooks) |
| Styling     | Inline CSS + CSS variables    |
| Fonts       | Syne, DM Sans, DM Mono (Google Fonts) |
| Animations  | CSS keyframes                 |
| State       | useState, useEffect           |
| No deps     | Zero external libraries       |

---

## ⚙️ Getting Started

### Option 1 — Create React App

```bash
npx create-react-app taskflow
cd taskflow
# Replace src/App.js with TaskFlowPro.jsx content
npm start
```

### Option 2 — Vite (Recommended, faster)

```bash
npm create vite@latest taskflow -- --template react
cd taskflow
npm install
# Replace src/App.jsx with TaskFlowPro.jsx content
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173)

---

## 📁 File Structure

```
taskflow/
├── src/
│   └── App.jsx          ← TaskFlowPro.jsx goes here
├── public/
│   └── index.html
├── package.json
└── README.md
```

---

## 🎨 Design System

| Token      | Value     |
|------------|-----------|
| Background | `#070B14` |
| Surface    | `#0D1525` |
| Primary    | `#5B6EF5` (Indigo) |
| Secondary  | `#8B5CF6` (Purple) |
| Accent     | `#22D3EE` (Cyan) |
| Success    | `#10B981` (Emerald) |
| Warning    | `#F59E0B` (Amber) |
| Danger     | `#EC4899` (Pink) |

---

## 🗺 Pages & Navigation

| Page       | Description                          |
|------------|--------------------------------------|
| Landing    | Public marketing page with pricing   |
| Dashboard  | Stats, projects, activity, team      |
| Projects   | All projects with progress           |
| Board      | Kanban board + list view             |
| Calendar   | Monthly calendar with deadlines      |
| Analytics  | Charts and team workload             |
| Team       | Member profiles and performance      |

---

## 🔮 Full-Stack Roadmap

To make this production-ready, add:

- **Backend** — Spring Boot + Spring Security + JWT
- **Database** — PostgreSQL 16
- **Real-time** — WebSockets (STOMP)
- **Storage** — AWS S3 / Cloudinary
- **Auth** — BCrypt, refresh tokens, email verification
- **Deployment** — Docker + GitHub Actions CI/CD

---

## 📄 License

MIT — free to use, modify, and distribute.

---

Built with ⚡ for ambitious teams.
