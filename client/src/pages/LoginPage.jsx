import { Navigate } from "react-router-dom";
import { LoginForm } from "../components/auth/LoginForm.jsx";
import { useAuth } from "../hooks/useAuth.js";

export const LoginPage = () => {
  const { user } = useAuth();
  if (user) return <Navigate to="/" replace />;

  return (
    <main className="auth-page">
      <LoginForm />
    </main>
  );
};
