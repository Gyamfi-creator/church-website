
"use client";

import { useState } from "react";

export default function DashboardPage() {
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

const [isEditing, setIsEditing] = useState(false);

  const menuItems = [
    "Overview",
    "My Profile",
    "My Attendance",
    "My Contributions",
    "Prayer Requests",
    "My Ministries",
    "Events",
  ];

  const stats = [
    { title: "Attendance", value: "0", note: "Services attended" },
    { title: "Contributions", value: "0", note: "Recorded gifts" },
    { title: "Ministries", value: "0", note: "Ministries joined" },
    { title: "Events", value: "0", note: "Upcoming events" },
  ];

  const selectMenu = (item: string) => {
    setActiveMenu(item);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-100 md:flex">

      {/* Desktop Sidebar */}
      <aside className="hidden bg-blue-950 p-6 text-white md:block md:min-h-screen md:w-64 md:shrink-0">
        <h1 className="mb-2 text-2xl font-extrabold">
         <div className="flex items-center gap-2.5">
  {/* COP Pill */}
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
        </h1>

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
            <p className="text-xs text-slate-500">Member Portal</p>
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
              Welcome, Member!
            </p>
            <p className="text-sm text-slate-500">
              C.O.P Member
            </p>
          </div>
        </header>

        {/* Dashboard Overview */}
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
        onClick={() => setIsEditing(!isEditing)}
        className="rounded-lg bg-blue-950 px-5 py-3 font-semibold text-white transition hover:bg-yellow-500 hover:text-blue-950"
      >
        {isEditing ? "Cancel Editing" : "Edit Profile"}
      </button>
    </div>

    <form
      onSubmit={(e) => {
        e.preventDefault();
        setIsEditing(false);
        alert("Profile updated successfully!");
      }}
      className="grid gap-5 sm:grid-cols-2"
    >
      {[
        { label: "Full Name", key: "fullName", type: "text" },
        { label: "Email Address", key: "email", type: "email" },
        { label: "Phone Number", key: "phone", type: "tel" },
        { label: "Date of Birth", key: "dateOfBirth", type: "date" },
        { label: "Residential Address", key: "address", type: "text" },
        { label: "Church Membership ID", key: "membershipId", type: "text" },
        { label: "Ministry", key: "ministry", type: "text" },
      ].map((field) => (
        <div key={field.key}>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            {field.label}
          </label>
          <input
            type={field.type}
            value={profile[field.key as keyof typeof profile]}
            onChange={(e) =>
              setProfile({ ...profile, [field.key]: e.target.value })
            }
            disabled={!isEditing}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-800 outline-none transition focus:border-blue-950 disabled:bg-slate-100"
          />
        </div>
      ))}

      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          Gender
        </label>
        <select
          value={profile.gender}
          onChange={(e) =>
            setProfile({ ...profile, gender: e.target.value })
          }
          disabled={!isEditing}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-800 outline-none focus:border-blue-950 disabled:bg-slate-100"
        >
          <option value="">Select Gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Prefer not to say">Prefer not to say</option>
        </select>
      </div>

      {isEditing && (
        <div className="sm:col-span-2">
          <button
            type="submit"
            className="rounded-lg bg-yellow-500 px-6 py-3 font-bold text-blue-950 transition hover:bg-yellow-400"
          >
            Save Profile
          </button>
        </div>
      )}
    </form>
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
