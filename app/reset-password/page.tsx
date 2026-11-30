"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ResetPassword() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [checkingLink, setCheckingLink] = useState(true);
  const [recoveryReady, setRecoveryReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      if (event === "PASSWORD_RECOVERY" && session) {
        setRecoveryReady(true);
        setCheckingLink(false);
      }
    });

    async function checkRecoverySession() {
      const { data, error: sessionError } =
        await supabase.auth.getSession();

      if (!mounted) return;

      if (sessionError) {
        setError("Unable to verify your reset link. Please request another one.");
        setRecoveryReady(false);
      } else if (data.session) {
        setRecoveryReady(true);
      } else {
        setRecoveryReady(false);
      }

      setCheckingLink(false);
    }

    checkRecoverySession();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handlePasswordUpdate(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (password.length < 8) {
      setError("Your new password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) {
        throw updateError;
      }

      setSuccess(true);
      setPassword("");
      setConfirmPassword("");

      await supabase.auth.signOut();

      setTimeout(() => {
        router.replace("/login");
      }, 2500);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update your password. Please try again."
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
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-yellow-500 text-3xl shadow-lg">
            ✝
          </div>

          <p className="mt-5 text-sm font-bold uppercase tracking-[0.25em] text-yellow-400">
            ChurchConnect
          </p>

          <h1 className="mt-3 text-3xl font-extrabold text-white">
            Reset Password
          </h1>

          <p className="mt-3 text-sm leading-6 text-blue-200">
            Create a new password for your ChurchConnect account.
          </p>
        </div>

        <div className="p-8 md:p-10">

          {checkingLink ? (
            <div className="py-8 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-yellow-500 border-t-transparent" />
              <p className="mt-4 text-sm text-slate-600">
                Verifying your password reset link...
              </p>
            </div>
          ) : success ? (
            <div
              role="status"
              className="rounded-xl border border-green-200 bg-green-50 p-5 text-center text-green-800"
            >
              <div className="text-3xl">✓</div>
              <h2 className="mt-2 font-extrabold">
                Password Updated Successfully!
              </h2>
              <p className="mt-2 text-sm leading-6">
                Your password has been changed. You will be redirected to
                the login page shortly.
              </p>
            </div>
          ) : !recoveryReady ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center">
              <h2 className="font-extrabold text-red-800">
                Reset Link Invalid or Expired
              </h2>

              <p className="mt-2 text-sm leading-6 text-red-700">
                Your password reset link may have expired or already been
                used. Please request a new password reset email.
              </p>

              {error && (
                <p className="mt-3 text-sm text-red-700">{error}</p>
              )}

              <Link
                href="/forgot-password"
                className="mt-5 inline-block rounded-xl bg-yellow-500 px-5 py-3 font-bold text-blue-950 transition hover:bg-yellow-400"
              >
                Request a New Reset Link
              </Link>
            </div>
          ) : (
            <form onSubmit={handlePasswordUpdate} className="space-y-6">

              {/* New Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  New Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your new password"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 pr-20 text-base text-slate-900 outline-none transition focus:border-yellow-500 focus:ring-4 focus:ring-yellow-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-blue-950 hover:text-yellow-600"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Use at least 8 characters.
                </p>
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Confirm New Password
                </label>

                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Enter your new password again"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 pr-20 text-base text-slate-900 outline-none transition focus:border-yellow-500 focus:ring-4 focus:ring-yellow-100"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-blue-950 hover:text-yellow-600"
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>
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

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-yellow-500 px-6 py-4 font-extrabold text-blue-950 shadow-md transition hover:-translate-y-0.5 hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Updating Password..." : "Update Password"}
              </button>
            </form>
          )}

          <div className="mt-8 border-t border-slate-100 pt-6 text-center">
            <Link
              href="/login"
              className="text-sm font-bold text-yellow-600 transition hover:text-blue-950"
            >
              ← Back to Login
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