# TaskFlow - Plan. Focus. Complete. Grow.

TaskFlow is a modern, full-stack Task Management System designed with premium SaaS aesthetics and comprehensive productivity features.

## Features

- **Kanban Board:** Drag-and-drop task management.
- **Calendar View:** Visualize task deadlines interactively.
- **Goals & Projects:** Organize tasks logically.
- **Focus Mode:** Integrated Pomodoro timer to maximize deep work.
- **Productivity Analytics:** Beautiful charts showing task status, priority distribution, and completion rates.
- **Gamification:** Earn XP, level up, and unlock achievements for completing tasks and hitting milestones.
- **AI Integration:** An intelligent AI assistant powered by Google Gemini to provide motivational login reminders and a dedicated chat UI.
- **Security:** Built-in rate limiting, helmet security headers, and JWT authentication.

## Tech Stack

**Frontend:**
- React (Vite)
- Tailwind CSS
- React Router DOM
- Axios
- Recharts (Analytics)
- lucide-react (Icons)

**Backend:**
- Node.js & Express
- PostgreSQL
- `@google/genai` (Google Gemini API)
- JWT Authentication

## Setup Instructions

### 1. Database Setup
Create a PostgreSQL database (e.g., `taskflow`).
Copy `backend/.env.example` to `backend/.env` and update the connection details.

Run the schema files located in `backend/database/schema.sql` (if you are running from scratch).
*Alternatively, if running locally via scripts:*
```bash
cd backend
node update-db.js
node update-db-gamification.js
node update-db-focus.js
node update-db-notifications.js
```

### 2. Backend Setup
```bash
cd backend
npm install
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## AI Assistant Configuration

TaskFlow utilizes the Gemini API for its intelligent assistant.
To enable the AI features:
1. Get a Gemini API key from [Google AI Studio](https://aistudio.google.com/).
2. Add `GEMINI_API_KEY=your_key_here` to your `backend/.env` file.
3. Restart the backend server.
