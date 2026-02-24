import { motion, AnimatePresence } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/bridge";
import { useSession } from "../context/SessionContext";

type Tab = "admin" | "student";

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={
        "w-full rounded-lg bg-slate-800 border border-slate-600 text-white placeholder-slate-400 " +
        "px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition " +
        (props.className ?? "")
      }
    />
  );
}

export default function LoginFaceID() {
  const navigate = useNavigate();
  const { loginAdmin, loginStudent } = useSession();
  const [tab, setTab] = useState<Tab>("student");

  //  Admin Login State 
  const [adminUser, setAdminUser] = useState("");
  const [adminPass, setAdminPass] = useState("");
  const [adminBusy, setAdminBusy] = useState(false);
  const [adminErr, setAdminErr] = useState("");

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminUser.trim() || !adminPass.trim()) {
      setAdminErr("Enter username and password.");
      return;
    }
    setAdminBusy(true);
    setAdminErr("");
    try {
      const res = await api.admin.login(adminUser.trim(), adminPass);
      loginAdmin(res.adminId);
      navigate("/admin");
    } catch (err: unknown) {
      setAdminErr(err instanceof Error ? err.message : "Login failed");
    } finally {
      setAdminBusy(false);
    }
  };

  //  Student Face-ID State 
  const [examCode, setExamCode] = useState("");
  const [faceStage, setFaceStage] = useState<"idle" | "stream" | "capturing" | "verifying">("idle");
  const [faceErr, setFaceErr] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = useCallback(async () => {
    if (!examCode.trim()) { setFaceErr("Enter your exam code first."); return; }
    setFaceErr("");
    setFaceStage("stream");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch {
      setFaceErr("Camera access denied. Please allow camera permission.");
      setFaceStage("idle");
    }
  }, [examCode]);

  const captureAndVerify = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setFaceStage("capturing");
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")!.drawImage(video, 0, 0);
    (video.srcObject as MediaStream)?.getTracks().forEach((t) => t.stop());
    setFaceStage("verifying");
    canvas.toBlob(async (blob) => {
      if (!blob) { setFaceErr("Failed to capture image."); setFaceStage("idle"); return; }
      const fd = new FormData();
      fd.append("image", blob, "face.jpg");
      fd.append("examCode", examCode.trim());
      fd.append("liveDescriptor", "");
      try {
        const res = await api.student.verifyFace(fd);
        loginStudent(res.studentId, res.studentName, examCode.trim());
        navigate("/dashboard");
      } catch (err: unknown) {
        setFaceErr(err instanceof Error ? err.message : "Face verification failed.");
        setFaceStage("idle");
      }
    }, "image/jpeg", 0.9);
  }, [examCode, loginStudent, navigate]);

  useEffect(() => {
    return () => {
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (tab === "admin") {
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
      }
      setFaceStage("idle");
      setFaceErr("");
    }
  }, [tab]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center p-4">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/3 w-80 h-80 bg-pink-600/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 mb-4 shadow-lg shadow-indigo-500/30">
            <span className="text-2xl"></span>
          </div>
          <h1 className="text-3xl font-bold text-white">MindKraft</h1>
          <p className="text-slate-400 mt-1 text-sm">Intelligent Examination System</p>
        </div>

        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-8 shadow-2xl">
          <div className="flex bg-slate-800/60 rounded-xl p-1 mb-8">
            {(["student", "admin"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={
                  "flex-1 py-2.5 rounded-lg text-sm font-medium transition-all " +
                  (tab === t
                    ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md"
                    : "text-slate-400 hover:text-white")
                }
              >
                {t === "student" ? " Student" : " Admin"}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {tab === "admin" ? (
              <motion.form
                key="admin"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                onSubmit={handleAdminLogin}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Username</label>
                  <Input type="text" placeholder="admin" value={adminUser} onChange={(e) => setAdminUser(e.target.value)} autoComplete="username" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Password</label>
                  <Input type="password" placeholder="" value={adminPass} onChange={(e) => setAdminPass(e.target.value)} autoComplete="current-password" />
                </div>
                {adminErr && (
                  <p className="text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{adminErr}</p>
                )}
                <button
                  type="submit"
                  disabled={adminBusy}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm transition-all disabled:opacity-60 shadow-lg shadow-indigo-500/20 mt-2"
                >
                  {adminBusy ? "Signing in" : "Sign In as Admin"}
                </button>
              </motion.form>
            ) : (
              <motion.div
                key="student"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Exam Code</label>
                  <Input
                    type="text"
                    placeholder="e.g. CS101-2024"
                    value={examCode}
                    onChange={(e) => setExamCode(e.target.value.toUpperCase())}
                    disabled={faceStage !== "idle"}
                  />
                </div>

                <div className="relative rounded-xl overflow-hidden bg-slate-800 border border-slate-700" style={{ aspectRatio: "4/3" }}>
                  <video
                    ref={videoRef}
                    className={"absolute inset-0 w-full h-full object-cover transition-opacity " + (faceStage === "stream" ? "opacity-100" : "opacity-0")}
                    playsInline
                    muted
                  />
                  <canvas ref={canvasRef} className="hidden" />

                  {faceStage !== "stream" && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                      {faceStage === "idle" && (
                        <>
                          <div className="w-20 h-20 rounded-full bg-slate-700 flex items-center justify-center text-4xl"></div>
                          <p className="text-slate-400 text-sm">Position face in frame</p>
                        </>
                      )}
                      {faceStage === "capturing" && <p className="text-indigo-400 text-sm animate-pulse">Capturing</p>}
                      {faceStage === "verifying" && (
                        <>
                          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                          <p className="text-indigo-400 text-sm">Verifying identity</p>
                        </>
                      )}
                    </div>
                  )}

                  {faceStage === "stream" && (
                    <div className="absolute inset-0 pointer-events-none">
                      <div className="absolute inset-8 border-2 border-indigo-400/60 rounded-xl" />
                      <div className="absolute top-8 left-8 w-6 h-6 border-t-2 border-l-2 border-indigo-400 rounded-tl-lg" />
                      <div className="absolute top-8 right-8 w-6 h-6 border-t-2 border-r-2 border-indigo-400 rounded-tr-lg" />
                      <div className="absolute bottom-8 left-8 w-6 h-6 border-b-2 border-l-2 border-indigo-400 rounded-bl-lg" />
                      <div className="absolute bottom-8 right-8 w-6 h-6 border-b-2 border-r-2 border-indigo-400 rounded-br-lg" />
                    </div>
                  )}
                </div>

                {faceErr && (
                  <p className="text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{faceErr}</p>
                )}
                {faceStage === "idle" && (
                  <button onClick={startCamera} className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm transition-all shadow-lg shadow-indigo-500/20">
                    Start Camera
                  </button>
                )}
                {faceStage === "stream" && (
                  <button onClick={captureAndVerify} className="w-full py-3 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-semibold text-sm transition-all shadow-lg shadow-green-500/20">
                     Capture &amp; Verify
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <p className="text-center text-slate-600 text-xs mt-6">MindKraft IVR Examination Platform  v1.0</p>
      </motion.div>
    </div>
  );
}
