import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { ClickHouseLogo } from "@/components/clickhouse-logo";
import { githubUrl } from "@/lib/links";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Vercel + ClickHouse Postgres",
  description: "A Next.js todo list on ClickHouse Managed Postgres.",
};

export const viewport: Viewport = {
  themeColor: "#0f0f0f",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.className}>
      <body>
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        <div className="page">
          <header>
            <ClickHouseLogo />
          </header>
          <main id="content">{children}</main>
          <footer>
            <a href="https://clickhouse.com/docs">Docs</a>
            <a href="https://clickhouse.com/slack">Community Slack</a>
            <a href={githubUrl}>GitHub</a>
          </footer>
        </div>
      </body>
    </html>
  );
}
