"use client";

import { useFormStatus } from "react-dom";

type PendingButtonProps = {
  className?: string;
  label?: string;
  children?: React.ReactNode;
};

export function PendingButton({
  className,
  label,
  children,
}: PendingButtonProps) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={className}
      aria-label={label}
      aria-busy={pending}
      disabled={pending}
    >
      {children}
    </button>
  );
}
