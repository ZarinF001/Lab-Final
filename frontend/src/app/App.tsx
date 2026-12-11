import { Navigate, Route, Routes } from "react-router-dom";
import { LoginPage } from "@/features/auth/pages/LoginPage";
import { SignupPage } from "@/features/auth/pages/SignupPage";
import { ProfilePage } from "@/features/profile/pages/ProfilePage";
import { StudentHomePage } from "@/features/student/pages/StudentHomePage";
import { WardenHomePage } from "@/features/warden/pages/WardenHomePage";
import { GuestRoute, ProtectedRoute, RoleRoute } from "@/shared/components/RouteGuards";
import { useAuth } from "@/shared/auth/AuthProvider";
import { homePath } from "@/shared/types/user";

export function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<ProfilePage />} />
        <Route element={<RoleRoute role="student" />}>
          <Route path="/student" element={<StudentHomePage />} />
        </Route>
        <Route element={<RoleRoute role="warden" />}>
          <Route path="/warden" element={<WardenHomePage />} />
        </Route>
      </Route>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={homePath(user.role)} replace />;
}
