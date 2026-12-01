
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "../lib/supabase";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleResetRequest(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setSuccess(false);
    setLoading(true);

    try {
      const { error: resetError } =
        await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });

      if (resetError) {
        throw resetError;
      }

      setSuccess(true);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to send the password reset email. Please try again."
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

          {/* NSESERESO DISTRICT LOGO */}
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
            Forgot Password?
          </h1>

          <p className="mt-3 text-sm leading-6 text-blue-200">
            Don&apos;t worry. Enter your registered email address and we&apos;ll send
            you instructions to reset your password.
          </p>
        </div>

        {/* Form */}
        <div className="p-8 md:p-10">
          <form onSubmit={handleResetRequest} className="space-y-6">

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-bold text-slate-700"
              >
                Registered Email Address
              </label>

              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-base text-slate-900 outline-none transition focus:border-yellow-500 focus:ring-4 focus:ring-yellow-100"
              />
            </div>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {/* Success */}
            {success && (
              <div
                role="status"
                className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-6 text-green-800"
              >
                <p className="font-bold">
                  Check your email!
                </p>

                <p className="mt-1">
                  If an account exists for that email address, a password
                  reset link will be sent. Please check your inbox and spam
                  folder.
                </p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-yellow-500 px-6 py-4 font-extrabold text-blue-950 shadow-md transition hover:-translate-y-0.5 hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-950 border-t-transparent" />
                  Sending...
                </>
              ) : (
                "Send Reset Link"
              )}
            </button>
          </form>

          {/* Back to Login */}
          <div className="mt-8 border-t border-slate-100 pt-6 text-center">
            <Link
              href="/login"
              className="font-extrabold text-yellow-600 transition hover:text-blue-950"
            >
              ← Back to Login
            </Link>
          </div>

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
