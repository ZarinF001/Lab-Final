import { useEffect, useState } from "react";
import { api, ApiError } from "@/shared/api/client";
import { useAuth } from "@/shared/auth/AuthProvider";
import type { PublicUser } from "@/shared/types/user";

type Overview = {
  title: string;
  message: string;
  warden: PublicUser;
};

export function WardenHomePage() {
  const { token, user } = useAuth();
  const [overview, setOverview] = useState<Overview | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    api<Overview>("/api/warden/overview", {}, token)
      .then((result) => {
        if (!cancelled) setOverview(result);
      })
      .catch((reason: unknown) => {
        if (cancelled) return;
        setError(reason instanceof ApiError ? reason.message : "Could not open the warden desk.");
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <section className="overflow-hidden rounded-3xl bg-ink text-paper">
      <div className="grid gap-8 p-8 md:grid-cols-[1.2fr_0.8fr] md:p-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brass">Warden only</p>
          <h1 className="mt-3 font-display text-5xl">{overview?.title ?? "Warden desk"}</h1>
          <p className="mt-4 max-w-md text-paper/75">{overview?.message ?? "Checking the warden route..."}</p>
          {error && <p className="mt-4 text-sm text-rose-200">{error}</p>}
        </div>
        <div className="rounded-3xl bg-white/10 p-6">
          <p className="text-xs uppercase tracking-[0.16em] text-paper/50">Signed in</p>
          <p className="mt-3 font-display text-3xl">{user?.name}</p>
          <p className="mt-2 text-sm text-paper/70">{user?.email}</p>
          <p className="mt-6 text-sm leading-6 text-paper/75">Student tokens receive HTTP 403 on this route. The page itself is also hidden from the student navigation.</p>
        </div>
      </div>
    </section>
  );
}
