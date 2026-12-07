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

  return (
    <button
      type="submit"
      className={armed ? "delete confirm" : "delete"}
      aria-busy={pending}
      disabled={pending}
      onClick={(event) => {
        if (armed) return;
        // Changing the type mid-click would submit, so the first click is cancelled instead.
        event.preventDefault();
        setArmed(true);
      }}
    >
      {armed ? "Confirm delete" : "Delete"}
    </button>
  );
}
