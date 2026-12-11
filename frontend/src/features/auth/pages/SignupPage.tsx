import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "@/features/auth/components/AuthLayout";
import { ApiError } from "@/shared/api/client";
import { useAuth } from "@/shared/auth/AuthProvider";
import { FormError, TextField } from "@/shared/components/TextField";

export function SignupPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    const localErrors: Record<string, string> = {};
    if (name.trim().length < 2) localErrors.name = "Name must be at least 2 characters.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) localErrors.email = "Enter a valid email address.";
    if (!/^[A-Za-z0-9-]{4,20}$/.test(studentId.trim())) localErrors.studentId = "Student ID must be 4 to 20 letters, numbers, or hyphens.";
    if (password.length < 8) localErrors.password = "Password must be at least 8 characters.";
    if (password !== confirmPassword) localErrors.confirmPassword = "Passwords do not match.";
    setFieldErrors(localErrors);
    if (Object.keys(localErrors).length) return;

    setSubmitting(true);
    try {
      await register({ name, email, studentId, password });
      navigate("/student", { replace: true });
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
      title="Create a student account"
      subtitle="Registration is for students. Warden accounts are issued by the seed script."
      footer={<span>Already registered? <Link className="font-semibold text-pine" to="/login">Sign in</Link></span>}
    >
      <form className="space-y-4" onSubmit={onSubmit}>
        <TextField id="name" label="Full name" autoComplete="name" value={name} onChange={setName} error={fieldErrors.name} />
        <TextField id="email" label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} error={fieldErrors.email} />
        <TextField id="studentId" label="Student ID" autoComplete="off" value={studentId} onChange={setStudentId} error={fieldErrors.studentId} hint="Must be unique." />
        <TextField id="password" label="Password" type="password" autoComplete="new-password" value={password} onChange={setPassword} error={fieldErrors.password} hint="At least 8 characters. Stored as a hash." />
        <TextField id="confirmPassword" label="Confirm password" type="password" autoComplete="new-password" value={confirmPassword} onChange={setConfirmPassword} error={fieldErrors.confirmPassword} />
        <FormError message={message} />
        <button type="submit" disabled={submitting} className="w-full rounded-full bg-pine px-4 py-3 font-semibold text-paper disabled:opacity-60">
          {submitting ? "Creating account..." : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}
