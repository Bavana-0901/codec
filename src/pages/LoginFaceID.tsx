import { useNavigate } from "react-router-dom";
import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ── Mountain SVG component ── */
const MountainSilhouette = () => (
  <svg
    className="fixed bottom-0 left-0 w-full pointer-events-none z-[1]"
    viewBox="0 0 1440 320"
    preserveAspectRatio="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M0,320 L0,215 L60,195 L130,170 L200,185 L270,155 L340,130 L410,150 L480,125 L540,100 L600,120 L660,145 L720,118 L780,95 L840,115 L900,140 L960,110 L1020,130 L1080,155 L1140,135 L1200,160 L1260,185 L1320,200 L1380,215 L1440,205 L1440,320 Z"
      fill="#1a1428"
      opacity="0.65"
    />
    <path
      d="M0,320 L0,265 L80,240 L160,255 L210,220 L280,200 L330,215 L390,190 L450,170 L510,185 L560,160 L620,175 L680,155 L740,170 L800,185 L860,165 L920,180 L980,200 L1030,185 L1090,210 L1150,225 L1210,240 L1280,255 L1360,265 L1440,260 L1440,320 Z"
      fill="#110e1c"
      opacity="0.85"
    />
    <path d="M0,320 L0,290 L1440,290 L1440,320 Z" fill="#0d0b17" />
  </svg>
);

/* ── Login mode tabs ── */
type LoginMode = "credentials" | "faceid";

export default function LoginFaceID() {
  const navigate = useNavigate();

  const [mode, setMode] = useState<LoginMode>("credentials");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Face-ID states
  const [faceScanning, setFaceScanning] = useState(false);
  const [faceAuth, setFaceAuth] = useState(false);

  /* ── Credential login handler ── */
  const handleCredentialLogin = useCallback(() => {
    setError("");
    if (!username.trim() || !password.trim()) {
      setError("Please fill in all fields");
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setSuccess(true);
      setTimeout(() => navigate("/dashboard"), 1200);
    }, 1400);
  }, [username, password, navigate]);

  /* ── Face-ID login handler ── */
  const handleFaceLogin = useCallback(() => {
    setFaceScanning(true);
    setFaceAuth(false);
    setTimeout(() => {
      setFaceAuth(true);
      setFaceScanning(false);
      setTimeout(() => navigate("/dashboard"), 1200);
    }, 2500);
  }, [navigate]);

  /* ── Enter-key shortcut ── */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" && mode === "credentials") handleCredentialLogin();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleCredentialLogin, mode]);

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden">
      {/* Sky gradient background */}
      <div
        className="fixed inset-0 z-0"
        style={{
          background:
            "linear-gradient(180deg, #1a1a2e 0%, #16213e 18%, #2d1b3d 36%, #3d2145 50%, #5a3060 62%, #7a4070 72%, #9a556e 80%, #b8756a 88%, #c98060 94%, #8a6050 100%)",
        }}
      />

      {/* Mountains */}
      <MountainSilhouette />

      {/* Back link */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        onClick={() => navigate("/")}
        className="fixed left-5 top-5 z-10 flex items-center gap-1.5 text-sm text-white/55 hover:text-white/90 transition-colors"
      >
        <span>←</span> Back
      </motion.button>

      {/* ---------- Card ---------- */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex w-full max-w-[360px] flex-col items-center px-4"
      >
        {/* Logo */}
        <motion.div
          whileHover={{ scale: 1.06 }}
          className="mb-8 flex h-[70px] w-[70px] items-center justify-center rounded-full border-2 border-white/75 transition-colors hover:border-white"
        >
          <span className="select-none text-3xl font-light text-white tracking-tight">M</span>
        </motion.div>

        {/* Mode Tabs */}
        <div className="mb-6 flex w-full rounded-full bg-white/10 backdrop-blur-sm p-1">
          {(["credentials", "faceid"] as const).map((m) => (
            <button
              key={m}
              onClick={() => {
                setMode(m);
                setError("");
                setSuccess(false);
                setFaceAuth(false);
                setFaceScanning(false);
              }}
              className={`flex-1 rounded-full py-2 text-sm font-medium transition-all ${
                mode === m
                  ? "bg-white/20 text-white shadow-sm"
                  : "text-white/50 hover:text-white/80"
              }`}
            >
              {m === "credentials" ? "🔑  Login" : "👤  Face ID"}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* ── Credentials Form ── */}
          {mode === "credentials" && (
            <motion.div
              key="cred"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.25 }}
              className="w-full space-y-3"
            >
              {/* Username */}
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/45 text-sm">
                  👤
                </span>
                <input
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  className="w-full rounded-full border-none bg-white/12 py-3.5 pl-10 pr-4 text-sm text-white/90 placeholder-white/45 backdrop-blur-md outline-none transition-all focus:bg-white/18 focus:ring-2 focus:ring-pink-400/50"
                  style={{ caretColor: "#ff6b8a" }}
                />
              </div>

              {/* Password */}
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/45 text-sm">
                  🔒
                </span>
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  className="w-full rounded-full border-none bg-white/12 py-3.5 pl-10 pr-4 text-sm text-white/90 placeholder-white/45 backdrop-blur-md outline-none transition-all focus:bg-white/18 focus:ring-2 focus:ring-pink-400/50"
                  style={{ caretColor: "#ff6b8a" }}
                />
              </div>

              {/* Error message */}
              <AnimatePresence>
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-center text-xs text-red-400"
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>

              {/* Login button */}
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ y: 0 }}
                disabled={isLoading}
                onClick={handleCredentialLogin}
                className="mt-2 w-full rounded-full py-3.5 text-sm font-semibold uppercase tracking-wider text-white shadow-lg transition-all disabled:opacity-70"
                style={{
                  background: success
                    ? "linear-gradient(90deg, #27ae60, #2ecc71)"
                    : "linear-gradient(90deg, #e8436e 0%, #f0637a 50%, #e8436e 100%)",
                  backgroundSize: "200% auto",
                  boxShadow: success
                    ? "0 4px 20px rgba(39,174,96,0.45)"
                    : "0 4px 20px rgba(232,67,110,0.45)",
                }}
              >
                {isLoading ? "Logging in…" : success ? "✓ Welcome!" : "Log In"}
              </motion.button>

              {/* Forgot password */}
              <p className="pt-2 text-center text-xs text-white/40 hover:text-white/75 cursor-pointer transition-colors">
                Lost your password?
              </p>
            </motion.div>
          )}

          {/* ── Face ID Form ── */}
          {mode === "faceid" && (
            <motion.div
              key="face"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="flex w-full flex-col items-center"
            >
              <motion.div
                animate={{
                  scale: faceAuth ? 1.15 : 1,
                  borderColor: faceAuth
                    ? "rgba(46,204,113,0.8)"
                    : faceScanning
                    ? "rgba(124,110,247,0.8)"
                    : "rgba(255,255,255,0.3)",
                }}
                className="mb-6 flex h-28 w-28 items-center justify-center rounded-full border-2 transition-colors"
              >
                <span className="text-5xl">{faceAuth ? "✅" : "🧑"}</span>
              </motion.div>

              <p className="mb-6 text-center text-sm text-white/70">
                {faceAuth
                  ? "Authentication successful!"
                  : faceScanning
                  ? "Scanning your face…"
                  : "Position your face in front of the camera to authenticate."}
              </p>

              {/* Scanning dots */}
              {faceScanning && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mb-6 flex gap-1.5"
                >
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="h-2 w-2 rounded-full bg-indigo-400"
                      animate={{ scale: [1, 1.4, 1] }}
                      transition={{ duration: 0.8, delay: i * 0.2, repeat: Infinity }}
                    />
                  ))}
                </motion.div>
              )}

              {!faceScanning && !faceAuth && (
                <motion.button
                  whileHover={{ y: -1 }}
                  whileTap={{ y: 0 }}
                  onClick={handleFaceLogin}
                  className="w-full rounded-full py-3.5 text-sm font-semibold uppercase tracking-wider text-white shadow-lg"
                  style={{
                    background: "linear-gradient(90deg, #7c6ef7 0%, #a78bfa 100%)",
                    boxShadow: "0 4px 20px rgba(124,110,247,0.45)",
                  }}
                >
                  Start Face Scan
                </motion.button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
