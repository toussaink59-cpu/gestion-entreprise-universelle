"use client";

import { useFormStatus } from "react-dom";
import { AUTH_PRIMARY_ACTION_CLASS } from "@/components/auth/auth-styles";

export function AuthSubmitButton({
  label,
  pendingLabel = "Processing…",
}: {
  label: string;
  pendingLabel?: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      className={AUTH_PRIMARY_ACTION_CLASS}
    >
      {pending ? pendingLabel : label}
    </button>
  );
}