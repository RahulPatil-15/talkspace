import { Navigate, Route, Routes } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Toaster } from "sonner";
import { useAuth } from "../features/auth/AuthContext";
import AuthPage from "../features/auth/AuthPage";
import ChatPage from "../features/chat/ChatPage";
import ProfilePage from "../features/profile/ProfilePage";

export default function App() {
  const { authUser, checking } = useAuth();

  if (checking) {
    return (
      <div className="grid h-dvh place-items-center">
        <Loader2 className="size-8 animate-spin text-accent" aria-label="Loading" />
      </div>
    );
  }

  const privatePage = (page) => (authUser ? page : <Navigate to="/login" replace />);
  const guestPage = (page) => (authUser ? <Navigate to="/" replace /> : page);

  return (
    <>
      <Toaster theme="dark" richColors position="top-center" />
      <Routes>
        <Route path="/" element={privatePage(<ChatPage />)} />
        <Route path="/profile" element={privatePage(<ProfilePage />)} />
        <Route path="/login" element={guestPage(<AuthPage key="login" mode="login" />)} />
        <Route path="/signup" element={guestPage(<AuthPage key="signup" mode="signup" />)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
