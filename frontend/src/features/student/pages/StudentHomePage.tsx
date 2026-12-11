import { Link } from "react-router-dom";
import { useAuth } from "@/shared/auth/AuthProvider";

export function StudentHomePage() {
  const { user } = useAuth();
  if (!user) return null;
  const phoneReady = /^01\d{9}$/.test(user.phone);

  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brass">Student home</p>
        <h1 className="mt-2 font-display text-5xl">Hello, {user.name.split(" ")[0]}.</h1>
        <p className="mt-3 max-w-2xl text-ink/70">This session belongs to your student account. Warden tools are not in this menu, and opening that desk directly is refused.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Fact label="Student ID" value={user.studentId} />
        <Fact label="Email" value={user.email} />
        <Fact label="Phone" value={phoneReady ? user.phone : "Not added yet"} />
      </div>
      {!phoneReady && (
        <div className="rounded-3xl border border-line bg-white p-6">
          <h2 className="font-display text-2xl">Add your phone number</h2>
          <p className="mt-2 text-sm text-ink/70">Profile updates accept a name and an 11-digit phone that starts with 01.</p>
          <Link to="/profile" className="mt-4 inline-block rounded-full bg-pine px-5 py-3 text-sm font-semibold text-paper">Open profile</Link>
        </div>
      )}
    </section>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <article className="rounded-3xl border border-line bg-white p-5 shadow-card">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/45">{label}</p>
      <p className="mt-2 break-words font-semibold">{value}</p>
    </article>
  );
}
