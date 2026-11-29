
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../lib/supabase";

type Member = {
  id: string;
  full_name: string | null;
  email: string;
  membership_id: string | null;
  role: string;
};

export default function AdminDashboard() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [adminName, setAdminName] = useState("");
  const [currentAdminId, setCurrentAdminId] = useState("");
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);

  useEffect(() => {
    async function checkAdmin() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          router.replace("/login");
          return;
        }

        const { data: profile, error } = await supabase
          .from("profiles")
          .select("full_name, role")
          .eq("id", user.id)
          .single();

        if (
          error ||
          !profile ||
          !["admin", "super_admin"].includes(profile.role)
        ) {
          router.replace("/dashboard");
          return;
        }

        setAdminName(profile.full_name || "Administrator");
        setCurrentAdminId(user.id);

        const superAdmin = profile.role === "super_admin";
        setIsSuperAdmin(superAdmin);

        if (superAdmin) {
          setLoadingMembers(true);

          const { data: memberData, error: memberError } =
            await supabase
              .from("profiles")
              .select("id, full_name, email, membership_id, role")
              .order("full_name", { ascending: true });

          if (memberError) {
            console.error("Members loading error:", memberError.message);
          } else {
            setMembers(memberData || []);
          }

          setLoadingMembers(false);
        }
      } catch (error) {
        console.error("Admin loading error:", error);
        router.replace("/dashboard");
      } finally {
        setLoading(false);
      }
    }

    checkAdmin();
  }, [router]);

  async function changeAdminStatus(
    memberId: string,
    makeAdmin: boolean
  ) {
    if (!isSuperAdmin) {
      alert("Only the Super Admin can manage administrator roles.");
      return;
    }

    const action = makeAdmin
      ? "promote this member to administrator"
      : "remove this member's administrator access";

    const confirmed = window.confirm(
      `Are you sure you want to ${action}?`
    );

    if (!confirmed) return;

    const { error } = await supabase.rpc(
      "set_member_admin_status",
      {
        target_user_id: memberId,
        make_admin: makeAdmin,
      }
    );

    if (error) {
      alert(error.message);
      return;
    }

    setMembers((currentMembers) =>
      currentMembers.map((member) =>
        member.id === memberId
          ? {
              ...member,
              role: makeAdmin ? "admin" : "member",
            }
          : member
      )
    );

    alert(
      makeAdmin
        ? "Member successfully promoted to administrator."
        : "Administrator access successfully removed."
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg font-medium text-gray-600">
          Checking administrator access...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-blue-950 px-6 py-5 text-white shadow">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">
              ChurchConnect Admin
            </h1>

            <p className="mt-1 text-sm text-blue-200">
              {isSuperAdmin
                ? "Super Administrator Dashboard"
                : "Administrator Dashboard"}
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <h2 className="text-3xl font-bold text-gray-900">
          Welcome, {adminName}
        </h2>

        <p className="mt-2 text-gray-600">
          Manage church members and contributions from this dashboard.
        </p>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {/* Member Management */}
          <Link
            href="/admin/members"
            className="block rounded-xl bg-white p-6 shadow transition duration-200 hover:-translate-y-1 hover:shadow-lg"
          >
            <h3 className="text-lg font-bold text-gray-800">
              Member Management
            </h3>

            <p className="mt-2 text-sm text-gray-600">
              View and manage registered church members.
            </p>

            <p className="mt-4 text-sm font-semibold text-blue-950">
              Open Member Management →
            </p>
          </Link>

          {/* Contributions */}
          <div className="rounded-xl bg-white p-6 shadow">
            <h3 className="text-lg font-bold text-gray-800">
              Contributions
            </h3>

            <p className="mt-2 text-sm text-gray-600">
              Record and manage member contributions.
            </p>
          </div>

          {/* Attendance */}
          <div className="rounded-xl bg-white p-6 shadow">
            <h3 className="text-lg font-bold text-gray-800">
              Attendance
            </h3>

            <p className="mt-2 text-sm text-gray-600">
              Manage church attendance records.
            </p>
          </div>

        </div>

        {/* Super Admin Management */}
        {isSuperAdmin && (
          <section className="mt-10 rounded-xl bg-white p-6 shadow">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                Admin Management
              </h2>

              <p className="mt-2 text-sm text-gray-600">
                Only the Super Admin can promote members or remove
                administrator access.
              </p>
            </div>

            {loadingMembers ? (
              <p className="py-6 text-center text-gray-500">
                Loading members...
              </p>
            ) : (
              <div className="space-y-4">
                {members.map((member) => (
                  <div
                    key={member.id}
                    className="flex flex-col justify-between gap-4 rounded-lg border p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {member.full_name || "Unnamed Member"}
                      </h3>

                      <p className="text-sm text-gray-500">
                        {member.email}
                      </p>

                      <p className="text-sm text-gray-500">
                        Membership ID:{" "}
                        {member.membership_id || "Not assigned"}
                      </p>

                      <span
                        className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                          member.role === "super_admin"
                            ? "bg-purple-100 text-purple-700"
                            : member.role === "admin"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {member.role === "super_admin"
                          ? "Super Admin"
                          : member.role === "admin"
                          ? "Administrator"
                          : "Member"}
                      </span>
                    </div>

                    <div>
                      {member.id === currentAdminId ||
                      member.role === "super_admin" ? (
                        <span className="text-sm font-medium text-blue-700">
                          {member.id === currentAdminId
                            ? "Your account"
                            : "Protected account"}
                        </span>
                      ) : member.role === "admin" ? (
                        <button
                          onClick={() =>
                            changeAdminStatus(member.id, false)
                          }
                          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                        >
                          Remove Admin
                        </button>
                      ) : (
                        <button
                          onClick={() =>
                            changeAdminStatus(member.id, true)
                          }
                          className="rounded-lg bg-blue-950 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                        >
                          Make Admin
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {members.length === 0 && (
                  <p className="py-6 text-center text-gray-500">
                    No registered members found.
                  </p>
                )}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
