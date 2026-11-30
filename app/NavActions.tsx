
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "./lib/supabase";

export default function NavActions() {
  const router = useRouter();

  const [loggedIn, setLoggedIn] = useState(false);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [role, setRole] = useState("member");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      const { data } = await supabase.auth.getSession();

      if (mounted) {
        setLoggedIn(!!data.session);
        setAuthLoaded(true);
      }
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setLoggedIn(!!session);
        setAuthLoaded(true);

        if (!session) {
          setRole("member");
        }
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    async function loadRole() {
      if (!loggedIn) {
        setRole("member");
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const { data, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (mounted && !error && data) {
        setRole(data.role);
      }
    }

    if (authLoaded) {
      loadRole();
    }

    return () => {
      mounted = false;
    };
  }, [loggedIn, authLoaded]);

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    setOpen(false);
    router.push("/");
    router.refresh();
  }

  const dashboardLink =
    role === "admin" || role === "super_admin"
      ? "/admin"
      : "/dashboard";

  const links = [
  { name: "Home", href: "/#home" },
  { name: "About", href: "/#about" },
  { name: "Ministries", href: "/#ministries" },
  { name: "Gallery", href: "/gallery" },
  { name: "Contact", href: "/#contact" },
];

  return (
    <>
      {/* Desktop Navigation Actions */}
      <div className="hidden items-center gap-3 md:flex">
        {authLoaded &&
          (loggedIn ? (
            <>
              <Link
                href={dashboardLink}
                className="rounded-lg bg-blue-950 px-5 py-3 font-semibold text-white transition hover:bg-yellow-500 hover:text-blue-950"
              >
                Dashboard
              </Link>

              <button
                onClick={handleLogout}
                className="rounded-lg bg-red-600 px-5 py-3 font-semibold text-white transition hover:scale-105 hover:bg-red-700"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg border border-blue-950 px-5 py-3 font-semibold text-blue-950 transition hover:bg-blue-950 hover:text-white"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="rounded-lg bg-blue-950 px-5 py-3 font-semibold text-white transition hover:scale-105 hover:bg-yellow-500 hover:text-blue-950"
              >
                Join Us
              </Link>
            </>
          ))}
      </div>

      {/* Mobile Navigation */}
      <div className="relative md:hidden">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          className="rounded-lg px-5 py-4 font-semibold text-blue-950 transition duration-200 hover:bg-blue-950/90 hover:text-yellow-400"
        >
          {open ? "✕" : "☰"}
        </button>

        {open && (
          <div className="absolute right-0 top-16 z-50 w-64 overflow-hidden rounded-xl border border-white/30 bg-white/75 shadow-2xl backdrop-blur-xl animate-[fadeInUp_0.25s_ease-out]">
            <div className="flex flex-col p-3">
              {links.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-5 py-4 font-semibold text-blue-950 transition duration-200 hover:bg-blue-950 hover:text-yellow-400"
                >
                  {link.name}
                </Link>
              ))}

              {authLoaded &&
                (loggedIn ? (
                  <>
                    <Link
                      href={dashboardLink}
                      onClick={() => setOpen(false)}
                      className="rounded-lg px-5 py-4 font-semibold text-blue-950 transition hover:bg-blue-950 hover:text-yellow-400"
                    >
                      Dashboard
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="rounded-lg px-5 py-4 text-left font-semibold text-red-600 transition hover:bg-red-600 hover:text-white"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setOpen(false)}
                      className="rounded-lg px-5 py-4 font-semibold text-blue-950 transition hover:bg-blue-950 hover:text-yellow-400"
                    >
                      Login
                    </Link>

                    <Link
                      href="/register"
                      onClick={() => setOpen(false)}
                      className="rounded-lg px-5 py-4 font-semibold text-blue-950 transition hover:bg-blue-950 hover:text-yellow-400"
                    >
                      Join Us
                    </Link>
                  </>
                ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
