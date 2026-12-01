import { Navigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import { Spinner } from "../common/Spinner.jsx";

export const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="full-center">
        <Spinner size={34} label="Restoring session..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};
