
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";

export default function Register() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    dateOfBirth: "",
    gender: "",
    branch: "",
    ministry: "",
    address: "",
    reason: "",
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { error: signupError } = await supabase.auth.signUp({
        email: formData.email.trim(),
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName.trim(),
            phone: formData.phone,
            date_of_birth: formData.dateOfBirth || null,
            gender: formData.gender,
            preferred_branch: formData.branch,
            ministry: formData.ministry,
            address: formData.address,
            reason_for_joining: formData.reason,
          },
        },
      });

      if (signupError) {
        throw signupError;
      }

      setSubmitted(true);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-yellow-500 focus:ring-2 focus:ring-yellow-100";

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      {/* Hero Section */}
      <section className="bg-blue-950 px-6 py-20 text-center text-white">
        <p className="font-semibold uppercase tracking-widest text-yellow-400">
          Become Part of Our Family
        </p>

        <h1 className="mt-4 text-4xl font-extrabold md:text-6xl">
          Membership Registration
        </h1>

        <p className="mx-auto mt-6 max-w-2xl leading-8 text-blue-100">
          We are excited that you want to join our church family.
          Please complete the form below to get started.
        </p>
      </section>

      {/* Registration Form */}
      <section className="mx-auto max-w-4xl px-6 py-16">
        {submitted ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-lg">
            <div className="text-5xl text-green-600">✓</div>

            <h2 className="mt-5 text-2xl font-bold text-blue-950">
              Registration Successful!
            </h2>

            <p className="mt-4 leading-7 text-slate-600">
              Thank you for registering with ChurchConnect.
              Your member account is approved automatically. Please check your
              email for a confirmation link if email confirmation is enabled.
            </p>

            <p className="mt-4 text-sm text-slate-500">
              Once your email is confirmed, if required, you can sign in without
              waiting for administrator approval.
            </p>

            <Link
              href="/"
              className="mt-8 inline-block rounded-lg bg-blue-950 px-6 py-3 font-bold text-white transition hover:bg-yellow-500 hover:text-blue-950"
            >
              Return to Homepage
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-8 rounded-2xl bg-white p-8 shadow-lg md:p-12"
          >
            {/* Personal Information */}
            <div>
              <h2 className="text-2xl font-bold text-blue-950">
                Personal Information
              </h2>

              <p className="mt-2 text-slate-500">
                Please provide your personal details.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Full Name */}
              <div>
                <label className="mb-2 block font-semibold">
                  Full Name *
                </label>

                <input
                  required
                  name="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className={inputClass}
                />
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block font-semibold">
                  Email Address *
                </label>

                <input
                  required
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  className={inputClass}
                />
              </div>

              {/* Phone */}
              <div>
                <label className="mb-2 block font-semibold">
                  Phone Number *
                </label>

                <input
                  required
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                  className={inputClass}
                />
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block font-semibold">
                  Password *
                </label>

                <input
                  required
                  name="password"
                  type="password"
                  minLength={8}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  className={inputClass}
                />
              </div>

              {/* Confirm Password */}
              <div>
                <label className="mb-2 block font-semibold">
                  Confirm Password *
                </label>

                <input
                  required
                  name="confirmPassword"
                  type="password"
                  minLength={8}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  className={inputClass}
                />
              </div>

              {/* Date of Birth */}
              <div>
                <label className="mb-2 block font-semibold">
                  Date of Birth
                </label>

                <input
                  name="dateOfBirth"
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              {/* Gender */}
              <div>
                <label className="mb-2 block font-semibold">
                  Gender
                </label>

                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Prefer not to say">
                    Prefer not to say
                  </option>
                </select>
              </div>

              {/* Church Branch */}
              <div>
                <label className="mb-2 block font-semibold">
                  Preferred Church Branch *
                </label>

                <input
                  required
                  name="branch"
                  type="text"
                  value={formData.branch}
                  onChange={handleChange}
                  placeholder="Enter your preferred branch"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Ministry */}
            <div>
              <label className="mb-2 block font-semibold">
                Preferred Ministry
              </label>

              <select
                name="ministry"
                value={formData.ministry}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">Select a ministry</option>
                <option value="Youth Ministry">Youth Ministry</option>
                <option value="Women's Ministry">Women&apos;s Ministry</option>
                <option value="Men's Ministry">Men&apos;s Ministry</option>
                <option value="Children's Ministry">
                  Children&apos;s Ministry
                </option>
                <option value="Worship Ministry">Worship Ministry</option>
                <option value="Evangelism Ministry">
                  Evangelism Ministry
                </option>
                <option value="Not sure yet">Not sure yet</option>
              </select>
            </div>

            {/* Residential Address */}
            <div>
              <label className="mb-2 block font-semibold">
                Residential Address
              </label>

              <textarea
                name="address"
                rows={3}
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter your residential address"
                className={inputClass}
              />
            </div>

            {/* Reason for Joining */}
            <div>
              <label className="mb-2 block font-semibold">
                Why would you like to join our church?
              </label>

              <textarea
                name="reason"
                rows={4}
                value={formData.reason}
                onChange={handleChange}
                placeholder="Tell us a little about yourself..."
                className={inputClass}
              />
            </div>

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-yellow-500 px-8 py-4 font-bold text-blue-950 transition duration-300 hover:scale-[1.02] hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Registering..." : "Submit Registration"}
            </button>

            <p className="text-center text-sm text-slate-500">
              New member accounts are approved automatically. Email
              confirmation may still be required before you can sign in.
            </p>
          </form>
        )}
      </section>
    </main>
  );
}
