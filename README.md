# MindKraft Frontend

Frontend client for the MindKraft voice-based exam experience.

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

## Main Screen Flow

1. `SplashScreen`
2. `LoginFaceID`
3. `Dashboard`
4. `ExamInterface`
