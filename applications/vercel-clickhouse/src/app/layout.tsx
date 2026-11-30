import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vercel + ClickHouse",
  description: "A Next.js page view counter on ClickHouse Cloud.",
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
