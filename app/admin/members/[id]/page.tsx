
"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import ChurchLoader from "../../../ChurchLoader";
import { supabase } from "../../../lib/supabase";

type Member = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  membership_id: string | null;
  gender: string | null;
  date_of_birth: string | null;
  address: string | null;
  branch: string | null;
  ministry: string | null;
  reason: string | null;
  role: string;
};

type EditableFields = {
  full_name: string;
  email: string;
  phone: string;
  gender: string;
  date_of_birth: string;
  address: string;
  branch: string;
  ministry: string;
  reason: string;
};

function MemberDetailsContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const memberId = params.id;

  const [member, setMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState<EditableFields>({
    full_name: "",
    email: "",
    phone: "",
    gender: "",
    date_of_birth: "",
    address: "",
    branch: "",
    ministry: "",
    reason: "",
  });

  useEffect(() => {
    async function loadMember() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      const { data: adminProfile, error: adminError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (
        adminError ||
        !adminProfile ||
        !["admin", "super_admin"].includes(adminProfile.role)
      ) {
        router.replace("/dashboard");
        return;
      }

      const { data, error: memberError } = await supabase
        .from("profiles")
        .select(
          "id, full_name, email, phone, membership_id, gender, date_of_birth, address, branch, ministry, reason, role"
        )
        .eq("id", memberId)
        .single();

      if (memberError || !data) {
        setError("Unable to load this member's details.");
        setLoading(false);
        return;
      }

      const loadedMember = data as Member;

      setMember(loadedMember);

      setFormData({
        full_name: loadedMember.full_name || "",
        email: loadedMember.email || "",
        phone: loadedMember.phone || "",
        gender: loadedMember.gender || "",
        date_of_birth: loadedMember.date_of_birth || "",
        address: loadedMember.address || "",
        branch: loadedMember.branch || "",
        ministry: loadedMember.ministry || "",
        reason: loadedMember.reason || "",
      });

      setLoading(false);
    }

    if (memberId) {
      loadMember();
    }
  }, [memberId, router]);

  function handleChange(field: keyof EditableFields, value: string) {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function deleteMember() {
    if (!member) return;

    const confirmed = window.confirm(
      `Permanently delete ${member.full_name}'s account? This removes their sign-in and permanently deletes their profile, attendance, contributions, and prayer requests. This action cannot be undone.`
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");

    const { error: deleteError } = await supabase.rpc(
      "delete_member_account",
      { target_user_id: member.id }
    );

    if (deleteError) {
      setError("Unable to delete member: " + deleteError.message);
      setSaving(false);
      return;
    }

    router.replace("/admin/members");
    router.refresh();
  }

  function cancelEditing() {
    if (!member) return;

    setFormData({
      full_name: member.full_name || "",
      email: member.email || "",
      phone: member.phone || "",
      gender: member.gender || "",
      date_of_birth: member.date_of_birth || "",
      address: member.address || "",
      branch: member.branch || "",
      ministry: member.ministry || "",
      reason: member.reason || "",
    });

    setEditing(false);
    setError("");
  }

  async function saveChanges() {
    if (!member) return;

    setSaving(true);
    setError("");

    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        full_name: formData.full_name,
        email: formData.email,
        phone: formData.phone || null,
        gender: formData.gender || null,
        date_of_birth: formData.date_of_birth || null,
        address: formData.address || null,
        branch: formData.branch || null,
        ministry: formData.ministry || null,
        reason: formData.reason || null,
      })
      .eq("id", member.id);

    if (updateError) {
      setError("Unable to save changes: " + updateError.message);
      setSaving(false);
      return;
    }

    setMember({
      ...member,
      ...formData,
    });

    setEditing(false);
    setSaving(false);
  }

  const inputClass =
    "mt-2 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-950 focus:ring-2 focus:ring-blue-950/20";

  if (loading) {
    return (
      <ChurchLoader fullScreen label="Loading member details..." />
    );
  }

  if (error && !member) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <p className="text-red-600">{error}</p>

        <Link
          href="/admin/members"
          className="mt-5 inline-block font-semibold text-blue-950 hover:underline"
        >
          ← Back to Members
        </Link>
      </div>
    );
  }

  if (!member) {
    return null;
  }

  const details = [
    { label: "Full Name", value: member.full_name },
    { label: "Membership ID", value: member.membership_id },
    { label: "Email Address", value: member.email },
    { label: "Phone Number", value: member.phone },
    { label: "Gender", value: member.gender },
    { label: "Date of Birth", value: member.date_of_birth },
    { label: "Branch", value: member.branch },
    { label: "Ministry", value: member.ministry },
    { label: "Address", value: member.address },
    { label: "Reason for Joining", value: member.reason },
    { label: "Account Role", value: member.role },
  ];

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/admin/members"
          className="mb-6 inline-block font-semibold text-blue-950 hover:underline"
        >
          ← Back to Members
        </Link>

        <div className="rounded-xl bg-white p-6 shadow sm:p-8">
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Member Details
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Complete information about this church member.
              </p>
            </div>

          {!editing && (
  <div className="flex flex-wrap gap-3">
    <button
      type="button"
      onClick={() => setEditing(true)}
      className="rounded-lg bg-blue-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
    >
      Edit Member
    </button>

    <button
      type="button"
      onClick={deleteMember}
      disabled={saving}
      className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
    >
      Delete Member
    </button>
  </div>
)}

          </div>

          {error && (
            <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {editing ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveChanges();
              }}
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Full Name
                  </label>
                  <input
                    required
                    value={formData.full_name}
                    onChange={(e) =>
                      handleChange("full_name", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Phone Number
                  </label>
                  <input
                    value={formData.phone}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Gender
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) => handleChange("gender", e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={formData.date_of_birth}
                    onChange={(e) =>
                      handleChange("date_of_birth", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Branch
                  </label>
                  <input
                    value={formData.branch}
                    onChange={(e) => handleChange("branch", e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Ministry
                  </label>
                  <input
                    value={formData.ministry}
                    onChange={(e) => handleChange("ministry", e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700">
                    Address
                  </label>
                  <input
                    value={formData.address}
                    onChange={(e) => handleChange("address", e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-sm font-semibold text-gray-700">
                    Reason for Joining
                  </label>
                  <textarea
                    rows={3}
                    value={formData.reason}
                    onChange={(e) => handleChange("reason", e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  onClick={cancelEditing}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              {details.map((item) => (
                <div key={item.label}>
                  <p className="text-sm font-medium text-gray-500">
                    {item.label}
                  </p>

                  <p className="mt-1 break-words font-semibold text-gray-900">
                    {item.value || "Not provided"}
                  </p>
                </div>
              ))}
            </div>
          )}

          <p className="mt-8 border-t border-gray-100 pt-5 text-xs text-gray-400">
            Membership ID and account role cannot be changed here.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function MemberDetails() {
  return (
    <Suspense
      fallback={
        <ChurchLoader fullScreen label="Loading member details..." />
      }
    >
      <MemberDetailsContent />
    </Suspense>
  );
}
