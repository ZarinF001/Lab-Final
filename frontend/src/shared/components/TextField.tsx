export function TextField({
  id,
  label,
  type = "text",
  value,
  onChange,
  error,
  autoComplete,
  hint
}: {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  autoComplete?: string;
  hint?: string;
}) {
  return (
    <label className="block" htmlFor={id}>
      <span className="mb-2 block text-sm font-semibold">{label}</span>
      <input
        id={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-line bg-white px-4 py-3 outline-none ring-pine/30 focus:ring-4"
      />
      {hint && !error && <span className="mt-2 block text-xs text-ink/50">{hint}</span>}
      {error && <span className="mt-2 block text-sm text-rose-700">{error}</span>}
    </label>
  );
}

export function FormError({ message }: { message: string }) {
  if (!message) return null;
  return <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-800">{message}</p>;
}
