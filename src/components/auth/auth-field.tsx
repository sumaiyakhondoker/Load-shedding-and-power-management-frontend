import type { AuthFieldProps } from "@/lib/types";

export function AuthField({
  id,
  label,
  type,
  autoComplete,
  placeholder,
  registration,
  error,
  disabled = false,
}: AuthFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-3 block text-[11px] font-bold tracking-[0.04em] text-[#647980]"
      >
        {label}
      </label>
      <input
        {...registration}
        id={id}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className="h-[52px] w-full rounded-[14px] border border-[#dde8e4] bg-white px-[18px] text-sm text-[#17303b] outline-none focus:border-[#147f73] focus:ring-2 focus:ring-[#147f73]/20 disabled:cursor-not-allowed disabled:opacity-60"
      />
      {error && (
        <p id={errorId} className="mt-2 text-xs text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
