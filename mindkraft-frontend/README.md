# MindKraft Frontend

## Project Structure

```text
mindkraft-frontend/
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
│   └── App.tsx
├── tailwind.config.js
├── package.json
└── tsconfig.json
```

## Notes

- `pages/` contains screen-level views.
- `components/` contains reusable UI elements.
- `api/bridge.ts` wraps `window.api` backend calls.
- `hooks/` contains frontend logic for speech and kiosk mode.
- `App.tsx` contains React Router route setup.
