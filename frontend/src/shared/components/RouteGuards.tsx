import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/shared/auth/AuthProvider";
import type { Role } from "@/shared/types/user";
import { AppShell } from "@/shared/components/AppShell";

export function ProtectedRoute() {
  const { token, user, loading } = useAuth();
  if (loading) return <StatusScreen label="Checking your session" />;
  if (!token || !user) return <Navigate to="/login" replace />;
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}

export function RoleRoute({ role }: { role: Role }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <ForbiddenPage blockedRole={role} actualRole={user.role} />;
  return <Outlet />;
}

export function GuestRoute() {
  const { user, loading } = useAuth();
  if (loading) return <StatusScreen label="Checking your session" />;
  if (user) return <Navigate to={user.role === "warden" ? "/warden" : "/student"} replace />;
  return <Outlet />;
}

function StatusScreen({ label }: { label: string }) {
  return (
    <div className="grid min-h-screen place-items-center bg-paper text-ink">
      <p className="font-display text-2xl">{label}</p>
    </div>
  );
}

function ForbiddenPage({ blockedRole, actualRole }: { blockedRole: Role; actualRole: Role }) {
  const studentBlocked = actualRole === "student" && blockedRole === "warden";
  return (
    <section className="mx-auto max-w-xl rounded-3xl border border-line bg-white p-8 shadow-card">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brass">Access blocked</p>
      <h1 className="mt-3 font-display text-4xl text-ink">
        {studentBlocked ? "Warden pages are blocked for students." : "This page is outside your role."}
      </h1>
      <p className="mt-4 text-ink/70">
        {studentBlocked
          ? "Your student session can open your own profile only. The warden desk stays closed."
          : "Sign in with the account that owns this page."}
      </p>
    </section>
  );
}
