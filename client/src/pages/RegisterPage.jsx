import { Navigate } from "react-router-dom";
import { RegisterForm } from "../components/auth/RegisterForm.jsx";
import { useAuth } from "../hooks/useAuth.js";

export const RegisterPage = () => {
  const { user } = useAuth();
  if (user) return <Navigate to="/" replace />;

  return (
    <main className="auth-page">
      <RegisterForm />
    </main>
  );
};
