"use client";

export default function Error() {
  return (
    <div
      className="fyv-grid-bg"
      style={{
        minHeight: "100vh",
        display: "grid",
        placeContent: "center",
        textAlign: "center",
        padding: 48,
      }}
    >
      <h1 className="fyv-h1" style={{ margin: 0, marginBottom: 8 }}>
        Something went wrong
      </h1>
      <p style={{ color: "var(--fyv-fg-muted)", margin: 0 }}>
        Please try again in a moment.
      </p>
    </div>
  );
}
