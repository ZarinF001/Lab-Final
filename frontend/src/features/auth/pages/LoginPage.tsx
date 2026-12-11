import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "@/features/auth/components/AuthLayout";
import { ApiError } from "@/shared/api/client";
import { useAuth } from "@/shared/auth/AuthProvider";
import { FormError, TextField } from "@/shared/components/TextField";
import { homePath } from "@/shared/types/user";

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    setFieldErrors({});
    setSubmitting(true);
    try {
      const user = await login({ email, password });
      navigate(homePath(user.role), { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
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
    <AuthLayout
      title="Sign in"
      subtitle="Use your email and password. The session token expires after 30 minutes."
      footer={<span>New student? <Link className="font-semibold text-pine" to="/signup">Create an account</Link></span>}
    >
      <form className="space-y-4" onSubmit={onSubmit}>
        <TextField id="email" label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} error={fieldErrors.email} />
        <TextField id="password" label="Password" type="password" autoComplete="current-password" value={password} onChange={setPassword} error={fieldErrors.password} />
        <FormError message={message} />
        <button type="submit" disabled={submitting} className="w-full rounded-full bg-pine px-4 py-3 font-semibold text-paper disabled:opacity-60">
          {submitting ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </AuthLayout>
  );
}
