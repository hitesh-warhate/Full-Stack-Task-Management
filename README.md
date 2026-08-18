<div align="center">
  <img src="https://img.icons8.com/color/96/000000/task-completed.png" alt="TaskFlow Logo" width="80" height="80">

  # ✨ TaskFlow
  
  **Plan. Focus. Complete. Grow.**
  
  A modern, full-stack Task Management System designed with premium SaaS aesthetics, gamification, and comprehensive productivity features to help you get more done.

  <p align="center">
    <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React">
    <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js">
    <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express">
    <img src="https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL">
    <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS">
    <img src="https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E" alt="Vite">
  </p>
</div>

<br />

## 🌟 Key Features

| Feature | Description |
| --- | --- |
| 📋 **Kanban Board** | Interactive drag-and-drop task management for seamless workflow organization. |
| 📅 **Calendar View** | Visualize task deadlines and milestones interactively. |
| 🎯 **Goals & Projects** | Group tasks logically under specific goals and projects. |
| ⏳ **Focus Mode** | Integrated Pomodoro timer designed to maximize your deep work sessions. |
| 📊 **Productivity Analytics** | Beautiful charts showing task status, priority distribution, and completion rates. |
| 🎮 **Gamification** | Earn XP, level up, and unlock achievements for completing tasks and hitting milestones. |
| 🤖 **AI Assistant** | Powered by Google Gemini to provide motivational login reminders and a dedicated chat UI. |
| 🔒 **Robust Security** | Built-in rate limiting, helmet security headers, and JWT authentication. |

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** React (Vite)
- **Styling:** Tailwind CSS
- **Routing:** React Router DOM
- **HTTP Client:** Axios
- **Charts/Analytics:** Recharts
- **Icons:** lucide-react

### Backend
- **Server:** Node.js & Express
- **Database:** PostgreSQL
- **AI Integration:** `@google/genai` (Google Gemini API)
- **Security:** JWT Authentication

---

## 🚀 Getting Started

Follow these steps to set up the project locally on your machine.

### 1. Database Setup

Create a local PostgreSQL database (e.g., `taskflow`).

Duplicate the `.env.example` in the `backend` folder and name it `.env`. Update your connection details accordingly.

```bash
# Example backend/.env
DB_USER=your_db_user
DB_HOST=localhost
DB_DATABASE=taskflow
DB_PASSWORD=your_password
DB_PORT=5432
JWT_SECRET=your_jwt_secret
```

Initialize the database schema:

```bash
cd backend
node update-db.js
node update-db-gamification.js
node update-db-focus.js
node update-db-notifications.js
```

*(Alternatively, you can run the schema files located in `backend/database/schema.sql` directly in your DB client if starting from scratch).*

### 2. Backend Setup

Install dependencies and start the development server:

```bash
cd backend
npm install
npm run dev
```

### 3. Frontend Setup

In a new terminal window, install frontend dependencies and start the Vite server:

```bash
cd frontend
npm install
npm run dev
```

---

## 🤖 AI Assistant Configuration

TaskFlow utilizes the powerful Google Gemini API for its intelligent assistant features. To enable these features:

1. Get a Gemini API key from [Google AI Studio](https://aistudio.google.com/).
2. Add your key to your `backend/.env` file:
   ```env
   GEMINI_API_KEY=your_key_here
   ```
3. Restart the backend server.

---

<div align="center">
  <i>Built with ❤️ for better productivity.</i>
</div>
