"use client";

import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";

const confirmWindowMs = 5_000;

export function DeleteButton() {
  const [armed, setArmed] = useState(false);
  const { pending } = useFormStatus();

  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), confirmWindowMs);
    return () => clearTimeout(timer);
  }, [armed]);

  if (!armed) {
    return (
      <button type="button" className="delete" onClick={() => setArmed(true)}>
        Delete
      </button>
    );
  }
  return (
    <button
      type="submit"
      className="delete confirm"
      aria-busy={pending}
      disabled={pending}
    >
      Confirm delete
    </button>
  );
}
