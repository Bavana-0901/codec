import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
} from "react";

// ─── Types ────────────────────────────────────────────────────────────────────
interface Session {
  baseUrl: string;
  adminId: string | null;
  studentId: string | null;
  studentName: string | null;
  examCode: string | null;
}

interface SessionContextType extends Session {
  setBaseUrl: (url: string) => void;
  loginAdmin: (adminId: string) => void;
  loginStudent: (studentId: string, name: string, examCode: string) => void;
  logout: () => void;
}

// ─── Helper ───────────────────────────────────────────────────────────────────
const detectBase = (): string => {
  const origin = window.location.origin;
  if (!origin || origin === "null" || origin.startsWith("file:")) {
    return "http://localhost:3000";
  }
  return origin;
};

// ─── Context ──────────────────────────────────────────────────────────────────
const SessionContext = createContext<SessionContextType | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>(() => ({
    baseUrl: detectBase(),
    adminId: sessionStorage.getItem("adminId"),
    studentId: sessionStorage.getItem("studentId"),
    studentName: sessionStorage.getItem("studentName"),
    examCode: sessionStorage.getItem("examCode"),
  }));

  const setBaseUrl = (url: string) =>
    setSession((s) => ({ ...s, baseUrl: url }));

  const loginAdmin = (adminId: string) => {
    sessionStorage.setItem("adminId", adminId);
    sessionStorage.removeItem("studentId");
    sessionStorage.removeItem("studentName");
    sessionStorage.removeItem("examCode");
    setSession((s) => ({
      ...s,
      adminId,
      studentId: null,
      studentName: null,
      examCode: null,
    }));
  };

  const loginStudent = (
    studentId: string,
    name: string,
    examCode: string
  ) => {
    sessionStorage.setItem("studentId", studentId);
    sessionStorage.setItem("studentName", name);
    sessionStorage.setItem("examCode", examCode);
    sessionStorage.removeItem("adminId");
    setSession((s) => ({
      ...s,
      studentId,
      studentName: name,
      examCode,
      adminId: null,
    }));
  };

  const logout = () => {
    sessionStorage.clear();
    setSession({
      baseUrl: session.baseUrl,
      adminId: null,
      studentId: null,
      studentName: null,
      examCode: null,
    });
  };

  return (
    <SessionContext.Provider
      value={{ ...session, setBaseUrl, loginAdmin, loginStudent, logout }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): SessionContextType {
  const ctx = useContext(SessionContext);
  if (!ctx)
    throw new Error("useSession must be used within <SessionProvider>");
  return ctx;
}
