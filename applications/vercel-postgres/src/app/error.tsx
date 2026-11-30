"use client";

export default function ErrorBoundary({ retry }: { retry: () => void }) {
  return (
    <>
      <h1>Postgres request failed</h1>
      <p>
        The Postgres service may still be starting. A new service takes a few
        minutes. Check that <code>DATABASE_URL</code> is correct, then try
        again.
      </p>
      <button type="button" onClick={() => retry()}>
        Try again
      </button>
    </>
  );
}
