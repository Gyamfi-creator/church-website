
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import ChurchLoader from "../../ChurchLoader";
import { supabase } from "../../lib/supabase";

type Applicant = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  membership_id: string | null;
  branch: string | null;
  ministry: string | null;
  approval_status: string;
};

export default function MemberApprovals() {
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadApplicants = useCallback(async () => {
    const { data, error: fetchError } = await supabase
      .from("profiles")
      .select(
        "id, full_name, email, phone, membership_id, branch, ministry, approval_status"
      )
      .eq("approval_status", "pending")
      .order("full_name", { ascending: true });

    if (fetchError) {
      setError(fetchError.message);
      setApplicants([]);
    } else {
      setError("");
      setApplicants((data || []) as Applicant[]);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    void supabase.auth
      .getUser()
      .then(async ({ data: { user }, error: userError }) => {
        if (userError || !user) {
          setError("Please log in to access this page.");
          setLoading(false);
          return;
        }

        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        if (
          profileError ||
          !profile ||
          !["admin", "super_admin"].includes(profile.role)
        ) {
          setError("You are not authorized to access this page.");
          setLoading(false);
          return;
        }

        await loadApplicants();
      })
      .catch((requestError: unknown) => {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to verify your account."
        );
        setLoading(false);
      });
  }, [loadApplicants]);

  async function updateApproval(
    applicant: Applicant,
    newStatus: "approved" | "rejected"
  ) {
    const action = newStatus === "approved" ? "approve" : "reject";

    if (
      !window.confirm(
        `Are you sure you want to ${action} ${applicant.full_name}'s application?`
      )
    ) {
      return;
    }

    setProcessingId(applicant.id);
    setError("");
    setMessage("");

    const { error: updateError } = await supabase.rpc(
      "set_member_approval_status",
      {
        target_user_id: applicant.id,
        new_status: newStatus,
      }
    );

    if (updateError) {
      setError(updateError.message);
      setProcessingId(null);
      return;
    }

    setApplicants((current) =>
      current.filter((member) => member.id !== applicant.id)
    );

    setMessage(
      `${applicant.full_name}'s application has been ${newStatus}.`
    );

    setProcessingId(null);
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Membership Approvals
            </h1>
            <p className="mt-2 text-gray-600">
              Review and manage new membership applications.
            </p>
          </div>

          <Link
            href="/admin"
            className="rounded-lg bg-gray-200 px-5 py-2.5 font-medium text-gray-700 transition hover:bg-gray-300"
          >
            Back to Dashboard
          </Link>
        </div>

        <div className="mb-6 rounded-xl bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Pending Applications
          </p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {applicants.length}
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-6 rounded-lg bg-green-100 p-4 text-green-700">
            {message}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl bg-white shadow-sm">
            <ChurchLoader label="Loading applications..." />
          </div>
        ) : !error && applicants.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-gray-800">
              No Pending Applications
            </h2>
            <p className="mt-2 text-gray-500">
              New membership applications will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {applicants.map((applicant) => (
              <div
                key={applicant.id}
                className="rounded-xl bg-white p-6 shadow-sm"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <h2 className="text-xl font-bold text-gray-900">
                    {applicant.full_name}
                  </h2>

                  <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800">
                    Pending
                  </span>
                </div>

                <div className="space-y-2 text-sm text-gray-600">
                  <p>
                    <strong>Email:</strong> {applicant.email}
                  </p>
                  <p>
                    <strong>Phone:</strong> {applicant.phone || "Not provided"}
                  </p>
                  <p>
                    <strong>Membership ID:</strong>{" "}
                    {applicant.membership_id || "Not assigned"}
                  </p>
                  <p>
                    <strong>Branch:</strong> {applicant.branch || "Not provided"}
                  </p>
                  <p>
                    <strong>Ministry:</strong>{" "}
                    {applicant.ministry || "Not provided"}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    onClick={() => updateApproval(applicant, "approved")}
                    disabled={processingId !== null}
                    className="rounded-lg bg-green-600 px-5 py-2.5 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {processingId === applicant.id
                      ? "Processing..."
                      : "Approve"}
                  </button>

                  <button
                    onClick={() => updateApproval(applicant, "rejected")}
                    disabled={processingId !== null}
                    className="rounded-lg bg-red-600 px-5 py-2.5 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
