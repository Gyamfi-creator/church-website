"use client";

import { useState } from "react";
import { supabase } from "../lib/supabase";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError) {
        throw loginError;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Login failed. Please check your details and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 via-white to-yellow-50 px-4 py-12">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl">

        {/* Header */}
        <div className="bg-blue-950 px-8 py-10 text-center">

          {/* C.O.P Nsesereso District Logo */}
          <div className="mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-white p-1 shadow-lg">
            <Image
              src="/images/nsesereso-district-logo.png"
              alt="The Church of Pentecost Nsesereso District logo"
              width={96}
              height={96}
              priority
              className="h-full w-full rounded-full object-contain"
            />
          </div>

          <p className="mt-5 text-sm font-bold uppercase tracking-[0.25em] text-yellow-400">
            ChurchConnect
          </p>

          <h1 className="mt-3 text-3xl font-extrabold text-white">
            Welcome Back
          </h1>

          <p className="mt-3 text-sm text-blue-200">
            Sign in to access your member dashboard.
          </p>
        </div>

        {/* Login Form */}
        <div className="p-8 md:p-10">
          <form onSubmit={handleLogin} className="space-y-6">

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-bold text-slate-700"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-base text-slate-900 placeholder:text-slate-400 outline-none transition-all duration-200 focus:border-yellow-500 focus:ring-4 focus:ring-yellow-100"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-bold text-slate-700"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 pr-20 text-base text-slate-900 placeholder:text-slate-400 outline-none transition-all duration-200 focus:border-yellow-500 focus:ring-4 focus:ring-yellow-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-blue-950 transition hover:text-yellow-600"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              {/* Forgot Password Link */}
              <div className="mt-3 text-right">
                <Link
                  href="/forgot-password"
                  className="text-sm font-bold text-yellow-600 transition hover:text-blue-950 hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                <p className="font-bold">
                  Login unsuccessful
                </p>

                <p className="mt-1">
                  {error}
                </p>
              </div>
            )}

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-yellow-500 px-6 py-4 font-extrabold text-blue-950 shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-yellow-400 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-950 border-t-transparent" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Register Link */}
          <div className="mt-8 border-t border-slate-100 pt-6 text-center">
            <p className="text-sm text-slate-600">
              Don&apos;t have an account?
            </p>

            <Link
              href="/register"
              className="mt-2 inline-block font-extrabold text-yellow-600 transition hover:text-blue-950"
            >
              Create an Account →
            </Link>
          </div>

          {/* Homepage Link */}
          <div className="mt-5 text-center">
            <Link
              href="/"
              className="text-sm font-medium text-slate-500 transition hover:text-blue-950"
            >
              ← Back to Homepage
            </Link>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-4 text-center">
          <p className="text-xs text-slate-500">
            © 2026 ChurchConnect. All rights reserved.
          </p>
        </div>
      </div>
    </main>
  );
}