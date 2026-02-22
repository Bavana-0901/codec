import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function LoginFaceID() {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsAuthenticated(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      const timer = setTimeout(() => {
        navigate("/dashboard");
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 text-white">
      <motion.div
        className="rounded-xl border border-slate-700 bg-slate-800 p-8 text-center"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div
          className="mb-4 text-4xl"
          animate={{ scale: isAuthenticated ? 1.2 : 1 }}
          transition={{ duration: 0.5 }}
        >
          👤
        </motion.div>
        <h2 className="text-2xl font-semibold">Login with Face ID</h2>
        <p className="mt-3 text-sm text-slate-300">
          {isAuthenticated ? "✓ Authentication successful!" : "Biometric authentication in progress..."}
        </p>
        {!isAuthenticated && (
          <motion.div
            className="mt-4 flex justify-center gap-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="h-2 w-2 rounded-full bg-indigo-500"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 1, delay: i * 0.2, repeat: Infinity }}
              />
            ))}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
