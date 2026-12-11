import { Link } from "react-router-dom";

export function AuthLayout({
  title,
  subtitle,
  children,
  footer
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen bg-paper lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-pine text-paper lg:flex lg:flex-col lg:justify-between lg:p-14">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-moss">SE331 · Fall 2026</p>
          <h1 className="mt-6 max-w-md font-display text-6xl leading-none">The hostel desk, with a real account.</h1>
        </div>
        <div className="max-w-sm text-sm leading-6 text-paper/80">
          <p>Students register themselves. The warden account comes from the seed script.</p>
          <p className="mt-3">A login token lasts 30 minutes, and a student cannot open the warden desk.</p>
        </div>
        <div className="pointer-events-none absolute -right-16 bottom-10 h-56 w-56 rounded-full border border-white/15" />
      </section>
      <section className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">
          <Link to="/login" className="text-xs font-semibold uppercase tracking-[0.18em] text-brass">DIU hostel</Link>
          <h2 className="mt-3 font-display text-4xl">{title}</h2>
          <p className="mt-2 text-sm text-ink/60">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-6 text-sm text-ink/70">{footer}</div>
        </div>
      </section>
    </div>
  );
}
