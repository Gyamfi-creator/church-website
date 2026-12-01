
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

type Member = {
  id: string;
  full_name: string | null;
  email: string;
  phone: string | null;
  membership_id: string | null;
  branch: string | null;
  ministry: string | null;
  role: string;
};

export default function MemberManagement() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMinistry, setSelectedMinistry] = useState("All");
  const [selectedBranch, setSelectedBranch] = useState("All");
  const [selectedRole, setSelectedRole] = useState("All");

  const loadMembers = useCallback(() =>
    supabase.auth
      .getUser()
      .then(async ({ data: authData, error: authError }) => {
        try {

          if (authError || !authData.user) {
            setError("Please log in to continue.");
            return;
          }

          const { data: profile, error: profileError } =
            await supabase
              .from("profiles")
              .select("role")
              .eq("id", authData.user.id)
              .single();

          if (
            profileError ||
            !profile ||
            !["admin", "super_admin"].includes(profile.role)
          ) {
            setError("You do not have permission to view this page.");
            return;
          }

          const { data, error: membersError } = await supabase
            .from("profiles")
            .select(
              "id, full_name, email, phone, membership_id, branch, ministry, role"
            )
            .order("full_name", { ascending: true });

          if (membersError) {
            setError(membersError.message);
            return;
          }

          setMembers(data || []);
        } catch (err) {
          console.error("Members loading error:", err);
          setError("Something went wrong while loading members.");
        } finally {
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Members loading error:", err);
        setError("Something went wrong while loading members.");
        setLoading(false);
      }), []);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  function refreshMembers() {
    setLoading(true);
    setError("");
    void loadMembers();
  }

  const ministries = useMemo(
    () =>
      Array.from(
        new Set(
          members
            .map((member) => member.ministry)
            .filter((value): value is string => Boolean(value?.trim()))
        )
      ).sort(),
    [members]
  );

  const branches = useMemo(
    () =>
      Array.from(
        new Set(
          members
            .map((member) => member.branch)
            .filter((value): value is string => Boolean(value?.trim()))
        )
      ).sort(),
    [members]
  );

  const filteredMembers = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return members.filter((member) => {
      const matchesSearch =
        !search ||
        member.full_name?.toLowerCase().includes(search) ||
        member.email?.toLowerCase().includes(search) ||
        member.phone?.toLowerCase().includes(search) ||
        member.membership_id?.toLowerCase().includes(search);

      const matchesMinistry =
        selectedMinistry === "All" ||
        member.ministry === selectedMinistry;

      const matchesBranch =
        selectedBranch === "All" ||
        member.branch === selectedBranch;

      const matchesRole =
        selectedRole === "All" ||
        member.role === selectedRole;

      return (
        matchesSearch &&
        matchesMinistry &&
        matchesBranch &&
        matchesRole
      );
    });
  }, [
    members,
    searchTerm,
    selectedMinistry,
    selectedBranch,
    selectedRole,
  ]);

  function exportMembers() {
    if (filteredMembers.length === 0) {
      alert("There are no members to export.");
      return;
    }

    const headers = [
      "Membership ID",
      "Full Name",
      "Email",
      "Phone",
      "Branch",
      "Ministry",
      "Role",
    ];

    const escapeCSV = (value: string | null | undefined) =>
      `"${String(value || "").replace(/"/g, '""')}"`;

    const rows = filteredMembers.map((member) => [
      member.membership_id,
      member.full_name,
      member.email,
      member.phone,
      member.branch,
      member.ministry,
      member.role,
    ]);

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "ChurchConnect-Members.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }

  function clearFilters() {
    setSearchTerm("");
    setSelectedMinistry("All");
    setSelectedBranch("All");
    setSelectedRole("All");
  }

  return (
    <main className="min-h-screen bg-gray-100 p-4 sm:p-6">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/admin"
          className="text-sm font-semibold text-blue-950 hover:underline"
        >
          ← Back to Admin Dashboard
        </Link>

        <div className="mt-6 rounded-xl bg-white p-5 shadow sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                Member Management
              </h1>

              <p className="mt-2 text-gray-600">
                View, search, filter and manage registered church members.
              </p>
            </div>

            <button
              onClick={refreshMembers}
              disabled={loading}
              className="rounded-lg bg-blue-950 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "↻ Refresh Members"}
            </button>
          </div>

          {!loading && !error && (
            <>
              {/* Summary Cards */}
              <div className="mt-7 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl bg-blue-50 p-5">
                  <p className="text-sm font-medium text-blue-800">
                    All Records
                  </p>

                  <p className="mt-2 text-3xl font-bold text-blue-950">
                    {members.length}
                  </p>
                </div>

                <div className="rounded-xl bg-green-50 p-5">
                  <p className="text-sm font-medium text-green-800">
                    Members
                  </p>

                  <p className="mt-2 text-3xl font-bold text-green-800">
                    {members.filter((m) => m.role === "member").length}
                  </p>
                </div>

                <div className="rounded-xl bg-purple-50 p-5">
                  <p className="text-sm font-medium text-purple-800">
                    Administrators
                  </p>

                  <p className="mt-2 text-3xl font-bold text-purple-800">
                    {
                      members.filter((m) =>
                        ["admin", "super_admin"].includes(m.role)
                      ).length
                    }
                  </p>
                </div>
              </div>

              {/* Search */}
              <div className="mt-7">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Search Members
                </label>

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search name, email, phone or membership ID..."
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-950 focus:ring-2 focus:ring-blue-950/20"
                />
              </div>

              {/* Filters */}
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Filter by Ministry
                  </label>

                  <select
                    value={selectedMinistry}
                    onChange={(e) => setSelectedMinistry(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900"
                  >
                    <option value="All">All Ministries</option>

                    {ministries.map((ministry) => (
                      <option key={ministry} value={ministry}>
                        {ministry}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Filter by Branch
                  </label>

                  <select
                    value={selectedBranch}
                    onChange={(e) => setSelectedBranch(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900"
                  >
                    <option value="All">All Branches</option>

                    {branches.map((branch) => (
                      <option key={branch} value={branch}>
                        {branch}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Filter by Role
                  </label>

                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900"
                  >
                    <option value="All">All Roles</option>
                    <option value="member">Members</option>
                    <option value="admin">Administrators</option>
                    <option value="super_admin">Super Admins</option>
                  </select>
                </div>
              </div>

              {/* Results and Export */}
              <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <p className="font-semibold text-gray-800">
                    Showing {filteredMembers.length} of {members.length} records
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Filters apply to the table and CSV export.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={clearFilters}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Clear Filters
                  </button>

                  <button
                    onClick={exportMembers}
                    className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"
                  >
                    ↓ Export CSV
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Member Table */}
          <div className="mt-6">
            {loading ? (
              <p className="py-8 text-center text-gray-600">
                Loading members...
              </p>
            ) : error ? (
              <div className="rounded-lg bg-red-50 p-4 text-red-700">
                <p>{error}</p>

                <button
                  onClick={refreshMembers}
                  className="mt-3 font-semibold underline"
                >
                  Try Again
                </button>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto rounded-lg border">
                  <table className="w-full min-w-[850px] text-left">
                    <thead>
                      <tr className="border-b bg-gray-50 text-sm text-gray-600">
                        <th className="p-3">Membership ID</th>
                        <th className="p-3">Full Name</th>
                        <th className="p-3">Email</th>
                        <th className="p-3">Phone</th>
                        <th className="p-3">Branch</th>
                        <th className="p-3">Ministry</th>
                        <th className="p-3">Role</th>
                        <th className="p-3">Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredMembers.map((member) => (
                        <tr
                          key={member.id}
                          className="border-b text-sm text-gray-700 hover:bg-gray-50"
                        >
                          <td className="p-3">
                            {member.membership_id || "Not assigned"}
                          </td>

                          <td className="p-3 font-semibold">
                            {member.full_name || "Unnamed Member"}
                          </td>

                          <td className="p-3">{member.email}</td>

                          <td className="p-3">
                            {member.phone || "—"}
                          </td>

                          <td className="p-3">
                            {member.branch || "—"}
                          </td>

                          <td className="p-3">
                            {member.ministry || "—"}
                          </td>

                          <td className="p-3">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                member.role === "super_admin"
                                  ? "bg-purple-100 text-purple-700"
                                  : member.role === "admin"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {member.role.replace("_", " ")}
                            </span>
                          </td>

                          <td className="p-3">
                            <Link
                              href={`/admin/members/${member.id}`}
                              className="inline-block rounded-lg bg-blue-950 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                            >
                              View Details
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {filteredMembers.length === 0 && (
                  <p className="py-8 text-center text-gray-500">
                    No matching members found.
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
