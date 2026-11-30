import { Navigate, Outlet } from "react-router";
import { getToken, isTokenValid, removeToken } from "@/utils/auth";

const ProtectedRoute = () => {
  const isAuthenticated = !!getToken() && isTokenValid();
  if (!isAuthenticated) removeToken();
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
