import Link from "next/link";

// 开发用首页：列出假数据中的示例名片
export default function Home() {
  return (
    <main style={{ maxWidth: 480, margin: "0 auto", padding: "32px 16px", display: "grid", gap: 12 }}>
      <h1 style={{ fontSize: 22 }}>电子名片 · 开发预览</h1>
      <p style={{ color: "var(--muted)" }}>示例名片（假数据）：</p>
      <Link href="/c/k7Qm2xPa9TzR" style={{ color: "var(--link)" }}>/c/k7Qm2xPa9TzR</Link>
      <Link href="/c/Hs6pR4tKm2Ew" style={{ color: "var(--link)" }}>/c/Hs6pR4tKm2Ew</Link>
      <Link href="/c/Vb3nW8cLq5Ys" style={{ color: "var(--link)" }}>/c/Vb3nW8cLq5Ys（私密名片，应显示 404）</Link>
    </main>
  );
}
