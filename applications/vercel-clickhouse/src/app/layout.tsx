import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClickHouseLogo } from "@/components/clickhouse-logo";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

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
    <html lang="en" className={inter.className}>
      <body>
        <main>
          <ClickHouseLogo />
          {children}
          <footer>
            <a href="https://clickhouse.com/docs">Docs</a>
            <a href="https://clickhouse.com/slack">Community Slack</a>
            <a href="https://github.com/ClickHouse/examples/tree/main/applications/vercel-clickhouse">
              GitHub
            </a>
          </footer>
        </main>
      </body>
    </html>
  );
}
