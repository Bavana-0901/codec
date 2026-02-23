# MindKraft Expo — Frontend

## 📌 Overview

The frontend of the Speech-to-Text Examination Assistant — a hands-free exam interface built with React, Vite, and Tailwind CSS. Designed for students with temporary physical injuries who cannot write exams manually.

---

## 🔧 Tech Stack

| Category         | Technology              |
| ---------------- | ----------------------- |
| UI Framework     | React 18 + Vite         |
| Styling          | Tailwind CSS            |
| State Management | Zustand                 |
| Desktop Platform | Electron                |
| Face Recognition | face-api.js             |
| Voice Commands   | react-speechrecognition |
| Offline Storage  | Dexie.js (IndexedDB)    |

---

## 📁 Folder Structure

```
apps/desktop/
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── package.json
├── electron/
│   ├── main/          # Electron main process
│   └── preload/       # Preload scripts
└── renderer/
    └── src/
        ├── app.tsx
        ├── main.tsx
        ├── features/
        │   ├── exam/          # ExamApp.tsx — main exam screen
        │   ├── auth/          # Face recognition login
        │   ├── dictation/     # Dictation mode
        │   ├── review/        # Answer review
        │   ├── submission/    # Exam submission
        │   └── admin/         # Admin panel
        ├── services/          # STT, TTS, AI, audio, face, IPC
        ├── state/             # Zustand store
        ├── routes/            # App routing
        ├── hooks/             # Custom React hooks
        ├── types/             # TypeScript types
        ├── utils/             # Utility functions
        ├── workers/           # STT and TTS web workers
        └── styles/            # Global CSS + Tailwind
```

---

## 🚀 Getting Started

```bash
# Navigate to desktop app
cd apps/desktop

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

---

## 🎤 IVR Button Menu

| Button            | Action                  |
| ----------------- | ----------------------- |
| 1. Answer         | Start dictation mode    |
| 2. Read Again     | Re-reads question aloud |
| 3. Next           | Go to next question     |
| 4. Previous       | Go to previous question |
| 5. Stop Answering | Stop current dictation  |

---

## 🖥️ Screens

- **Exam Screen** — Question display, answer textarea, IVR buttons, countdown timer
- **Loading Screen** — Spinner shown on exam submission
- **Finish Screen** — Confirmation after successful submission

---

## 🎨 Theme

- **Background:** Lightest cream `#FFFAF4`
- **Primary:** Navy blue shades `#0A1D4E`, `#061535`, `#1A3A7A`
- **Text:** White on dark elements, navy on light backgrounds
