
"use client";

import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const router = useRouter();

  const [activeMenu, setActiveMenu] = useState("Overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [profile, setProfile] = useState({
    fullName: "Church Member",
    email: "",
    phone: "",
    gender: "",
    dateOfBirth: "",
    address: "",
    membershipId: "",
    ministry: "",
  });

  const [profileBackup, setProfileBackup] = useState(profile);

  const [isEditing, setIsEditing] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");

  // Load member profile from Supabase
  useEffect(() => {
    async function loadProfile() {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (data) {
        setProfile({
          fullName: data.full_name || "",
          email: data.email || user.email || "",
          phone: data.phone || "",
          gender: data.gender || "",
          dateOfBirth: data.date_of_birth || "",
          address: data.address || "",
          membershipId: data.membership_id || "",
          ministry: data.ministry || "",
        });
      } else {
        setProfile((previous) => ({
          ...previous,
          email: user.email || "",
        }));

        if (error) {
          console.error("Profile loading error:", error.message);
        }
      }

      setLoadingProfile(false);
    }

    loadProfile();
  }, [router]);


          // Load member attendance from Supabase
async function loadAttendance() {
  setLoadingAttendance(true);

  try {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      router.replace("/login");
      return;
    }

    const { data, error } = await supabase
      .from("attendance")
      .select("*")
      .eq("member_id", user.id)
      .order("service_date", { ascending: false });

    if (error) {
      throw error;
    }

    setAttendance(data || []);
  } catch (error) {
    console.error("Attendance loading error:", error);
  } finally {
    setLoadingAttendance(false);
  }
}



  // Save profile to Supabase
  async function handleSaveProfile(

    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setSavingProfile(true);
    setProfileMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: profile.fullName,
          phone: profile.phone,
          gender: profile.gender,
          date_of_birth: profile.dateOfBirth || null,
          address: profile.address,
          membership_id: profile.membershipId || null,
          ministry: profile.ministry,
        })
        .eq("id", user.id);

      if (error) {
        throw error;
      }




      setProfileMessage("Profile updated successfully!");
      setIsEditing(false);
    } catch (error) {
      setProfileMessage(
        error instanceof Error
          ? error.message
          : "Unable to update profile."
      );
    } finally {
      setSavingProfile(false);
    }
  }

  // Dashboard navigation items
  const menuItems = [
    "Overview",
    "My Profile",
    "My Attendance",
    "My Contributions",
    "Prayer Requests",
    "My Ministries",
    "Events",
  ];

  // Dashboard statistics
  const stats = [
    {
      title: "Attendance",
      value: "0",
      note: "Services attended",
    },
    {
      title: "Contributions",
      value: "0",
      note: "Recorded gifts",
    },
    {
      title: "Ministries",
      value: "0",
      note: "Ministries joined",
    },
    {
      title: "Events",
      value: "0",
      note: "Upcoming events",
    },
  ];


// Prepare the last 8 Sundays for the attendance chart
// Prepare Sunday attendance chart data after the component mounts
const [sundayChartData, setSundayChartData] = useState<
  Array<{
    week: string;
    status: string;
    score: number;
  }>
>([]);

useEffect(() => {
  const chartData = Array.from({ length: 8 }, (_, index) => {
    const today = new Date();
    const day = today.getDay();

    const mostRecentSunday = new Date(today);
    mostRecentSunday.setDate(today.getDate() - day);

    const sunday = new Date(mostRecentSunday);
    sunday.setDate(mostRecentSunday.getDate() - (7 * (7 - index)));

    const dateString = [
      sunday.getFullYear(),
      String(sunday.getMonth() + 1).padStart(2, "0"),
      String(sunday.getDate()).padStart(2, "0"),
    ].join("-");

    const record = attendance.find(
      (item) =>
        item.service_date === dateString &&
        item.service_type.toLowerCase().includes("sunday")
    );

    return {
      week: sunday.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
      }),
      status: record?.status || "No Record",
      score:
        record?.status === "Present"
          ? 100
          : record?.status === "Late"
          ? 60
          : record?.status === "Absent"
          ? 20
          : 0,
    };
  });

  setSundayChartData(chartData);
}, [attendance]);


// Calculate attendance percentage from recorded Sundays
const recordedSundays = sundayChartData.filter(
  (week) => week.status !== "No Record"
);

const attendancePercentage =
  recordedSundays.length === 0
    ? 0
    : Math.round(
        (recordedSundays.filter(
          (week) =>
            week.status === "Present" ||
            week.status === "Late"
        ).length /
          recordedSundays.length) *
          100
      );

  const selectMenu = (item: string) => {
  setActiveMenu(item);
  setMobileMenuOpen(false);
  setProfileMessage("");

  if (item === "My Attendance") {
    loadAttendance();
  }
};

  // Loading screen
  if (loadingProfile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-lg font-semibold text-blue-950">
          Loading your member profile...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 md:flex">

      {/* Desktop Sidebar */}
      <aside className="hidden bg-blue-950 p-6 text-white md:block md:min-h-screen md:w-64 md:shrink-0">

        <div className="mb-2 flex items-center gap-2.5">
          <h1 className="flex items-center rounded-full bg-blue-950 px-3 py-1.5 text-base font-extrabold tracking-tight shadow-md md:text-lg">
            <span className="text-blue-400">C</span>
            <span className="text-white">O</span>
            <span className="text-yellow-400">P</span>
          </h1>

          <div className="leading-none">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
              Win Souls Populate Heaven
            </p>
          </div>
        </div>
        <p className="mb-8 text-sm text-blue-200">
          Member Portal
        </p>

        <nav className="space-y-2">
          {menuItems.map((item) => (
            <button
              key={item}
              onClick={() => selectMenu(item)}
              className={`w-full rounded-lg px-4 py-3 text-left transition ${
                activeMenu === item
                  ? "bg-yellow-500 font-bold text-blue-950"
                  : "text-blue-100 hover:bg-blue-900"
              }`}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="mt-12 border-t border-blue-800 pt-6">
          <p className="text-sm text-blue-200">
            C.O.P Member Portal
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 w-full flex-1 px-4 py-5 sm:px-6 md:p-10">

        {/* Mobile Header */}
        <div className="mb-6 flex items-center justify-between md:hidden">
          <div>
            <h1 className="text-xl font-extrabold text-blue-950">
              C.O.P
            </h1>

            <p className="text-xs text-slate-500">
              Member Portal
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg bg-blue-950 px-4 py-3 text-2xl text-white"
            aria-label="Toggle dashboard menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="mb-6 rounded-xl border border-white/20 bg-blue-950/95 p-4 text-white shadow-xl backdrop-blur-xl md:hidden">
            <nav className="space-y-2">
              {menuItems.map((item) => (
                <button
                  key={item}
                  onClick={() => selectMenu(item)}
                  className={`w-full rounded-lg px-4 py-3 text-left transition ${
                    activeMenu === item
                      ? "bg-yellow-500 font-bold text-blue-950"
                      : "text-blue-100 hover:bg-blue-900"
                  }`}
                >
                  {item}
                </button>
              ))}
            </nav>
          </div>
        )}

        {/* Page Header */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">
              Member Portal / {activeMenu}
            </p>

            <h2 className="mt-1 text-3xl font-bold text-blue-950">
              {activeMenu}
            </h2>
          </div>

          <div className="rounded-xl bg-white px-5 py-3 shadow-sm">
            <p className="font-semibold text-blue-950">
              Welcome, {profile.fullName || "Member"}!
            </p>

            <p className="text-sm text-slate-500">
              {profile.email || "C.O.P Member"}
            </p>
          </div>
        </header>

        {/* Overview Section */}
        {activeMenu === "Overview" ? (
          <>
            <section className="mb-8 rounded-2xl bg-gradient-to-r from-blue-950 to-blue-800 p-8 text-white shadow-lg">
              <p className="mb-2 font-semibold text-yellow-400">
                Welcome to your church family
              </p>

              <h3 className="mb-3 text-3xl font-bold">
                Grow in Faith. Connect. Serve.
              </h3>

              <p className="max-w-2xl text-blue-100">
                Stay connected with your church, follow your spiritual
                journey and participate in our community.
              </p>
            </section>

            {/* Statistics */}
            <section className="mb-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((card) => (
                <div
                  key={card.title}
                  className="rounded-xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <p className="text-sm text-slate-500">
                    {card.title}
                  </p>

                  <h4 className="my-3 text-3xl font-bold text-blue-950">
                    {card.value}
                  </h4>

                  <p className="text-sm text-slate-400">
                    {card.note}
                  </p>
                </div>
              ))}
            </section>

            {/* Announcements and Events */}
            <section className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-xl bg-white p-6 shadow-sm">
                <h3 className="mb-4 text-xl font-bold text-blue-950">
                  Church Announcements
                </h3>

                <p className="text-slate-500">
                  No announcements available yet.
                </p>
              </div>

              <div className="rounded-xl bg-white p-6 shadow-sm">
                <h3 className="mb-4 text-xl font-bold text-blue-950">
                  Upcoming Events
                </h3>

                <p className="text-slate-500">
                  No upcoming events available yet.
                </p>
              </div>
            </section>
          </>

        ) : activeMenu === "My Profile" ? (

          <section className="rounded-xl bg-white p-6 shadow-sm sm:p-8">

            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-blue-950">
                  Personal Information
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Manage your church membership details.
                </p>
              </div>

              <button
                type="button"
                disabled={savingProfile}
               onClick={() => {
                  if (isEditing) {
                    setProfile(profileBackup);
                  } else {
                    setProfileBackup(profile);
                  }

                  setIsEditing(!isEditing);
                  setProfileMessage("");
                }}
                className="rounded-lg bg-blue-950 px-5 py-3 font-semibold text-white transition hover:bg-yellow-500 hover:text-blue-950 disabled:opacity-60"
              >
                {isEditing ? "Cancel Editing" : "Edit Profile"}
              </button>
            </div>

            {/* Profile Message */}
            {profileMessage && (
              <div
                className={`mb-5 rounded-lg p-4 text-sm font-medium ${
                  profileMessage === "Profile updated successfully!"
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {profileMessage}
              </div>
            )}

            {/* Profile Form */}
            <form
              onSubmit={handleSaveProfile}
              className="grid gap-5 sm:grid-cols-2"
            >
              {[
                {
                  label: "Full Name",
                  key: "fullName",
                  type: "text",
                },
                {
                  label: "Email Address",
                  key: "email",
                  type: "email",
                },
                {
                  label: "Phone Number",
                  key: "phone",
                  type: "tel",
                },
                {
                  label: "Date of Birth",
                  key: "dateOfBirth",
                  type: "date",
                },
                {
                  label: "Residential Address",
                  key: "address",
                  type: "text",
                },
                {
                  label: "Church Membership ID",
                  key: "membershipId",
                  type: "text",
                },
                {
                  label: "Ministry",
                  key: "ministry",
                  type: "text",
                },
              ].map((field) => (
                <div key={field.key}>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    {field.label}
                  </label>

                  <input
                    type={field.type}
                    value={profile[field.key as keyof typeof profile]}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        [field.key]: e.target.value,
                      })
                    }
                    disabled={!isEditing || field.key === "email"}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-800 outline-none transition focus:border-blue-950 disabled:bg-slate-100"
                  />
                </div>
              ))}

              {/* Gender */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Gender
                </label>

                <select
                  value={profile.gender}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      gender: e.target.value,
                    })
                  }
                  disabled={!isEditing}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-800 outline-none focus:border-blue-950 disabled:bg-slate-100"
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Prefer not to say">
                    Prefer not to say
                  </option>
                </select>
              </div>

              {/* Save Profile Button */}
              {isEditing && (
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="rounded-lg bg-yellow-500 px-6 py-3 font-bold text-blue-950 transition hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {savingProfile ? "Saving..." : "Save Profile"}
                  </button>
                </div>
              )}
            </form>
          </section>

      ) : activeMenu === "My Attendance" ? (

  <section className="space-y-6">


{/* Attendance Percentage */}
<div className="rounded-xl bg-gradient-to-r from-blue-950 to-blue-800 p-6 text-white shadow-lg">

  <div className="flex flex-wrap items-center justify-between gap-4">

    <div>
      <p className="text-sm font-medium text-blue-200">
        Overall Sunday Attendance
      </p>

      <h3 className="mt-2 text-4xl font-extrabold">
        {attendancePercentage}%
      </h3>

      <p className="mt-2 text-sm text-blue-200">
        Based on {recordedSundays.length} recorded Sundays
      </p>
    </div>

    <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-yellow-400">
      <span className="text-xl font-bold text-yellow-400">
        {attendancePercentage}%
      </span>
    </div>

  </div>

  <div className="mt-5 h-3 overflow-hidden rounded-full bg-blue-900">
    <div
      className="h-full rounded-full bg-yellow-400 transition-all duration-700"
      style={{ width: `${attendancePercentage}%` }}
    />
  </div>

</div>

    {/* Attendance Summary */}
    <div className="grid gap-5 sm:grid-cols-3">

      <div className="rounded-xl bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-500">
          Total Records
        </p>
        <h3 className="mt-2 text-3xl font-bold text-blue-950">
          {attendance.length}
        </h3>
      </div>

      <div className="rounded-xl bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-500">
          Present
        </p>
        <h3 className="mt-2 text-3xl font-bold text-green-600">
          {attendance.filter((record) => record.status === "Present").length}
        </h3>
      </div>

      <div className="rounded-xl bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-500">
          Late
        </p>
        <h3 className="mt-2 text-3xl font-bold text-yellow-600">
          {attendance.filter((record) => record.status === "Late").length}
        </h3>
      </div>

    </div>

    {/* Attendance History */}
    <div className="rounded-xl bg-white p-6 shadow-sm">

      {/* Sunday Attendance Comparison Chart */}
<div className="rounded-xl bg-white p-6 shadow-sm">

  <div className="mb-6">
    <h3 className="text-xl font-bold text-blue-950">
      Sunday Attendance Comparison
    </h3>

    <p className="mt-1 text-sm text-slate-500">
      Your attendance performance over the last 8 Sundays.
    </p>

{/* Weekly Attendance Summary */}
<div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-4">

  <div className="rounded-lg bg-green-50 p-3">
    <p className="text-xs text-green-700">Present</p>
    <h4 className="mt-1 text-2xl font-bold text-green-800">
      {sundayChartData.filter((week) => week.status === "Present").length}
    </h4>
  </div>

  <div className="rounded-lg bg-yellow-50 p-3">
    <p className="text-xs text-yellow-700">Late</p>
    <h4 className="mt-1 text-2xl font-bold text-yellow-800">
      {sundayChartData.filter((week) => week.status === "Late").length}
    </h4>
  </div>

  <div className="rounded-lg bg-red-50 p-3">
    <p className="text-xs text-red-700">Absent</p>
    <h4 className="mt-1 text-2xl font-bold text-red-800">
      {sundayChartData.filter((week) => week.status === "Absent").length}
    </h4>
  </div>

  <div className="rounded-lg bg-slate-100 p-3">
    <p className="text-xs text-slate-600">No Record</p>
    <h4 className="mt-1 text-2xl font-bold text-slate-800">
      {sundayChartData.filter((week) => week.status === "No Record").length}
    </h4>
  </div>

</div>

  </div>

  <div className="flex h-64 items-end justify-between gap-2 sm:gap-4">

    {sundayChartData.map((week, index) => {
      const colors = [
        "bg-blue-500",
        "bg-purple-500",
        "bg-pink-500",
        "bg-orange-500",
        "bg-green-500",
        "bg-cyan-500",
        "bg-yellow-500",
        "bg-indigo-500",
      ];

      return (
        <div
          key={week.week}
          className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
        >

         <span className="mb-2 text-center text-[10px] font-bold text-slate-600 sm:text-xs">
  {week.status === "No Record"
    ? "N/A"
    : week.status}
</span>

          <div className="flex h-44 w-full items-end justify-center rounded-t-lg bg-slate-100">
            <div
              className={`w-full max-w-12 rounded-t-lg transition-all duration-500 ${colors[index]}`}
              style={{
                height: `${Math.max(week.score, 3)}%`,
              }}
              title={`${week.week}: ${week.status}`}
            />
          </div>

          <span className="mt-3 text-center text-[10px] font-semibold text-slate-500 sm:text-xs">
            {week.week}
          </span>

        </div>
      );
    })}

  </div>

  <div className="mt-6 flex flex-wrap gap-4 border-t border-slate-100 pt-4 text-xs text-slate-600">

    <span className="flex items-center gap-2">
      <span className="h-3 w-3 rounded-full bg-blue-500" />
      Present
    </span>

    <span className="flex items-center gap-2">
      <span className="h-3 w-3 rounded-full bg-yellow-500" />
      Late
    </span>

    <span className="flex items-center gap-2">
      <span className="h-3 w-3 rounded-full bg-red-500" />
      Absent
    </span>

    <span className="flex items-center gap-2">
      <span className="h-3 w-3 rounded-full bg-slate-300" />
      No Record
    </span>

  </div>

</div>

      <h3 className="mb-5 text-xl font-bold text-blue-950">
        Attendance History
      </h3>

      {loadingAttendance ? (

        <p className="text-slate-500">
          Loading attendance records...
        </p>

      ) : attendance.length === 0 ? (

        <p className="text-slate-500">
          No attendance records found.
        </p>

      ) : (

        <div className="overflow-x-auto">
          <table className="w-full text-left">

            <thead>
              <tr className="border-b text-sm text-slate-500">
                <th className="px-4 py-3">Service Date</th>
                <th className="px-4 py-3">Service Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Notes</th>
              </tr>
            </thead>

            <tbody>
              {attendance.map((record) => (
                <tr
                  key={record.id}
                  className="border-b last:border-0"
                >
                  <td className="px-4 py-4 text-sm text-slate-700">
                    {new Date(record.service_date + "T00:00:00").toLocaleDateString()}
                  </td>

                  <td className="px-4 py-4 text-sm font-medium text-blue-950">
                    {record.service_type}
                  </td>

                  <td className="px-4 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      record.status === "Present"
                        ? "bg-green-100 text-green-700"
                        : record.status === "Late"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-red-100 text-red-700"
                    }`}>
                      {record.status}
                    </span>
                  </td>

                  <td className="px-4 py-4 text-sm text-slate-500">
                    {record.notes || "—"}
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>

      )}

    </div>

  </section>

) : (

  <section className="rounded-xl bg-white p-8 shadow-sm">
    <h3 className="mb-2 text-xl font-bold text-blue-950">
      {activeMenu}
    </h3>

    <p className="text-slate-500">
      This section will be developed in the next stages.
    </p>
  </section>

)}

      </main>
    </div>
  );
}
