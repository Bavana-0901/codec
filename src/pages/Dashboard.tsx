import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, BackendExam } from "../api/bridge";
import { useSession } from "../context/SessionContext";

export default function Dashboard() {
  const navigate = useNavigate();
  const { studentId, studentName, examCode, logout } = useSession();
  const [exam, setExam] = useState<BackendExam | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!studentId || !examCode) {
      navigate("/login");
      return;
    }
    api.student.getExam(examCode, studentId)
      .then((res) => { setExam(res.exam); })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to load exam.");
      })
      .finally(() => setLoading(false));
  }, [studentId, examCode, navigate]);

  const handleStart = () => {
    if (!exam) return;
    navigate("/exam", { state: { exam } });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex flex-col">
      {/* Top bar */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-slate-800/60">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-base shadow"></div>
          <span className="text-white font-semibold">MindKraft</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-slate-400 text-sm hidden sm:block">{studentName}</span>
          <button
            onClick={() => { logout(); navigate("/login"); }}
            className="text-slate-500 hover:text-red-400 text-sm transition"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-center justify-center p-6">
        {loading ? (
          <div className="flex flex-col items-center gap-4">
            <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-400 text-sm">Loading your exam</p>
          </div>
        ) : error ? (
          <div className="text-center space-y-4">
            <p className="text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-6 py-4">{error}</p>
            <button onClick={() => navigate("/login")} className="text-indigo-400 hover:text-indigo-300 text-sm"> Back to Login</button>
          </div>
        ) : exam ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-lg"
          >
            {/* Welcome */}
            <div className="text-center mb-8">
              <p className="text-slate-400 text-sm">Welcome,</p>
              <h1 className="text-3xl font-bold text-white mt-1">{studentName}</h1>
              <p className="text-slate-500 text-sm mt-1">Student ID: {studentId}</p>
            </div>

            {/* Exam card */}
            <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-8 shadow-2xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-2xl"></div>
                <div>
                  <h2 className="text-white font-semibold text-lg">{exam.title}</h2>
                  <span className="text-indigo-400 text-xs font-mono">{exam.code}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-8">
                {[
                  { label: "Questions", value: exam.questions?.length ?? "–", icon: "" },
                  { label: "Duration", value: `${exam.durationMinutes} min`, icon: "" },
                  { label: "Format", value: "Voice", icon: "" },
                ].map((stat) => (
                  <div key={stat.label} className="bg-slate-800/60 rounded-xl p-4 text-center">
                    <div className="text-xl mb-1">{stat.icon}</div>
                    <div className="text-white font-semibold text-sm">{stat.value}</div>
                    <div className="text-slate-500 text-xs">{stat.label}</div>
                  </div>
                ))}
              </div>

              <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-3 mb-6">
                <p className="text-amber-300 text-xs font-medium"> Instructions</p>
                <ul className="text-amber-200/70 text-xs mt-2 space-y-1 list-disc list-inside">
                  <li>Speak clearly when answering questions</li>
                  <li>Ensure microphone access is granted</li>
                  <li>You cannot re-enter once submitted</li>
                  <li>Stay within the exam window</li>
                </ul>
              </div>

              <button
                onClick={handleStart}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-base transition-all shadow-lg shadow-indigo-500/20"
              >
                Start Exam 
              </button>
            </div>
          </motion.div>
        ) : null}
      </main>
    </div>
  );
}
