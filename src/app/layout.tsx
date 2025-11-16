import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "PennyLane Support Platform",
  description: "Community-driven support hub for PennyLane coding challenges",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-lg font-semibold tracking-tight text-blue-700">
              PennyLane Support
            </Link>
            <nav className="flex items-center gap-6 text-sm">
              <Link href="/challenges" className="hover:text-blue-300">
                Challenges
              </Link>
              <Link href="/support" className="hover:text-blue-300">
                Support Desk
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}


