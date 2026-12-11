import { FormEvent, useEffect, useState } from "react";
import { getProfile, updateProfile } from "@/features/profile/api/profileApi";
import { ApiError } from "@/shared/api/client";
import { useAuth } from "@/shared/auth/AuthProvider";
import { FormError, TextField } from "@/shared/components/TextField";

const PHONE_PATTERN = /^01\d{9}$/;

export function ProfilePage() {
  const { token, user, setUser, logout } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    getProfile(token)
      .then((freshUser) => {
        if (cancelled) return;
        setUser(freshUser);
        setName(freshUser.name);
        setPhone(freshUser.phone);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (error instanceof ApiError && error.status === 401) {
          logout();
          return;
        }
        if (error instanceof ApiError) {
          setMessage(error.message);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [token, setUser, logout]);

  if (!user || !token) return null;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setMessage("");
    setSaved("");

    const localErrors: Record<string, string> = {};
    if (name.trim().length < 2) {
      localErrors.name = "Name must be at least 2 characters.";
    }
    if (!PHONE_PATTERN.test(phone.trim())) {
      localErrors.phone = "Phone must be 11 digits and start with 01.";
    }
    setFieldErrors(localErrors);
    if (Object.keys(localErrors).length) return;

    setSubmitting(true);
    try {
      const updated = await updateProfile(token, { name: name.trim(), phone: phone.trim() });
      setUser(updated);
      setName(updated.name);
      setPhone(updated.phone);
      setSaved("Profile saved. Only your name and phone were changed.");
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 401) {
          logout();
          return;
        }
        setFieldErrors(error.fieldErrors ?? {});
        setMessage(error.message);
      } else {
        setMessage("Could not reach the server.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="rounded-3xl bg-pine p-8 text-paper">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-moss">Your account</p>
        <h1 className="mt-3 font-display text-4xl">{user.name}</h1>
        <dl className="mt-8 space-y-4 text-sm">
          <div>
            <dt className="text-paper/60">Email</dt>
            <dd>{user.email}</dd>
          </div>
          <div>
            <dt className="text-paper/60">Student ID</dt>
            <dd>{user.studentId}</dd>
          </div>
          <div>
            <dt className="text-paper/60">Phone</dt>
            <dd>{user.phone || "Not added yet"}</dd>
          </div>
          <div>
            <dt className="text-paper/60">Role</dt>
            <dd className="capitalize">{user.role}</dd>
          </div>
        </dl>
      </div>
      <form className="rounded-3xl border border-line bg-white p-8 shadow-card" onSubmit={onSubmit}>
        <h2 className="font-display text-3xl">Edit profile</h2>
        <p className="mt-2 text-sm text-ink/60">You can change your own name and phone. Email, student ID, and role stay fixed.</p>
        <div className="mt-6 space-y-4">
          <TextField id="profile-name" label="Name" value={name} onChange={setName} error={fieldErrors.name} />
          <TextField id="profile-phone" label="Phone" value={phone} onChange={setPhone} error={fieldErrors.phone} hint="11 digits, starting with 01. Example: 01712345678" />
          {saved && <p className="rounded-2xl bg-moss px-4 py-3 text-sm text-pine">{saved}</p>}
          <FormError message={message} />
          <button type="submit" disabled={submitting} className="rounded-full bg-brass px-5 py-3 font-semibold text-white disabled:opacity-60">
            {submitting ? "Saving..." : "Save profile"}
          </button>
        </div>
      </form>
    </section>
  );
}
