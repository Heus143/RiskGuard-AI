
import { Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";


export default function Protected({ children }) {
  const { user, loading } = useAuth();


  // Show loading while checking authentication
  if (loading) {
    return (
      <div className="loading">
        Loading RiskGuard AI...
      </div>
    );
  }


  // Redirect unauthenticated users
  if (!user) {
    return <Navigate to="/login" replace />;
  }


  // Render protected content
  return children;
}
