"use client";

import { useFormStatus } from "react-dom";

type PendingButtonProps = {
  className?: string;
  label?: string;
  children?: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
};

export function PendingButton({
  className,
  label,
  children,
  onClick,
}: PendingButtonProps) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={className}
      aria-label={label}
      aria-busy={pending}
      disabled={pending}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
