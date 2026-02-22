# MindKraft Frontend

Frontend client for the MindKraft voice-based exam experience.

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

## Repository Structure

```text
.
├── src/
│   ├── pages/
│   │   ├── SplashScreen.tsx
│   │   ├── LoginFaceID.tsx
│   │   ├── Dashboard.tsx
│   │   └── ExamInterface.tsx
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
├── .gitignore
├── package-lock.json
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

## Directory Guide

- `src/pages` → Screen-level route views.
- `src/components` → Reusable UI elements.
- `src/api/bridge.ts` → Wrapper methods for `window.api` backend communication.
- `src/hooks` → Shared React logic for speech and kiosk behavior.
- `src/App.tsx` → Router setup and screen navigation.

## Scripts

- `npm run dev` → Start Vite dev server.
- `npm run build` → Type-check and create production build.
- `npm run preview` → Preview the production build locally.

## Main Screen Flow

1. `SplashScreen`
2. `LoginFaceID`
3. `Dashboard`
4. `ExamInterface`

## Notes

- `node_modules` is intentionally excluded from Git using `.gitignore`.
- Commit `package-lock.json` to keep installs consistent across machines.
