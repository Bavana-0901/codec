# MindKraft Frontend

Frontend client for the MindKraft voice-based exam experience.

## Overview

MindKraft is a hands-free examination interface focused on voice-assisted answering and guided navigation for exam workflows.

## Tech Stack

| Category | Technology |
|---|---|
| UI Framework | React 18 + Vite |
| Styling | Tailwind CSS |
| Language | TypeScript |
| Routing | React Router DOM |
| Animation | Framer Motion |

## Getting Started

### 1) Install dependencies

```bash
npm install
```

### 2) Run development server

```bash
npm run dev
```

### 3) Build for production

```bash
npm run build
```

### 4) Preview production build

```bash
npm run preview
```

## Repository Structure

```text
.
├── src/
│   ├── pages/
│   │   ├── SplashScreen.tsx
│   │   ├── LoginFaceID.tsx
│   │   ├── Dashboard.tsx
│   │   ├── ExamInterface.tsx
│   │   └── AdminPortal.tsx
│   ├── components/
│   │   ├── MicWaveform.tsx
│   │   ├── QuestionCard.tsx
│   │   └── StatusBadge.tsx
│   ├── api/
│   │   └── bridge.ts
│   ├── hooks/
│   │   ├── useSpeech.ts
│   │   └── useKiosk.ts
│   ├── App.tsx
│   └── index.css
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

## Directory Guide

- `src/pages` -> Screen-level route views.
- `src/components` -> Reusable UI elements.
- `src/api/bridge.ts` -> Wrapper methods for `window.api` backend communication.
- `src/hooks` -> Shared React logic for speech and kiosk behavior.
- `src/App.tsx` -> Router setup and screen navigation.

## Scripts

- `npm run dev` -> Start Vite development server.
- `npm run build` -> Type-check and create a production build.
- `npm run preview` -> Preview the production build locally.

## Main Screen Flow

1. `SplashScreen`
2. `LoginFaceID`
3. `Dashboard`
4. `ExamInterface`

## IVR Button Menu

| Button | Action |
|---|---|
| 1. Answer | Start dictation mode |
| 2. Read Again | Re-read question aloud |
| 3. Next | Go to next question |
| 4. Previous | Go to previous question |
| 5. Stop Answering | Stop current dictation |

## Screens

- **Exam Screen** -> Question display, answer area, IVR buttons, and timer.
- **Loading Screen** -> Spinner shown during submission.
- **Finish Screen** -> Confirmation after successful submission.

## Theme

- **Background:** `#FFFAF4`
- **Primary:** `#0A1D4E`, `#061535`, `#1A3A7A`
- **Text:** White on dark surfaces, navy on light surfaces.

## Notes

- `node_modules` is intentionally excluded via `.gitignore`.
- Commit `package-lock.json` to keep installs consistent across machines.
