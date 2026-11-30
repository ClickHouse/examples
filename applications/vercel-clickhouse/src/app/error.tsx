"use client";

export default function ErrorBoundary({ reset }: { reset: () => void }) {
  return (
    <>
      <h1>Could not reach ClickHouse</h1>
      <p>
        Check that your ClickHouse service is running and that the connection
        values are correct, then try again.
      </p>
      <button type="button" onClick={reset}>
        Try again
      </button>
    </>
  );
}
