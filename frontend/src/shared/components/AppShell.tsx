import { NavLink } from "react-router-dom";
import { useAuth } from "@/shared/auth/AuthProvider";
import { homePath } from "@/shared/types/user";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-4 py-2 text-sm font-semibold ${isActive ? "bg-pine text-paper" : "text-ink/70 hover:bg-moss"}`;

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-line bg-paper/90">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brass">DIU hostel</p>
            <p className="font-display text-2xl">Room allocation</p>
          </div>
          <nav className="flex items-center gap-2">
            <NavLink to={homePath(user.role)} className={linkClass} end>Home</NavLink>
            <NavLink to="/profile" className={linkClass}>Profile</NavLink>
            {user.role === "warden" && <NavLink to="/warden" className={linkClass}>Warden desk</NavLink>}
          </nav>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold">{user.name}</p>
              <p className="text-xs uppercase tracking-wide text-ink/50">{user.role}</p>
            </div>
            <button type="button" onClick={logout} className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:bg-white">
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8">{children}</main>
    </div>
  );
}
