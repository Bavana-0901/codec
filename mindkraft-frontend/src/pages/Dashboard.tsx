import { Link } from "react-router-dom";

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-slate-950 p-6 text-white">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p className="mt-2 text-slate-300">Select an exam to begin.</p>
      <Link
        to="/exam"
        className="mt-4 inline-flex rounded-md bg-indigo-500 px-4 py-2 text-sm font-medium text-white"
      >
        Open Voice Mode
      </Link>
    </div>
  );
}
