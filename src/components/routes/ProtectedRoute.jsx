import { useEffect, useRef } from "react";
import { useAuthStore } from "../../store/authStore";
import { Navigate } from "react-router-dom";
import toast from "react-hot-toast";

// eslint-disable-next-line react/prop-types
export const ProtectedRoute = ({ children }) => {
  const { user } = useAuthStore();
  const firstRender = useRef(true);
  useEffect(() => {
    if (!user && firstRender.current) {
      toast.error("Please login before proceeding");
      firstRender.current = false;
    }
  }, [user]);

  if (!user) return <Navigate to="/login" replace />;

  // User exists → allow access
  return children;
};
