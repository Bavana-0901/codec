import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import SplashScreen from "./pages/SplashScreen";
import LoginFaceID from "./pages/LoginFaceID";
import Dashboard from "./pages/Dashboard";
import ExamInterface from "./pages/ExamInterface";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SplashScreen />} />
        <Route path="/login" element={<LoginFaceID />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/exam" element={<ExamInterface />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
