import Link from "next/link";

import { SiteFooter } from "@/components/SiteFooter";

export default function NotFound() {
  return (
    <>
      <main style={{ maxWidth: 480, margin: "0 auto", padding: "96px 16px 24px", textAlign: "center", display: "grid", gap: 12 }}>
        <p style={{ fontSize: 56, fontWeight: 800, color: "var(--subtle)" }}>404</p>
        <h1 style={{ fontSize: 22 }}>This card isn’t available</h1>
        <p style={{ color: "var(--muted)" }}>The link may be wrong, or the owner made the card private or deleted it.</p>
        <Link href="/" style={{ color: "var(--link)", fontWeight: 600, marginTop: 8 }}>
          Go to Postoria
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
