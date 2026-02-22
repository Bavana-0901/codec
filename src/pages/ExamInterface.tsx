import MicWaveform from "../components/MicWaveform";
import QuestionCard from "../components/QuestionCard";
import StatusBadge from "../components/StatusBadge";

export default function ExamInterface() {
  return (
    <div className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Voice Mode</h1>
        <StatusBadge status="recording" />
      </div>
      <QuestionCard question="Explain polymorphism with one example." />
      <div className="mt-6">
        <MicWaveform active />
      </div>
    </div>
  );
}
