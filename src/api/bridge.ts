// ─── Base URL detection ──────────────────────────────────────────────────────
// Priority: Env var > window.location > fallback localhost
export const getBase = (): string => {
  // 1. Check .env variable (VITE_API_BASE_URL)
  const envBase = import.meta.env.VITE_API_BASE_URL;
  if (envBase) return envBase;

  // 2. In Electron loadFile() the origin is "file://" → fall back.
  // In browser the origin already points at the Express server.
  const origin = window.location.origin;
  if (!origin || origin === "null" || origin.startsWith("file:")) {
    return "http://localhost:3000";
  }
  return origin;
};

// ─── Low-level helpers ────────────────────────────────────────────────────────
async function apiPost<T>(path: string, data: unknown, base = getBase()): Promise<T> {
  const res = await fetch(`${base}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message: string }).message || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function apiFormPost<T>(path: string, form: FormData, base = getBase()): Promise<T> {
  const res = await fetch(`${base}${path}`, { method: "POST", body: form });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message: string }).message || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function apiGet<T>(path: string, base = getBase()): Promise<T> {
  const res = await fetch(`${base}${path}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message: string }).message || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// ─── Types ────────────────────────────────────────────────────────────────────
export interface BackendExam {
  code: string;
  title: string;
  durationMinutes: number;
  questions: { id: number; text: string }[];
}

export interface AdminSubmission {
  studentId: string;
  studentName?: string;
  examCode: string;
  submittedAt: string;
  answersCount?: number;
}

export interface StudentResponse {
  questionId: number;
  questionText?: string;
  rawAnswer: string;
  formattedAnswer: string;
  confidence: number;
  createdAt: string;
}

// ─── API surface ──────────────────────────────────────────────────────────────
export const api = {
  admin: {
    login: (username: string, password: string, base?: string) =>
      apiPost<{ success: boolean; adminId: string }>("/api/admin/login", { username, password }, base),

    uploadExam: (form: FormData, base?: string) =>
      apiFormPost<{ success: boolean; questionsCount: number }>("/api/admin/upload-exam-pdf", form, base),

    publishExam: (examCode: string, base?: string) =>
      apiPost<{ success: boolean }>("/api/admin/publish-exam", { examCode }, base),

    registerFace: (form: FormData, base?: string) =>
      apiFormPost<{ success: boolean; studentId: string }>("/api/admin/register-face", form, base),

    getSubmissions: (base?: string) =>
      apiGet<AdminSubmission[]>("/api/admin/submissions", base),

    getResponses: (studentId: string, examCode: string, base?: string) =>
      apiGet<StudentResponse[]>(
        `/api/admin/responses?studentId=${encodeURIComponent(studentId)}&examCode=${encodeURIComponent(examCode)}`,
        base
      ),

    exportExam: async (examCode: string, base = getBase()) => {
      const res = await fetch(`${base}/api/admin/export?examCode=${encodeURIComponent(examCode)}`);
      if (!res.ok) throw new Error(`Export failed: HTTP ${res.status}`);
      return res.blob();
    },
  },

  student: {
    verifyFace: (form: FormData, base?: string) =>
      apiFormPost<{ success: boolean; studentId: string; studentName: string }>(
        "/api/student/verify-face", form, base
      ),

    getExam: (examCode: string, studentId: string, base?: string) =>
      apiPost<{ exam: BackendExam }>("/api/student/get-exam", { examCode, studentId }, base),
  },

  ai: {
    ttsSpeak: (text: string, base?: string) =>
      apiPost<{ success: boolean }>("/api/ai/tts-speak", { text }, base),

    sttCommand: (audioBlob: Blob, base?: string) => {
      const fd = new FormData();
      fd.append("audio", audioBlob, "command.webm");
      return apiFormPost<{ text: string; confidence: number }>("/api/ai/stt-command", fd, base);
    },

    sttAnswer: (audioBlob: Blob, base?: string) => {
      const fd = new FormData();
      fd.append("audio", audioBlob, "answer.webm");
      return apiFormPost<{ text: string; confidence: number }>("/api/ai/stt-answer", fd, base);
    },

    formatAnswer: (rawText: string, base?: string) =>
      apiPost<{ formattedText: string }>("/api/ai/format-answer", { rawText }, base),
  },

  db: {
    saveResponse: (
      data: {
        studentId: string; examCode: string; questionId: number;
        rawAnswer: string; formattedAnswer: string; confidence: number;
      },
      base?: string
    ) => apiPost<{ success: boolean; responseId: string }>("/api/db/save-response", data, base),

    submitExam: (studentId: string, examCode: string, base?: string) =>
      apiPost<{ success: boolean; submittedAt: string }>("/api/db/submit-exam", { studentId, examCode }, base),
  },
};

// ─── Legacy Electron IPC bridge (kept for Electron main-process compat) ───────
declare global {
  interface Window {
    api?: {
      sttStart?: () => Promise<void>;
      sttStop?: () => Promise<string>;
      ttsSpeak?: (text: string) => Promise<void>;
      kioskStatus?: () => Promise<boolean>;
    };
  }
}

export const bridge = {
  speak: async (text: string) => {
    if (window.api?.ttsSpeak) {
      await window.api.ttsSpeak(text);
    } else {
      await api.ai.ttsSpeak(text).catch(() => null);
    }
  },
  getKioskStatus: async () => (await window.api?.kioskStatus?.()) ?? false,
};

export {};
