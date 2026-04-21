import Link from "next/link";

export function Wordmark() {
  return (
    <Link
      href="/"
      aria-label="Finding Your Voice — home"
      className="fyv-wordmark"
      style={{
        position: "fixed",
        top: 28,
        left: 48,
        zIndex: 50,
        fontFamily: "var(--fyv-font-sans)",
        fontWeight: 500,
        fontSize: 17,
        color: "var(--fyv-fg)",
        textDecoration: "none",
      }}
    >
      finding your <span className="fyv-highlight">voice</span>
    </Link>
  );
}
