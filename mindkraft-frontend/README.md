# MindKraft Frontend

Frontend client for the MindKraft voice-based exam experience.

## File Structure

```text
mindkraft-frontend/
├── src/
│   ├── pages/                    # Screen-level views
│   │   ├── SplashScreen.tsx      # Initial loading screen
│   │   ├── LoginFaceID.tsx       # Biometric login entry
│   │   ├── Dashboard.tsx         # Exam selection view
│   │   └── ExamInterface.tsx     # Main voice-mode interface
│   │
│   ├── components/               # Reusable UI elements
│   │   ├── MicWaveform.tsx       # Voice activity visualizer
│   │   ├── QuestionCard.tsx      # Question display container
│   │   └── StatusBadge.tsx       # Status indicator (offline/recording/idle)
│   │
│   ├── api/                      # Frontend ↔ backend bridge layer
│   │   └── bridge.ts             # Typed wrappers around window.api
│   │
│   ├── hooks/                    # Reusable React logic
│   │   ├── useSpeech.ts          # STT/TTS interaction helpers
│   │   └── useKiosk.ts           # Lockdown/kiosk state checker
│   │
│   ├── App.tsx                   # Route definitions
│   └── index.css                 # Tailwind CSS entry
│
├── tailwind.config.js            # Tailwind config
├── package.json                  # Scripts and dependencies
└── tsconfig.json                 # TypeScript config
```

## Directory Responsibilities

- **`src/pages`**: Route-level screens used directly by the router.
- **`src/components`**: Small reusable UI building blocks shared across screens.
- **`src/api`**: Communication boundary for backend calls to keep UI components clean.
- **`src/hooks`**: Encapsulated stateful logic (`speech`, `kiosk`) reused by screens/components.

## Main Flow (Current)

1. `SplashScreen` loads first.
2. User proceeds to `LoginFaceID`.
3. `Dashboard` allows exam selection.
4. `ExamInterface` runs the voice-based exam interaction.
