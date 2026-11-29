
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

type Member = {
  id: string;
  full_name: string;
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

  useEffect(() => {
    async function loadMembers() {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        setError("Please log in to continue.");
        setLoading(false);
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
        setLoading(false);
        return;
      }

      const { data, error: membersError } =
        await supabase
          .from("profiles")
          .select(
            "id, full_name, email, phone, membership_id, branch, ministry, role"
          )
          .order("full_name", { ascending: true });

      if (membersError) {
        setError(membersError.message);
      } else {
        setMembers(data || []);
      }

      setLoading(false);
    }

    loadMembers();
  }, []);

  const filteredMembers = members.filter((member) => {
    const search = searchTerm.toLowerCase().trim();

    return (
      member.full_name?.toLowerCase().includes(search) ||
      member.email?.toLowerCase().includes(search) ||
      member.membership_id?.toLowerCase().includes(search)
    );
  });

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-7xl">

        <Link
          href="/admin"
          className="text-sm font-semibold text-blue-950 hover:underline"
        >
          ← Back to Admin Dashboard
        </Link>

        <div className="mt-6 rounded-xl bg-white p-6 shadow">

          <h1 className="text-2xl font-bold text-gray-800">
            Member Management
          </h1>

          <p className="mt-2 text-gray-600">
            View and manage registered church members.
          </p>

          {!loading && !error && (
            <>
              <div className="mt-6">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by name, email or membership ID..."
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-500 opacity-100 outline-none transition focus:border-blue-950 focus:ring-2 focus:ring-blue-950/20"
                />
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="font-semibold text-gray-700">
                  Total Members: {members.length}
                </p>

                <p className="text-sm text-gray-500">
                  Showing {filteredMembers.length} members
                </p>
              </div>
            </>
          )}

          <div className="mt-6">

            {loading ? (
              <p className="text-gray-600">
                Loading members...
              </p>
            ) : error ? (
              <p className="text-red-600">{error}</p>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[750px] text-left">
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
                            {member.full_name}
                          </td>

                          <td className="p-3">
                            {member.email}
                          </td>

                          <td className="p-3">
                            {member.phone || "—"}
                          </td>

                          <td className="p-3">
                            {member.branch || "—"}
                          </td>

                          <td className="p-3">
                            {member.ministry || "—"}
                          </td>

                          <td className="p-3 capitalize">
                            {member.role.replace("_", " ")}
                          </td>

                            <td className="p-3">
                            <Link
                              href={`/admin/members/${member.id}`}
                              className="rounded-lg bg-blue-950 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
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
