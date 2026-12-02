"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

const navigationItems = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/members", label: "Members" },
  { href: "/admin/events", label: "Events" },
  { href: "/admin/attendance", label: "Attendance" },
  { href: "/admin/contributions", label: "Contributions" },
  { href: "/admin/gallery", label: "Gallery" },
];

export default function AdminNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  async function handleSignOut() {
    setSigningOut(true);
    setSignOutError("");

    const { error } = await supabase.auth.signOut();
    if (error) {
      setSignOutError(error.message);
      setSigningOut(false);
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  function renderLinks(mobile = false) {
    return navigationItems.map(({ href, label }) => {
      const active =
        pathname === href ||
        (href !== "/admin" && pathname.startsWith(`${href}/`));
      return (
        <Link
          key={href}
          href={href}
          aria-current={active ? "page" : undefined}
          className={
            mobile
              ? `shrink-0 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-blue-950 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-blue-950"
                }`
              : `rounded-lg px-4 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-blue-950 text-white"
                    : "text-slate-600 hover:bg-blue-50 hover:text-blue-950"
                }`
          }
        >
          {label}
        </Link>
      );
    });
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white px-4 py-3 md:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-extrabold text-blue-950">
              ChurchConnect
            </p>
            <p className="text-xs font-medium text-slate-500">
              Administrator Portal
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="shrink-0 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {signingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
        <nav
          aria-label="Administrator navigation"
          className="mt-3 flex flex-wrap gap-2"
        >
          {renderLinks(true)}
        </nav>
        {signOutError && (
          <p role="alert" className="mt-2 text-sm text-red-700">
            Could not sign out: {signOutError}
          </p>
        )}
      </header>

      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white px-4 py-6 md:flex">
        <div className="px-3">
          <p className="text-lg font-extrabold tracking-tight text-blue-950">
            ChurchConnect
          </p>
          <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-slate-500">
            Administrator Portal
          </p>
        </div>

        <nav
          aria-label="Administrator navigation"
          className="mt-8 flex flex-1 flex-col gap-2"
        >
          {renderLinks()}
        </nav>

        {signOutError && (
          <p role="alert" className="mb-3 text-sm text-red-700">
            Could not sign out: {signOutError}
          </p>
        )}
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="rounded-lg border border-slate-300 px-4 py-3 text-left text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {signingOut ? "Signing out..." : "Sign out"}
        </button>
      </aside>
    </>
  );
}
