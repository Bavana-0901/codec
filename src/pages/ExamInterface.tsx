import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api, BackendExam } from "../api/bridge";
import MicWaveform from "../components/MicWaveform";
import { useSession } from "../context/SessionContext";
import { useAudioRecorder } from "../hooks/useSpeech";

interface Question { id: string; text: string; index: number }

export default function ExamInterface() {
  const navigate = useNavigate();
  const location = useLocation();
  const { studentId, examCode, logout } = useSession();

  //  Exam data 
  const exam: BackendExam | undefined = (location.state as { exam?: BackendExam })?.exam;
  const questions: Question[] = (exam?.questions ?? []).map((q, i) => ({
    id: String(q.id ?? i),
    text: q.text ?? `Question ${i + 1}`,
    index: i,
  }));

  const [currentIdx, setCurrentIdx] = useState(0);
  const currentQ = questions[currentIdx];

  //  Timer 
  const totalSeconds = (exam?.durationMinutes ?? 60) * 60;
  const [remaining, setRemaining] = useState(totalSeconds);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setRemaining((s) => {
        if (s <= 1) { clearInterval(timerRef.current!); triggerSubmit(); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current!);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  //  Recording 
  const { isRecording, startRecording, stopRecording } = useAudioRecorder();
  const [transcript, setTranscript] = useState("");
  const [formatted, setFormatted] = useState("");
  const [confidence, setConfidence] = useState(0);
  const [status, setStatus] = useState("");

  // per-question saved state
  const savedRef = useRef<Record<string, { raw: string; formatted: string; confidence: number }>>({});

  const handleRecord = async () => {
    if (isRecording) {
      setStatus("Processing speech");
      try {
        const blob = await stopRecording();
        const sttRes = await api.ai.sttAnswer(blob);
        setTranscript(sttRes.text || "");
        setConfidence(sttRes.confidence ?? 0);
        setStatus("");
      } catch (e: unknown) {
        setStatus("Speech recognition failed.");
        setTranscript("");
      }
    } else {
      setTranscript("");
      setFormatted("");
      setStatus("");
      await startRecording().catch(() => setStatus("Microphone access denied."));
    }
  };

  const handleFormat = async () => {
    if (!transcript) return;
    setStatus("Formatting answer");
    try {
      const res = await api.ai.formatAnswer(transcript);
      setFormatted(res.formattedText);
      setStatus("");
    } catch {
      setStatus("Formatting failed.");
    }
  };

  const handleSave = async () => {
    if (!currentQ || !studentId || !examCode) return;
    setStatus("Saving");
    try {
      await api.db.saveResponse({
        studentId, examCode,
        questionId: Number(currentQ.id),
        rawAnswer: transcript,
        formattedAnswer: formatted || transcript,
        confidence,
      });
      savedRef.current[currentQ.id] = { raw: transcript, formatted: formatted || transcript, confidence };
      setStatus(" Saved");
      setTimeout(() => setStatus(""), 2000);
    } catch {
      setStatus("Save failed.");
    }
  };

  const handleTTS = async () => {
    if (!currentQ) return;
    setStatus("Reading question");
    try { await api.ai.ttsSpeak(currentQ.text); setStatus(""); }
    catch { setStatus("TTS unavailable."); }
  };

  // navigation
  const goToQuestion = (idx: number) => {
    setCurrentIdx(idx);
    const saved = savedRef.current[questions[idx]?.id ?? ""];
    setTranscript(saved?.raw ?? "");
    setFormatted(saved?.formatted ?? "");
    setConfidence(saved?.confidence ?? 0);
    setStatus("");
  };

  //  Submit 
  const [showSubmit, setShowSubmit] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitBusy, setSubmitBusy] = useState(false);

  const triggerSubmit = () => setShowSubmit(true);

  const confirmSubmit = async () => {
    if (!studentId || !examCode) return;
    setSubmitBusy(true);
    try {
      await api.db.submitExam(studentId, examCode);
      setSubmitted(true);
    } catch {
      setStatus("Submit failed. Try again.");
      setShowSubmit(false);
    } finally {
      setSubmitBusy(false);
    }
  };

  //  Guards 
  if (!studentId || !examCode) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-slate-400">Session expired.</p>
          <button onClick={() => navigate("/login")} className="text-indigo-400 hover:text-indigo-300"> Login</button>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center space-y-6">
          <div className="w-24 h-24 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center text-5xl mx-auto"></div>
          <h2 className="text-3xl font-bold text-white">Exam Submitted!</h2>
          <p className="text-slate-400">Your answers have been recorded successfully.</p>
          <button
            onClick={() => { logout(); navigate("/login"); }}
            className="mt-4 px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold"
          >
            Done
          </button>
        </motion.div>
      </div>
    );
  }

  const timerColor = remaining < 300 ? "text-red-400" : remaining < 600 ? "text-amber-400" : "text-emerald-400";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex">
      {/* Sidebar – question list */}
      <aside className="w-64 border-r border-slate-800/60 flex flex-col bg-slate-900/50">
        <div className="p-4 border-b border-slate-800/60">
          <p className="text-xs text-slate-500 uppercase font-medium">Questions</p>
          <p className="text-white font-semibold text-sm mt-0.5">{exam?.title ?? examCode}</p>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
          {questions.map((q, i) => {
            const saved = !!savedRef.current[q.id];
            return (
              <button
                key={q.id}
                onClick={() => goToQuestion(i)}
                className={
                  "w-full text-left px-3 py-2.5 rounded-lg text-sm flex items-center gap-2.5 transition " +
                  (i === currentIdx
                    ? "bg-indigo-600/30 border border-indigo-500/50 text-white"
                    : "text-slate-400 hover:bg-slate-800/60 hover:text-white")
                }
              >
                <span className={"w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold flex-shrink-0 " +
                  (saved ? "bg-green-500/20 text-green-400" : "bg-slate-700 text-slate-300")}>
                  {saved ? "" : i + 1}
                </span>
                <span className="truncate">Q{i + 1}</span>
              </button>
            );
          })}
        </div>
        <div className="p-4 border-t border-slate-800/60">
          <button
            onClick={triggerSubmit}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-sm font-semibold transition"
          >
            Submit Exam
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-slate-800/60">
          <span className="text-slate-400 text-sm">
            Question {currentIdx + 1} / {questions.length}
          </span>
          <span className={`font-mono text-lg font-bold ${timerColor}`}> {formatTime(remaining)}</span>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Question */}
          <motion.div
            key={currentQ?.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-900/80 border border-slate-700/50 rounded-2xl p-6 shadow-lg"
          >
            <div className="flex items-start justify-between gap-4">
              <p className="text-white text-base leading-relaxed flex-1">{currentQ?.text}</p>
              <button
                onClick={handleTTS}
                title="Read question aloud"
                className="flex-shrink-0 w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 hover:bg-indigo-500/30 transition"
              >
                
              </button>
            </div>
          </motion.div>

          {/* Mic + waveform */}
          <div className="bg-slate-900/80 border border-slate-700/50 rounded-2xl p-6 shadow-lg">
            <div className="flex items-center gap-4 mb-4">
              <button
                onClick={handleRecord}
                disabled={!!status && !isRecording}
                className={
                  "flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-all shadow " +
                  (isRecording
                    ? "bg-red-600 hover:bg-red-500 text-white animate-pulse"
                    : "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white")
                }
              >
                {isRecording ? " Stop" : " Record"}
              </button>
              <MicWaveform active={isRecording} />
            </div>

            {status && (
              <p className={
                "text-xs px-3 py-1.5 rounded-lg inline-block " +
                (status.startsWith("") ? "bg-green-500/10 text-green-400" : "bg-slate-800 text-slate-400")
              }>{status}</p>
            )}
          </div>

          {/* Transcript */}
          {transcript && (
            <div className="bg-slate-900/80 border border-slate-700/50 rounded-2xl p-6 shadow-lg space-y-4">
              <div>
                <p className="text-xs text-slate-500 uppercase font-medium mb-2">Raw Transcription</p>
                <p className="text-slate-300 text-sm leading-relaxed">{transcript}</p>
                {confidence > 0 && (
                  <p className="text-slate-500 text-xs mt-1">Confidence: {(confidence * 100).toFixed(0)}%</p>
                )}
              </div>

              {formatted && (
                <div className="border-t border-slate-800 pt-4">
                  <p className="text-xs text-slate-500 uppercase font-medium mb-2">Formatted Answer</p>
                  <p className="text-white text-sm leading-relaxed">{formatted}</p>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                {!formatted && (
                  <button onClick={handleFormat} className="px-4 py-2 rounded-lg bg-purple-600/20 border border-purple-500/30 text-purple-300 hover:bg-purple-600/30 text-sm transition">
                     Format with AI
                  </button>
                )}
                <button onClick={handleSave} className="px-4 py-2 rounded-lg bg-green-600/20 border border-green-500/30 text-green-300 hover:bg-green-600/30 text-sm transition">
                   Save Answer
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom nav */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800/60 bg-slate-900/40">
          <button
            onClick={() => goToQuestion(currentIdx - 1)}
            disabled={currentIdx === 0}
            className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:opacity-30 text-sm transition"
          >
             Previous
          </button>
          <span className="text-slate-600 text-xs">{Object.keys(savedRef.current).length}/{questions.length} answered</span>
          <button
            onClick={() => goToQuestion(currentIdx + 1)}
            disabled={currentIdx === questions.length - 1}
            className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 disabled:opacity-30 text-sm transition"
          >
            Next 
          </button>
        </div>
      </div>

      {/* Submit modal */}
      <AnimatePresence>
        {showSubmit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-slate-900 border border-slate-700 rounded-2xl p-8 max-w-sm w-full shadow-2xl"
            >
              <h3 className="text-xl font-bold text-white mb-2">Submit Exam?</h3>
              <p className="text-slate-400 text-sm mb-6">
                You have answered {Object.keys(savedRef.current).length} of {questions.length} questions.
                This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowSubmit(false)}
                  disabled={submitBusy}
                  className="flex-1 py-3 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 font-medium text-sm transition"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmSubmit}
                  disabled={submitBusy}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm transition disabled:opacity-60"
                >
                  {submitBusy ? "Submitting" : "Confirm"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
