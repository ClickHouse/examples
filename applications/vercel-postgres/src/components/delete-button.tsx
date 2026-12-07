"use client";

import { useEffect, useState } from "react";
import { PendingButton } from "@/components/pending-button";

const confirmWindowMs = 5_000;

type DeleteButtonProps = { title: string };

export function DeleteButton({ title }: DeleteButtonProps) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), confirmWindowMs);
    return () => clearTimeout(timer);
  }, [armed]);

  return (
    <>
      <PendingButton
        className={armed ? "delete confirm" : "delete"}
        label={armed ? `Confirm delete “${title}”` : `Delete “${title}”`}
        onClick={(event) => {
          // The second click of a double-click must not confirm.
          if (armed && event.detail < 2) return;
          // Changing the type mid-click would submit, so the first click is cancelled instead.
          event.preventDefault();
          setArmed(true);
        }}
      >
        {armed ? "Confirm delete" : "Delete"}
      </PendingButton>
      <span role="status" className="visually-hidden">
        {armed ? `Press again to delete “${title}”.` : ""}
      </span>
    </>
  );
}
