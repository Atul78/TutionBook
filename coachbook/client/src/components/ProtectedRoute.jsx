import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

// Login ke bina andar ke pages nahi khulenge
export default function ProtectedRoute() {
  const { token, loading } = useSelector((s) => s.auth);
  const { t } = useTranslation();

  if (!token) return <Navigate to="/login" replace />;
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-slate-500">
        {t("common.loading")}
      </div>
    );
  }
  return <Outlet />;
}
