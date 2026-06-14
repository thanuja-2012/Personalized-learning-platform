# ⚡ SkillForge

SkillForge is an intelligent, high-fidelity full-stack learning and career development platform built with **React**, **Express.js**, and **SQLite**. 

It allows students to take dynamic skill assessments, unlock specific curriculum modules with topic-based billing, track progress, raise support tickets with professional mentors, maintain streaks, and match skills against active career positions.

---

## 🚀 Key Features

1. **Unified Dashboard**: Live metrics, stats, streaks, XP level progression, and active matching jobs.
2. **Dynamic Skill Assessment**: A 20-question test evaluating engineering tiers (Beginner, Intermediate, Advanced).
3. **Topic-Based Billing**: Purchase individual topics or full course tracks.
4. **Personalized Learning Path**: Sync milestones, mark topics complete, and generate graduation certificates.
5. **Mentor Support Tickets**: Interactive student-to-mentor messaging thread.
6. **Motivation Engine**: Interactive achievements cabinet (badges), streaks, and daily mini-quizzes.
7. **Career Hub**: Matches user's technical tier and unlocked skills to active job positions with exact missing skill trackers.

---

## 🛠️ Tech Stack
- **Frontend**: React, Vite, Lucide Icons
- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **Styling**: Cyberpunk-themed glassmorphism custom CSS

---

## 💻 How to Run Locally

### 1. Install Dependencies
Run in the root directory:
```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Start the Application
You can run the backend and frontend separately:

- **Start the Backend Server** (Port `5001`):
  ```bash
  cd server
  node server.js
  ```
- **Start the Frontend Vite Client** (Port `5173`):
  ```bash
  cd client
  npm run dev
  ```

Once started, open your browser and navigate to:
👉 **[http://localhost:5173/](http://localhost:5173/)**

---

## 🔑 Default Seeded Accounts
The platform comes pre-seeded with the following accounts (password is `12345678` for all):
- **Student**: `abc@gmail.com`
- **Mentor**: `mentor@skillforge.com`
- **Admin**: `admin@skillforge.com`
