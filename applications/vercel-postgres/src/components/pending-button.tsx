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
      // aria-disabled, not disabled: a disabled button drops keyboard focus to the page.
      aria-disabled={pending}
      onClick={(event) => {
        if (pending) {
          event.preventDefault();
          return;
        }
        if (onClick) {
          onClick(event);
        }
      }}
    >
      {children}
    </button>
  );
}
