
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import NavActions from "./NavActions";
import "./globals.css";
import PublicNavbar from "./PublicNavbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ChurchConnect | Faith, Fellowship, Community",
  description:
    "Welcome to ChurchConnect. Connect, worship, serve and grow together.",
};

function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
      <nav className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 md:px-6">
        <Link href="/#home" className="group">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-950 text-lg font-black text-yellow-400 shadow-md">
              ✝
            </div>

            <div className="leading-none">
              <h1 className="text-base font-extrabold tracking-tight text-blue-950 md:text-lg">
                <span className="text-blue-600 transition group-hover:text-yellow-500">
                  C.O.P
                </span>
                <span className="ml-1 text-green-500 transition group-hover:text-yellow-500">
                  NSESERESO
                </span>
                <span className="ml-1 text-yellow-500 transition group-hover:text-yellow-500">
                  DISTRICT
                </span>
              </h1>

              <p className="mt-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                <span className="h-px w-3 bg-yellow-500"></span>
                Win Souls Populate Heaven
                <span className="h-px w-3 bg-yellow-500"></span>
              </p>
            </div>
          </div>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <Link
            href="/#home"
            className="font-semibold text-blue-950 transition hover:text-yellow-600"
          >
            Home
          </Link>

          <Link
            href="/#about"
            className="font-semibold text-blue-950 transition hover:text-yellow-600"
          >
            About
          </Link>

          <Link
            href="/#ministries"
            className="font-semibold text-blue-950 transition hover:text-yellow-600"
          >
            Ministries
          </Link>

          <Link
            href="/#contact"
            className="font-semibold text-blue-950 transition hover:text-yellow-600"
          >
            Contact
          </Link>
        </div>

        <NavActions />
      </nav>
    </header>
  );
}

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
    <Suspense fallback={null}>
      <PublicNavbar>
        <Navbar />
      </PublicNavbar>
    </Suspense>

        {children}
      </body>
    </html>
  );
}
