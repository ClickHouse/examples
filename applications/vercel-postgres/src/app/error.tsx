"use client";

export default function ErrorBoundary({
  error,
  retry,
}: {
  error: Error;
  retry: () => void;
}) {
  return (
    <>
      <h1>Postgres request failed</h1>
      <p>{error.message}</p>
      <p>
        The Postgres service may be waking up from idle. Check that{" "}
        <code>DATABASE_URL</code> is correct, then try again.
      </p>
      <button type="button" onClick={() => retry()}>
        Try again
      </button>
    </>
  );
}
