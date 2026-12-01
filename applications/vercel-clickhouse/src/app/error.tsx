"use client";

export default function ErrorBoundary({ retry }: { retry: () => void }) {
  return (
    <>
      <h1>ClickHouse request failed</h1>
      <p>
        The ClickHouse service may be waking up from idle. Check that the
        connection values are correct, then try again.
      </p>
      <button type="button" onClick={() => retry()}>
        Try again
      </button>
    </>
  );
}
