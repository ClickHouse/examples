import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vercel + ClickHouse Postgres",
  description: "A Next.js page view counter on ClickHouse Managed Postgres.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
