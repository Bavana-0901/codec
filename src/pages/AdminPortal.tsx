import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, AdminSubmission, StudentResponse, getBase } from "../api/bridge";
import { useSession } from "../context/SessionContext";

type Section = "dashboard" | "exams" | "students" | "submissions";

//  Tiny helpers 
function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={
        "w-full rounded-lg bg-slate-800 border border-slate-600 text-white placeholder-slate-400 " +
        "px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition " +
        (props.className ?? "")
      }
    />
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <label className="block text-xs font-medium text-slate-400 mb-1">{children}</label>;
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-slate-900/80 border border-slate-700/50 rounded-2xl p-6 shadow-lg ${className}`}>
      {children}
    </div>
  );
}

//  Admin Login Gate 
function AdminLoginGate({ onSuccess }: { onSuccess: (id: string) => void }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !pass) { setErr("Required"); return; }
    setBusy(true); setErr("");
    try {
      const res = await api.admin.login(user, pass);
      onSuccess(res.adminId);
    } catch (ex: unknown) {
      setErr(ex instanceof Error ? ex.message : "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 mb-4 shadow-lg">
            <span className="text-2xl"></span>
          </div>
          <h1 className="text-2xl font-bold text-white">Admin Portal</h1>
          <p className="text-slate-500 text-sm mt-1">MindKraft Examination System</p>
        </div>
        <Card>
          <form onSubmit={submit} className="space-y-4">
            <div><Label>Username</Label><Input type="text" placeholder="admin" value={user} onChange={(e) => setUser(e.target.value)} /></div>
            <div><Label>Password</Label><Input type="password" placeholder="" value={pass} onChange={(e) => setPass(e.target.value)} /></div>
            {err && <p className="text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{err}</p>}
            <button type="submit" disabled={busy} className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm transition disabled:opacity-60 mt-1">
              {busy ? "Signing in" : "Sign In"}
            </button>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}

//  Exams Section 
function ExamsSection() {
  const [examCode, setExamCode] = useState("");
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState("60");
  const [file, setFile] = useState<File | null>(null);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadResult, setUploadResult] = useState<{ questionsCount: number; examCode: string } | null>(null);
  const [publishBusy, setPublishBusy] = useState(false);
  const [publishOk, setPublishOk] = useState(false);
  const [err, setErr] = useState("");

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !examCode || !title || !duration) { setErr("Fill all fields and select a PDF."); return; }
    setErr(""); setUploadBusy(true); setUploadResult(null); setPublishOk(false);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("examCode", examCode.trim());
      fd.append("examTitle", title.trim());
      fd.append("durationMinutes", duration);
      const res = await api.admin.uploadExam(fd);
      setUploadResult({ questionsCount: res.questionsCount, examCode: examCode.trim() });
    } catch (ex: unknown) {
      setErr(ex instanceof Error ? ex.message : "Upload failed");
    } finally {
      setUploadBusy(false);
    }
  };

  const handlePublish = async () => {
    if (!uploadResult) return;
    setPublishBusy(true); setErr("");
    try {
      await api.admin.publishExam(uploadResult.examCode);
      setPublishOk(true);
    } catch (ex: unknown) {
      setErr(ex instanceof Error ? ex.message : "Publish failed");
    } finally {
      setPublishBusy(false);
    }
  };

  return (
    <div className="space-y-6 max-w-xl">
      <Card>
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2"> Upload Exam PDF</h3>
        <form onSubmit={handleUpload} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Exam Code</Label><Input placeholder="CS101-2024" value={examCode} onChange={(e) => setExamCode(e.target.value.toUpperCase())} /></div>
            <div><Label>Duration (min)</Label><Input type="number" placeholder="60" min="5" value={duration} onChange={(e) => setDuration(e.target.value)} /></div>
          </div>
          <div><Label>Exam Title</Label><Input placeholder="Introduction to Computer Science" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
          <div>
            <Label>Questions PDF</Label>
            <div
              className="border-2 border-dashed border-slate-600 rounded-xl p-6 text-center cursor-pointer hover:border-indigo-500 transition"
              onClick={() => document.getElementById("pdf-input")?.click()}
            >
              <input id="pdf-input" type="file" accept=".pdf" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              {file ? (
                <p className="text-indigo-400 text-sm"> {file.name}</p>
              ) : (
                <p className="text-slate-500 text-sm">Click to select PDF</p>
              )}
            </div>
          </div>
          {err && <p className="text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{err}</p>}
          <button type="submit" disabled={uploadBusy} className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-semibold disabled:opacity-60 transition">
            {uploadBusy ? "Uploading" : "Upload & Parse"}
          </button>
        </form>
      </Card>

      {uploadResult && !publishOk && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-green-400 font-medium"> Parsed successfully</p>
                <p className="text-slate-400 text-sm mt-1">{uploadResult.questionsCount} questions extracted from PDF.</p>
              </div>
              <button onClick={handlePublish} disabled={publishBusy} className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold disabled:opacity-60 transition">
                {publishBusy ? "Publishing" : " Publish"}
              </button>
            </div>
          </Card>
        </motion.div>
      )}
      {publishOk && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Card><p className="text-emerald-400 font-medium"> Exam published! Students can now access <span className="font-mono">{uploadResult?.examCode}</span>.</p></Card>
        </motion.div>
      )}
    </div>
  );
}

//  Students Section 
function StudentsSection() {
  const [studentId, setStudentId] = useState("");
  const [name, setName] = useState("");
  const [examCode, setExamCode] = useState("");
  const [faceStage, setFaceStage] = useState<"idle" | "stream" | "capturing" | "saving">("idle");
  const [err, setErr] = useState("");
  const [success, setSuccess] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = useCallback(async () => {
    if (!studentId || !name || !examCode) { setErr("Fill all fields first."); return; }
    setErr(""); setFaceStage("stream");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
      if (videoRef.current) { videoRef.current.srcObject = stream; videoRef.current.play(); }
    } catch {
      setErr("Camera access denied."); setFaceStage("idle");
    }
  }, [studentId, name, examCode]);

  const captureAndRegister = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setFaceStage("capturing");
    const v = videoRef.current, c = canvasRef.current;
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext("2d")!.drawImage(v, 0, 0);
    (v.srcObject as MediaStream)?.getTracks().forEach((t) => t.stop());
    setFaceStage("saving");
    c.toBlob(async (blob) => {
      if (!blob) { setErr("Capture failed."); setFaceStage("idle"); return; }
      const fd = new FormData();
      fd.append("image", blob, "face.jpg");
      fd.append("studentId", studentId.trim());
      fd.append("name", name.trim());
      fd.append("examCode", examCode.trim());
      try {
        await api.admin.registerFace(fd);
        setSuccess(` Registered ${name} (${studentId}) for ${examCode}`);
        setStudentId(""); setName(""); setExamCode(""); setFaceStage("idle");
      } catch (ex: unknown) {
        setErr(ex instanceof Error ? ex.message : "Registration failed.");
        setFaceStage("idle");
      }
    }, "image/jpeg", 0.9);
  }, [studentId, name, examCode]);

  useEffect(() => () => {
    if (videoRef.current?.srcObject)
      (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
  }, []);

  return (
    <div className="space-y-6 max-w-xl">
      <Card>
        <h3 className="text-white font-semibold mb-4"> Register Student Face</h3>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Student ID</Label><Input placeholder="S12345" value={studentId} onChange={(e) => setStudentId(e.target.value)} disabled={faceStage !== "idle"} /></div>
            <div><Label>Exam Code</Label><Input placeholder="CS101-2024" value={examCode} onChange={(e) => setExamCode(e.target.value.toUpperCase())} disabled={faceStage !== "idle"} /></div>
          </div>
          <div><Label>Full Name</Label><Input placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} disabled={faceStage !== "idle"} /></div>

          {/* Camera */}
          <div className="relative rounded-xl overflow-hidden bg-slate-800 border border-slate-700" style={{ aspectRatio: "4/3" }}>
            <video ref={videoRef} className={"absolute inset-0 w-full h-full object-cover transition-opacity " + (faceStage === "stream" ? "opacity-100" : "opacity-0")} playsInline muted />
            <canvas ref={canvasRef} className="hidden" />
            {faceStage !== "stream" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                {faceStage === "idle" && <><div className="text-5xl"></div><p className="text-slate-500 text-sm">Camera preview</p></>}
                {faceStage === "capturing" && <p className="text-indigo-400 animate-pulse">Capturing</p>}
                {faceStage === "saving" && <><div className="w-7 h-7 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /><p className="text-indigo-400 text-sm">Registering</p></>}
              </div>
            )}
          </div>

          {err && <p className="text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{err}</p>}
          {success && <p className="text-green-400 text-xs bg-green-500/10 border border-green-500/20 rounded-lg px-3 py-2">{success}</p>}

          {faceStage === "idle" && (
            <button onClick={startCamera} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-semibold transition">
               Start Camera
            </button>
          )}
          {faceStage === "stream" && (
            <button onClick={captureAndRegister} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 text-white text-sm font-semibold transition">
               Capture & Register
            </button>
          )}
        </div>
      </Card>
    </div>
  );
}

//  Submissions Section 
function SubmissionsSection() {
  const [subs, setSubs] = useState<AdminSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [detail, setDetail] = useState<{ sub: AdminSubmission; responses: StudentResponse[] } | null>(null);
  const [detailBusy, setDetailBusy] = useState(false);

  useEffect(() => {
    api.admin.getSubmissions()
      .then((r) => setSubs(r ?? []))
      .catch((e: unknown) => setErr(e instanceof Error ? e.message : "Failed"))
      .finally(() => setLoading(false));
  }, []);

  const viewDetail = async (sub: AdminSubmission) => {
    setDetailBusy(true);
    try {
      const res = await api.admin.getResponses(sub.studentId, sub.examCode);
      setDetail({ sub, responses: res ?? [] });
    } catch { /* ignore */ } finally { setDetailBusy(false); }
  };

  const handleExport = async (examCode: string) => {
    try {
      const blob = await api.admin.exportExam(examCode);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `${examCode}-submissions.zip`; a.click();
      URL.revokeObjectURL(url);
    } catch { /* ignore */ }
  };

  if (loading) return <div className="flex items-center gap-3"><div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /><span className="text-slate-400 text-sm">Loading</span></div>;
  if (err) return <p className="text-red-400 text-sm">{err}</p>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-white font-semibold">All Submissions ({subs.length})</h3>
      </div>
      {subs.length === 0 ? (
        <Card><p className="text-slate-500 text-sm text-center py-4">No submissions yet.</p></Card>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-700/50">
          <table className="w-full text-sm">
            <thead className="bg-slate-800/80">
              <tr className="text-slate-400 text-xs uppercase">
                {["Student", "Exam", "Submitted At", "Status", "Actions"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {subs.map((s, i) => (
                <tr key={i} className="bg-slate-900/60 hover:bg-slate-800/60 transition">
                  <td className="px-4 py-3 text-white font-medium">{s.studentName ?? s.studentId}</td>
                  <td className="px-4 py-3 text-indigo-400 font-mono text-xs">{s.examCode}</td>
                  <td className="px-4 py-3 text-slate-400">{s.submittedAt ? new Date(s.submittedAt).toLocaleString() : "—"}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 rounded-full text-xs bg-green-500/10 text-green-400 border border-green-500/20">Submitted</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => viewDetail(s)} disabled={detailBusy} className="text-xs px-3 py-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 transition">View</button>
                      <button onClick={() => handleExport(s.examCode)} className="text-xs px-3 py-1.5 rounded-lg bg-slate-700 text-slate-300 hover:bg-slate-600 transition">Export</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail modal */}
      <AnimatePresence>
        {detail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between p-6 border-b border-slate-800">
                <div>
                  <h3 className="text-white font-semibold">{detail.sub.studentName ?? detail.sub.studentId}</h3>
                  <p className="text-slate-500 text-xs font-mono">{detail.sub.examCode}</p>
                </div>
                <button onClick={() => setDetail(null)} className="text-slate-400 hover:text-white text-xl transition"></button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {detail.responses.length === 0 ? (
                  <p className="text-slate-500 text-sm text-center py-8">No responses recorded.</p>
                ) : (
                  detail.responses.map((r, i) => (
                    <div key={i} className="bg-slate-800/60 rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-500 font-mono">Q: {r.questionId}</span>
                        {r.confidence != null && (
                          <span className="text-xs text-slate-500">Confidence: {(r.confidence * 100).toFixed(0)}%</span>
                        )}
                      </div>
                      {r.rawAnswer && <p className="text-slate-400 text-sm"><span className="text-slate-500 text-xs">Raw: </span>{r.rawAnswer}</p>}
                      {r.formattedAnswer && <p className="text-white text-sm"><span className="text-slate-500 text-xs">Formatted: </span>{r.formattedAnswer}</p>}
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

//  Dashboard Stats 
function DashboardSection({ adminId }: { adminId: string }) {
  const [subs, setSubs] = useState<AdminSubmission[]>([]);
  useEffect(() => {
    api.admin.getSubmissions().then((r) => setSubs(r ?? [])).catch(() => {});
  }, []);

  const stats = [
    { label: "Total Submissions", value: subs.length, icon: "", color: "indigo" },
    { label: "Unique Exams", value: new Set(subs.map((s) => s.examCode)).size, icon: "", color: "purple" },
    { label: "Unique Students", value: new Set(subs.map((s) => s.studentId)).size, icon: "", color: "pink" },
    { label: "Admin ID", value: adminId.slice(0, 8) + "", icon: "", color: "amber" },
  ];

  const colorMap: Record<string, string> = {
    indigo: "bg-indigo-500/20 border-indigo-500/30 text-indigo-400",
    purple: "bg-purple-500/20 border-purple-500/30 text-purple-400",
    pink: "bg-pink-500/20 border-pink-500/30 text-pink-400",
    amber: "bg-amber-500/20 border-amber-500/30 text-amber-400",
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center text-xl mb-3 ${colorMap[s.color]}`}>{s.icon}</div>
            <p className="text-2xl font-bold text-white">{s.value}</p>
            <p className="text-slate-500 text-xs mt-0.5">{s.label}</p>
          </Card>
        ))}
      </div>
      {subs.length > 0 && (
        <Card>
          <h3 className="text-white font-semibold mb-4">Recent Activity</h3>
          <div className="space-y-2">
            {subs.slice(-5).reverse().map((s, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-slate-800 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-sm"></div>
                  <div>
                    <p className="text-white text-sm font-medium">{s.studentName ?? s.studentId}</p>
                    <p className="text-slate-500 text-xs font-mono">{s.examCode}</p>
                  </div>
                </div>
                <span className="text-xs text-slate-500">{s.submittedAt ? new Date(s.submittedAt).toLocaleDateString() : ""}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

//  Main AdminPortal 
export default function AdminPortal() {
  const navigate = useNavigate();
  const { adminId, loginAdmin, logout } = useSession();
  const [section, setSection] = useState<Section>("dashboard");

  if (!adminId) {
    return <AdminLoginGate onSuccess={(id) => loginAdmin(id)} />;
  }

  const navItems: { id: Section; label: string; icon: string }[] = [
    { id: "dashboard", label: "Dashboard", icon: "" },
    { id: "exams", label: "Manage Exams", icon: "" },
    { id: "students", label: "Register Students", icon: "" },
    { id: "submissions", label: "Submissions", icon: "" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800/60 flex flex-col bg-slate-900/50">
        <div className="p-5 border-b border-slate-800/60 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-base shadow"></div>
          <div>
            <p className="text-white font-semibold text-sm">MindKraft</p>
            <p className="text-slate-500 text-xs">Admin Portal</p>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setSection(item.id)}
              className={
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all " +
                (section === item.id
                  ? "bg-indigo-600/20 border border-indigo-500/30 text-white font-medium"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-white")
              }
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800/60 space-y-2">
          <p className="text-slate-600 text-xs px-1 truncate">ID: {adminId}</p>
          <button
            onClick={() => { logout(); navigate("/login"); }}
            className="w-full py-2 rounded-lg bg-slate-800 text-slate-400 hover:bg-red-500/10 hover:text-red-400 text-sm transition"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={section}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <h2 className="text-2xl font-bold text-white mb-6">
              {navItems.find((n) => n.id === section)?.icon}{" "}
              {navItems.find((n) => n.id === section)?.label}
            </h2>
            {section === "dashboard" && <DashboardSection adminId={adminId} />}
            {section === "exams" && <ExamsSection />}
            {section === "students" && <StudentsSection />}
            {section === "submissions" && <SubmissionsSection />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
