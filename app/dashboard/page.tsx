
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

type Profile = {
  fullName: string;
  email: string;
  phone: string;
  gender: string;
  dateOfBirth: string;
  address: string;
  membershipId: string;
  ministry: string;
  branch: string;
};

type Attendance = {
  id: string;
  service_date: string;
  service_type: string;
  status: string;
  notes: string | null;
};

type PrayerRequest = {
  id: string;
  request: string;
  status: string;
  admin_notes: string | null;
  created_at: string;
};

type Contribution = {
  id: string;
  contribution_type: string;
  amount: number;
  currency: string;
  contribution_date: string;
  payment_method: string | null;
  notes: string | null;
};

type ChurchEvent = {
  id: string;
  title: string;
  description: string | null;
  event_date: string;
  location: string | null;
  flyer_url: string | null;
  publish_at: string;
};

const menuItems = [
  "Overview",
  "My Profile",
  "My Attendance",
  "My Contributions",
  "Prayer Requests",
  "My Ministries",
  "Events",
];

const emptyProfile: Profile = {
  fullName: "Church Member",
  email: "",
  phone: "",
  gender: "",
  dateOfBirth: "",
  address: "",
  membershipId: "",
  ministry: "",
  branch: "",
};

function errorText(error: unknown): string {
  if (error && typeof error === "object") {
    const value = error as {
      message?: string;
      details?: string;
      hint?: string;
      code?: string;
    };

    const parts = [
      value.message,
      value.details,
      value.hint,
      value.code,
    ].filter(Boolean);

    if (parts.length) return parts.join(" — ");

    try {
      return JSON.stringify(error, Object.getOwnPropertyNames(error));
    } catch {
      return "An unexpected database error occurred.";
    }
  }

  return typeof error === "string"
    ? error
    : "An unexpected error occurred.";
}

function dateLabel(value: string) {
  if (!value) return "—";

  const safeValue =
    value.length === 10 ? `${value}T00:00:00` : value;

  return new Date(safeValue).toLocaleString("en-GH", {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(value.length > 10
      ? { hour: "numeric", minute: "2-digit" }
      : {}),
  });
}

function moneyLabel(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-GH", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

function isPdf(url: string) {
  return url.toLowerCase().split("?")[0].endsWith(".pdf");
}

function Notice({
  children,
  type = "error",
}: {
  children: React.ReactNode;
  type?: "error" | "success" | "info";
}) {
  const styles = {
    error: "bg-red-50 text-red-800 border-red-200",
    success: "bg-green-50 text-green-800 border-green-200",
    info: "bg-blue-50 text-blue-800 border-blue-200",
  };

  return (
    <div className={`rounded-lg border p-4 text-sm ${styles[type]}`}>
      {children}
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();

  const [activeMenu, setActiveMenu] = useState("Overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [profileBackup, setProfileBackup] =
    useState<Profile>(emptyProfile);
  const [approvalStatus, setApprovalStatus] = useState("pending");
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");

  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [attendanceLoaded, setAttendanceLoaded] = useState(false);
  const [attendanceError, setAttendanceError] = useState("");

  const [prayerRequests, setPrayerRequests] = useState<PrayerRequest[]>([]);
  const [loadingPrayer, setLoadingPrayer] = useState(false);
  const [prayerLoaded, setPrayerLoaded] = useState(false);
  const [prayerText, setPrayerText] = useState("");
  const [submittingPrayer, setSubmittingPrayer] = useState(false);
  const [prayerMessage, setPrayerMessage] = useState("");
  const [prayerError, setPrayerError] = useState("");

  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [loadingContributions, setLoadingContributions] = useState(false);
  const [contributionsLoaded, setContributionsLoaded] = useState(false);
  const [contributionAmount, setContributionAmount] = useState("");
  const [contributionType, setContributionType] = useState("Offering");
  const [contributionCurrency, setContributionCurrency] = useState("GHS");
  const [contributionDate, setContributionDate] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Mobile Money");
  const [contributionNotes, setContributionNotes] = useState("");
  const [submittingContribution, setSubmittingContribution] =
    useState(false);
  const [contributionMessage, setContributionMessage] = useState("");
  const [contributionError, setContributionError] = useState("");

  const [events, setEvents] = useState<ChurchEvent[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [eventsLoaded, setEventsLoaded] = useState(false);
  const [eventsError, setEventsError] = useState("");

  const currentUser = useCallback(async () => {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      router.replace("/login");
      return null;
    }

    return data.user;
  }, [router]);

  const loadAttendance = useCallback(async () => {
    setLoadingAttendance(true);
    setAttendanceError("");

    try {
      const user = await currentUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("attendance")
        .select("id, service_date, service_type, status, notes")
        .eq("member_id", user.id)
        .order("service_date", { ascending: false });

      if (error) throw error;

      setAttendance((data || []) as Attendance[]);
      setAttendanceLoaded(true);
    } catch (error) {
      setAttendanceError(errorText(error));
      console.error("Attendance loading error:", error);
    } finally {
      setLoadingAttendance(false);
    }
  }, [currentUser]);

  const loadPrayerRequests = useCallback(async () => {
    setLoadingPrayer(true);
    setPrayerError("");

    try {
      const user = await currentUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("prayer_requests")
        .select("id, request, status, admin_notes, created_at")
        .eq("member_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      setPrayerRequests((data || []) as PrayerRequest[]);
      setPrayerLoaded(true);
    } catch (error) {
      const message = errorText(error);
      setPrayerError(message);
      console.error("Prayer request loading error:", message, error);
    } finally {
      setLoadingPrayer(false);
    }
  }, [currentUser]);

  const loadContributions = useCallback(async () => {
    setLoadingContributions(true);
    setContributionError("");

    try {
      const user = await currentUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("contributions")
        .select(
          "id, contribution_type, amount, currency, contribution_date, payment_method, notes"
        )
        .eq("member_id", user.id)
        .order("contribution_date", { ascending: false });

      if (error) throw error;

      setContributions((data || []) as Contribution[]);
      setContributionsLoaded(true);
    } catch (error) {
      setContributionError(errorText(error));
      console.error("Contribution loading error:", error);
    } finally {
      setLoadingContributions(false);
    }
  }, [currentUser]);

  // Only events whose publishing time has arrived are displayed.
  const loadEvents = useCallback(async () => {
    setLoadingEvents(true);
    setEventsError("");

    try {
      const now = new Date().toISOString();

      const { data, error } = await supabase
        .from("events")
        .select(
          "id, title, description, event_date, location, flyer_url, publish_at"
        )
        .eq("status", "Published")
        .lte("publish_at", now)
        .order("event_date", { ascending: true });

      if (error) throw error;

      setEvents((data || []) as ChurchEvent[]);
      setEventsLoaded(true);
    } catch (error) {
      setEventsError(errorText(error));
      console.error("Events loading error:", error);
    } finally {
      setLoadingEvents(false);
    }
  }, []);

  useEffect(() => {
    let alive = true;

    async function loadProfile() {
      try {
        const { data: authData, error: authError } =
          await supabase.auth.getUser();

        if (authError || !authData.user) {
          router.replace("/login");
          return;
        }

        const user = authData.user;

        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .maybeSingle();

        if (error) throw error;

        if (!data) {
          if (alive) setApprovalStatus("pending");
          return;
        }

        if (!alive) return;

        setApprovalStatus(data.approval_status || "pending");

        const loaded: Profile = {
          fullName: data.full_name || "",
          email: data.email || user.email || "",
          phone: data.phone || "",
          gender: data.gender || "",
          dateOfBirth: data.date_of_birth || "",
          address: data.address || "",
          membershipId: data.membership_id || "",
          ministry: data.ministry || "",
          branch: data.branch || "",
        };

        setProfile(loaded);
        setProfileBackup(loaded);
        setContributionDate(new Date().toISOString().slice(0, 10));

        if (data.approval_status === "approved") {
          await loadAttendance();
          await loadEvents();
        }
      } catch (error) {
        console.error("Profile loading error:", errorText(error));

        if (alive) setApprovalStatus("pending");
      } finally {
        if (alive) setLoadingProfile(false);
      }
    }

    void loadProfile();

    return () => {
      alive = false;
    };
  }, [router, loadAttendance, loadEvents]);

  // Check for newly published or scheduled events every 30 seconds.
  useEffect(() => {
    if (approvalStatus !== "approved") return;

    const interval = window.setInterval(() => {
      void loadEvents();
    }, 30000);

    return () => window.clearInterval(interval);
  }, [approvalStatus, loadEvents]);

  useEffect(() => {
    if (activeMenu === "My Attendance" && !attendanceLoaded) {
      void loadAttendance();
    }

    if (activeMenu === "My Contributions" && !contributionsLoaded) {
      void loadContributions();
    }

    if (activeMenu === "Prayer Requests" && !prayerLoaded) {
      void loadPrayerRequests();
    }

    if (activeMenu === "Events" && !eventsLoaded) {
      void loadEvents();
    }
  }, [
    activeMenu,
    attendanceLoaded,
    contributionsLoaded,
    prayerLoaded,
    eventsLoaded,
    loadAttendance,
    loadContributions,
    loadPrayerRequests,
    loadEvents,
  ]);

  const attendanceStats = useMemo(
    () => ({
      present: attendance.filter((item) => item.status === "Present").length,
      late: attendance.filter((item) => item.status === "Late").length,
      absent: attendance.filter((item) => item.status === "Absent").length,
    }),
    [attendance]
  );

  const contributionTotals = useMemo(() => {
    const totals: Record<string, number> = {};

    contributions.forEach((item) => {
      totals[item.currency] =
        (totals[item.currency] || 0) + Number(item.amount || 0);
    });

    return totals;
  }, [contributions]);

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSavingProfile(true);
    setProfileMessage("");

    try {
      const user = await currentUser();
      if (!user) return;

      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: profile.fullName,
          phone: profile.phone,
          gender: profile.gender,
          date_of_birth: profile.dateOfBirth || null,
          address: profile.address,
          ministry: profile.ministry,
        })
        .eq("id", user.id);

      if (error) throw error;

      setProfileBackup(profile);
      setProfileMessage("Profile updated successfully.");
      setIsEditing(false);
    } catch (error) {
      setProfileMessage(errorText(error));
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePrayerSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!prayerText.trim()) {
      setPrayerError("Please enter your prayer request.");
      return;
    }

    setSubmittingPrayer(true);
    setPrayerError("");
    setPrayerMessage("");

    try {
      const user = await currentUser();
      if (!user) return;

      const { error } = await supabase.from("prayer_requests").insert({
        member_id: user.id,
        request: prayerText.trim(),
      });

      if (error) throw error;

      setPrayerText("");
      setPrayerMessage(
        "Your prayer request has been submitted successfully."
      );

      setPrayerLoaded(false);
      await loadPrayerRequests();
    } catch (error) {
      setPrayerError(errorText(error));
    } finally {
      setSubmittingPrayer(false);
    }
  }

  async function handleContributionSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const amount = Number(contributionAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setContributionError("Enter a valid amount greater than zero.");
      return;
    }

    if (!contributionDate) {
      setContributionError("Please select a contribution date.");
      return;
    }

    setSubmittingContribution(true);
    setContributionError("");
    setContributionMessage("");

    try {
      const user = await currentUser();
      if (!user) return;

      const { error } = await supabase.from("contributions").insert({
        member_id: user.id,
        contribution_type: contributionType,
        amount,
        currency: contributionCurrency,
        contribution_date: contributionDate,
        payment_method: paymentMethod,
        notes: contributionNotes.trim() || null,
      });

      if (error) throw error;

      setContributionAmount("");
      setContributionNotes("");
      setContributionMessage("Your contribution has been recorded.");

      setContributionsLoaded(false);
      await loadContributions();
    } catch (error) {
      setContributionError(errorText(error));
    } finally {
      setSubmittingContribution(false);
    }
  }

  function selectMenu(item: string) {
    setActiveMenu(item);
    setMobileMenuOpen(false);
    setProfileMessage("");
  }

  const cardClass = "rounded-xl bg-white p-6 shadow-sm";

  const inputClass =
    "w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-800 outline-none focus:border-blue-950 disabled:bg-slate-100";

  const buttonClass =
    "rounded-lg bg-blue-950 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60";

  function EventCard({ event }: { event: ChurchEvent }) {
    return (
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-yellow-400 hover:shadow-md">
        {event.flyer_url && (
          <div className="border-b border-slate-100 bg-slate-50">
            {isPdf(event.flyer_url) ? (
              <div className="flex flex-col items-center justify-center gap-3 p-8 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-red-100 text-3xl">
                  📄
                </div>

                <p className="font-bold text-blue-950">Event PDF Flyer</p>

                <a
                  href={event.flyer_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-blue-950 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800"
                >
                  Open PDF Flyer
                </a>
              </div>
            ) : (
              <a
                href={event.flyer_url}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <img
                  src={event.flyer_url}
                  alt={`${event.title} event flyer`}
                  className="max-h-80 w-full object-contain"
                />
              </a>
            )}
          </div>
        )}

        <div className="p-6">
          <span className="inline-block rounded-full bg-yellow-100 px-3 py-1 text-xs font-bold text-yellow-800">
            Church Event
          </span>

          <h4 className="mt-4 text-xl font-bold text-blue-950">
            {event.title}
          </h4>

          <p className="mt-3 text-sm font-semibold text-blue-800">
            <span className="mr-2">📅</span>
            {dateLabel(event.event_date)}
          </p>

          {event.location && (
            <p className="mt-2 text-sm text-slate-600">
              <strong>Location:</strong> {event.location}
            </p>
          )}

          {event.description && (
            <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-600">
              {event.description}
            </p>
          )}
        </div>
      </article>
    );
  }

  if (loadingProfile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="font-semibold text-blue-950">
          Loading your member profile...
        </p>
      </div>
    );
  }

  if (approvalStatus !== "approved") {
    const rejected = approvalStatus === "rejected";

    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
        <div className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-lg">
          <div
            className={`mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full text-4xl ${
              rejected
                ? "bg-red-100 text-red-600"
                : "bg-yellow-100 text-yellow-600"
            }`}
          >
            {rejected ? "!" : "⌛"}
          </div>

          <h1 className="text-2xl font-extrabold text-blue-950">
            {rejected
              ? "Application Not Approved"
              : "Application Pending Approval"}
          </h1>

          <p className="mt-4 leading-7 text-slate-600">
            {rejected
              ? "Please contact your church administration for more information."
              : "Your membership application is waiting for review. You can access the member dashboard once it is approved."}
          </p>

          <p className="mt-5 text-sm text-slate-500">
            Registered email: {profile.email}
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <Link
              href="/"
              className="rounded-lg border border-blue-950 px-6 py-3 font-bold text-blue-950"
            >
              Back to Home
            </Link>

            <button
              onClick={handleLogout}
              className="rounded-lg bg-blue-950 px-6 py-3 font-bold text-white"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 md:flex">
      <aside className="hidden min-h-screen w-64 shrink-0 bg-blue-950 p-6 text-white md:block">
        <div className="mb-2 flex items-center gap-3">
          <h1 className="rounded-full bg-blue-900 px-3 py-2 text-lg font-extrabold">
            <span className="text-blue-400">C</span>
            <span>O</span>
            <span className="text-yellow-400">P</span>
          </h1>

          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Win Souls Populate Heaven
          </p>
        </div>

        <p className="mb-8 text-sm text-blue-200">Member Portal</p>

        <nav className="space-y-2">
          {menuItems.map((item) => (
            <button
              key={item}
              onClick={() => selectMenu(item)}
              className={`w-full rounded-lg px-4 py-3 text-left ${
                activeMenu === item
                  ? "bg-yellow-500 font-bold text-blue-950"
                  : "text-blue-100 hover:bg-blue-900"
              }`}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="mt-12 space-y-3 border-t border-blue-800 pt-6">
          <Link
            href="/"
            className="block rounded-lg px-4 py-3 text-sm text-blue-100 hover:bg-blue-900"
          >
            ← Back to Home
          </Link>

          <button
            onClick={handleLogout}
            className="w-full rounded-lg bg-red-600 px-4 py-3 text-left text-sm font-semibold"
          >
            Logout
          </button>

          <p className="px-4 pt-2 text-xs text-blue-300">
            C.O.P Member Portal
          </p>
        </div>
      </aside>

      <main className="min-w-0 w-full flex-1 px-4 py-5 sm:px-6 md:p-10">
        <div className="mb-6 flex items-center justify-between md:hidden">
          <div>
            <h1 className="text-xl font-extrabold text-blue-950">C.O.P</h1>
            <p className="text-xs text-slate-500">Member Portal</p>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg bg-blue-950 px-4 py-3 text-2xl text-white"
            aria-label="Toggle dashboard menu"
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="mb-6 rounded-xl bg-blue-950 p-4 text-white md:hidden">
            <nav className="space-y-2">
              {menuItems.map((item) => (
                <button
                  key={item}
                  onClick={() => selectMenu(item)}
                  className={`w-full rounded-lg px-4 py-3 text-left ${
                    activeMenu === item
                      ? "bg-yellow-500 font-bold text-blue-950"
                      : "text-blue-100 hover:bg-blue-900"
                  }`}
                >
                  {item}
                </button>
              ))}
            </nav>

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-blue-800 pt-4">
              <Link
                href="/"
                className="rounded-lg border border-blue-700 px-3 py-3 text-center text-sm"
              >
                Home
              </Link>

              <button
                onClick={handleLogout}
                className="rounded-lg bg-red-600 px-3 py-3 text-sm"
              >
                Logout
              </button>
            </div>
          </div>
        )}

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
            <p className="text-sm text-slate-500">{profile.email}</p>
          </div>
        </header>

        {activeMenu === "Overview" && (
          <>
            <section className="mb-8 rounded-2xl bg-gradient-to-r from-blue-950 to-blue-800 p-8 text-white shadow-lg">
              <p className="mb-2 font-semibold text-yellow-400">
                Welcome to your church family
              </p>

              <h3 className="mb-3 text-3xl font-bold">
                Grow in Faith. Connect. Serve.
              </h3>

              <p className="max-w-2xl text-blue-100">
                Stay connected with your church, follow your spiritual journey
                and participate in our community.
              </p>
            </section>

            <section className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  title: "Attendance",
                  value: attendanceLoaded ? attendance.length : "—",
                  note: "Recorded services",
                },
                {
                  title: "Contributions",
                  value: contributionsLoaded ? contributions.length : "—",
                  note: "Recorded gifts",
                },
                {
                  title: "Ministry",
                  value: profile.ministry ? "Assigned" : "Not assigned",
                  note: profile.ministry || "Contact the church office",
                },
                {
                  title: "Events",
                  value: eventsLoaded ? events.length : "—",
                  note: "Published events",
                },
              ].map((item) => (
                <div key={item.title} className={cardClass}>
                  <p className="text-sm text-slate-500">{item.title}</p>
                  <h4 className="my-3 text-2xl font-bold text-blue-950">
                    {item.value}
                  </h4>
                  <p className="text-sm text-slate-400">{item.note}</p>
                </div>
              ))}
            </section>

            <section className={`${cardClass} mb-8`}>
              <h3 className="mb-4 text-xl font-bold text-blue-950">
                Quick Actions
              </h3>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {menuItems.slice(1).map((item) => (
                  <button
                    key={item}
                    onClick={() => selectMenu(item)}
                    className="rounded-lg border border-slate-200 p-4 text-left transition hover:border-yellow-500 hover:bg-yellow-50"
                  >
                    <span className="font-semibold text-blue-950">
                      {item}
                    </span>

                    <p className="mt-1 text-sm text-slate-500">
                      {item === "Prayer Requests"
                        ? "Send a prayer request"
                        : item === "My Contributions"
                          ? "Submit and view your gifts"
                          : item === "Events"
                            ? "Discover upcoming church events"
                            : `View and manage ${item.toLowerCase()}`}
                    </p>
                  </button>
                ))}
              </div>
            </section>

            <section className={cardClass}>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-xl font-bold text-blue-950">
                  Upcoming Events
                </h3>

                <button
                  onClick={() => selectMenu("Events")}
                  className="text-sm font-semibold text-blue-700 hover:underline"
                >
                  View all
                </button>
              </div>

              {eventsError ? (
                <Notice>{eventsError}</Notice>
              ) : events.length === 0 ? (
                <p className="text-slate-500">
                  No published events available yet.
                </p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {events.slice(0, 4).map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {activeMenu === "My Profile" && (
          <section className={`${cardClass} sm:p-8`}>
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
                className={buttonClass}
              >
                {isEditing ? "Cancel Editing" : "Edit Profile"}
              </button>
            </div>

            {profileMessage && (
              <div className="mb-5">
                <Notice
                  type={
                    profileMessage.startsWith("Profile updated")
                      ? "success"
                      : "error"
                  }
                >
                  {profileMessage}
                </Notice>
              </div>
            )}

            <form
              onSubmit={handleSaveProfile}
              className="grid gap-5 sm:grid-cols-2"
            >
              {(
                [
                  { label: "Full Name", key: "fullName", type: "text" },
                  { label: "Email Address", key: "email", type: "email" },
                  { label: "Phone Number", key: "phone", type: "tel" },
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
                    label: "Membership ID",
                    key: "membershipId",
                    type: "text",
                  },
                  { label: "Ministry", key: "ministry", type: "text" },
                  { label: "Branch", key: "branch", type: "text" },
                ] as const
              ).map((field) => (
                <label key={field.key} className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-700">
                    {field.label}
                  </span>

                  <input
                    type={field.type}
                    value={profile[field.key]}
                    disabled={
                      !isEditing ||
                      field.key === "email" ||
                      field.key === "membershipId" ||
                      field.key === "branch"
                    }
                    onChange={(e) =>
                      setProfile((old) => ({
                        ...old,
                        [field.key]: e.target.value,
                      }))
                    }
                    className={inputClass}
                  />
                </label>
              ))}

              <label>
                <span className="mb-2 block text-sm font-semibold text-slate-700">
                  Gender
                </span>

                <select
                  value={profile.gender}
                  disabled={!isEditing}
                  onChange={(e) =>
                    setProfile((old) => ({
                      ...old,
                      gender: e.target.value,
                    }))
                  }
                  className={inputClass}
                >
                  <option value="">Select Gender</option>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Prefer not to say</option>
                </select>
              </label>

              {isEditing && (
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="rounded-lg bg-yellow-500 px-6 py-3 font-bold text-blue-950 disabled:opacity-60"
                  >
                    {savingProfile ? "Saving..." : "Save Profile"}
                  </button>
                </div>
              )}
            </form>
          </section>
        )}

        {activeMenu === "My Attendance" && (
          <section className="space-y-6">
            <div className="rounded-xl bg-gradient-to-r from-blue-950 to-blue-800 p-6 text-white">
              <h3 className="text-2xl font-bold">
                My Attendance Summary
              </h3>
              <p className="mt-2 text-blue-100">
                Your recorded church services.
              </p>
            </div>

            {attendanceError && <Notice>{attendanceError}</Notice>}

            <div className="grid gap-5 sm:grid-cols-4">
              {[
                {
                  label: "Total Records",
                  value: attendance.length,
                  color: "text-blue-950",
                },
                {
                  label: "Present",
                  value: attendanceStats.present,
                  color: "text-green-600",
                },
                {
                  label: "Late",
                  value: attendanceStats.late,
                  color: "text-yellow-600",
                },
                {
                  label: "Absent",
                  value: attendanceStats.absent,
                  color: "text-red-600",
                },
              ].map((item) => (
                <div key={item.label} className={cardClass}>
                  <p className="text-sm text-slate-500">{item.label}</p>
                  <p className={`mt-2 text-3xl font-bold ${item.color}`}>
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            <div className={cardClass}>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-bold text-blue-950">
                  Attendance History
                </h3>

                <button
                  onClick={() => void loadAttendance()}
                  disabled={loadingAttendance}
                  className="rounded-lg border border-blue-950 px-4 py-2 text-sm font-semibold text-blue-950 disabled:opacity-50"
                >
                  {loadingAttendance ? "Refreshing..." : "Refresh"}
                </button>
              </div>

              {loadingAttendance ? (
                <p className="text-slate-500">Loading attendance...</p>
              ) : attendance.length === 0 ? (
                <p className="text-slate-500">
                  No attendance records found.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b text-sm text-slate-500">
                        <th className="px-3 py-3">Date</th>
                        <th className="px-3 py-3">Service</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-3 py-3">Notes</th>
                      </tr>
                    </thead>

                    <tbody>
                      {attendance.map((row) => (
                        <tr
                          key={row.id}
                          className="border-b last:border-0"
                        >
                          <td className="px-3 py-4 text-sm">
                            {dateLabel(row.service_date)}
                          </td>
                          <td className="px-3 py-4 text-sm font-medium text-blue-950">
                            {row.service_type}
                          </td>
                          <td className="px-3 py-4 text-sm">
                            {row.status}
                          </td>
                          <td className="px-3 py-4 text-sm text-slate-500">
                            {row.notes || "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}

        {activeMenu === "My Contributions" && (
          <section className="space-y-6">
            <div className="rounded-xl bg-gradient-to-r from-blue-950 to-blue-800 p-6 text-white">
              <h3 className="text-2xl font-bold">My Contributions</h3>
              <p className="mt-2 text-blue-100">
                Submit a contribution record and review your giving history.
              </p>
            </div>

            <div className={`${cardClass} sm:p-8`}>
              <h3 className="text-xl font-bold text-blue-950">
                Record a Contribution
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                This records a contribution declaration; it does not charge
                your Mobile Money wallet or bank account.
              </p>

              {contributionMessage && (
                <div className="mt-4">
                  <Notice type="success">{contributionMessage}</Notice>
                </div>
              )}

              {contributionError && (
                <div className="mt-4">
                  <Notice>{contributionError}</Notice>
                </div>
              )}

              <form
                onSubmit={handleContributionSubmit}
                className="mt-6 grid gap-5 sm:grid-cols-2"
              >
                <label>
                  <span className="mb-2 block text-sm font-semibold">
                    Contribution Type
                  </span>
                  <select
                    value={contributionType}
                    onChange={(e) => setContributionType(e.target.value)}
                    className={inputClass}
                  >
                    <option>Tithe</option>
                    <option>Offering</option>
                    <option>Donation</option>
                    <option>Building Fund</option>
                    <option>Thanksgiving</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  <span className="mb-2 block text-sm font-semibold">
                    Amount
                  </span>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={contributionAmount}
                    onChange={(e) => setContributionAmount(e.target.value)}
                    placeholder="Enter amount"
                    className={inputClass}
                  />
                </label>

                <label>
                  <span className="mb-2 block text-sm font-semibold">
                    Currency
                  </span>
                  <select
                    value={contributionCurrency}
                    onChange={(e) =>
                      setContributionCurrency(e.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="GHS">GHS - Ghana Cedi</option>
                    <option value="USD">USD - US Dollar</option>
                    <option value="GBP">GBP - British Pound</option>
                    <option value="EUR">EUR - Euro</option>
                  </select>
                </label>

                <label>
                  <span className="mb-2 block text-sm font-semibold">
                    Contribution Date
                  </span>
                  <input
                    type="date"
                    required
                    value={contributionDate}
                    onChange={(e) => setContributionDate(e.target.value)}
                    className={inputClass}
                  />
                </label>

                <label>
                  <span className="mb-2 block text-sm font-semibold">
                    Payment Method
                  </span>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className={inputClass}
                  >
                    <option>Mobile Money</option>
                    <option>Cash</option>
                    <option>Bank Transfer</option>
                    <option>Cheque</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  <span className="mb-2 block text-sm font-semibold">
                    Notes (Optional)
                  </span>
                  <input
                    value={contributionNotes}
                    onChange={(e) => setContributionNotes(e.target.value)}
                    placeholder="Add a note"
                    className={inputClass}
                  />
                </label>

                <div className="sm:col-span-2">
                  <button
                    disabled={submittingContribution}
                    className="rounded-lg bg-yellow-500 px-6 py-3 font-bold text-blue-950 disabled:opacity-60"
                  >
                    {submittingContribution
                      ? "Submitting..."
                      : "Submit Contribution"}
                  </button>
                </div>
              </form>
            </div>

            <div className={cardClass}>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-bold text-blue-950">
                  Contribution History
                </h3>

                <button
                  onClick={() => void loadContributions()}
                  disabled={loadingContributions}
                  className="rounded-lg border border-blue-950 px-4 py-2 text-sm font-semibold text-blue-950"
                >
                  {loadingContributions ? "Refreshing..." : "Refresh"}
                </button>
              </div>

              {Object.keys(contributionTotals).length > 0 && (
                <div className="mb-5 flex flex-wrap gap-3">
                  {Object.entries(contributionTotals).map(
                    ([currency, total]) => (
                      <div
                        key={currency}
                        className="rounded-lg bg-green-50 px-4 py-3"
                      >
                        <p className="text-xs text-green-700">
                          Total {currency}
                        </p>
                        <p className="font-bold text-green-900">
                          {moneyLabel(total, currency)}
                        </p>
                      </div>
                    )
                  )}
                </div>
              )}

              {contributionError && <Notice>{contributionError}</Notice>}

              {loadingContributions ? (
                <p className="text-slate-500">Loading contributions...</p>
              ) : contributions.length === 0 ? (
                <p className="text-slate-500">
                  You have no contribution records yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b text-sm text-slate-500">
                        <th className="px-3 py-3">Date</th>
                        <th className="px-3 py-3">Type</th>
                        <th className="px-3 py-3">Amount</th>
                        <th className="px-3 py-3">Payment</th>
                        <th className="px-3 py-3">Notes</th>
                      </tr>
                    </thead>

                    <tbody>
                      {contributions.map((item) => (
                        <tr
                          key={item.id}
                          className="border-b last:border-0"
                        >
                          <td className="px-3 py-4 text-sm">
                            {dateLabel(item.contribution_date)}
                          </td>
                          <td className="px-3 py-4 text-sm">
                            {item.contribution_type}
                          </td>
                          <td className="px-3 py-4 text-sm font-bold text-green-700">
                            {moneyLabel(Number(item.amount), item.currency)}
                          </td>
                          <td className="px-3 py-4 text-sm">
                            {item.payment_method || "—"}
                          </td>
                          <td className="px-3 py-4 text-sm text-slate-500">
                            {item.notes || "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}

        {activeMenu === "Prayer Requests" && (
          <section className="space-y-6">
            <div className="rounded-xl bg-gradient-to-r from-blue-950 to-blue-800 p-8 text-white">
              <p className="font-semibold text-yellow-400">
                We believe in prayer
              </p>

              <h3 className="mt-2 text-2xl font-bold">
                Share Your Prayer Request
              </h3>

              <p className="mt-3 max-w-2xl text-blue-100">
                Send your request to the church and follow its status as the
                church team prays with you.
              </p>
            </div>

            <div className={`${cardClass} sm:p-8`}>
              <h3 className="text-xl font-bold text-blue-950">
                Submit a Prayer Request
              </h3>

              {prayerMessage && (
                <div className="mt-4">
                  <Notice type="success">{prayerMessage}</Notice>
                </div>
              )}

              {prayerError && (
                <div className="mt-4">
                  <Notice>{prayerError}</Notice>
                </div>
              )}

              <form onSubmit={handlePrayerSubmit} className="mt-5">
                <textarea
                  value={prayerText}
                  onChange={(e) => setPrayerText(e.target.value)}
                  rows={5}
                  maxLength={3000}
                  required
                  placeholder="Write your prayer request here..."
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-slate-400">
                  {prayerText.length}/3000 characters
                </p>

                <button
                  disabled={submittingPrayer}
                  className="mt-4 rounded-lg bg-yellow-500 px-6 py-3 font-bold text-blue-950 disabled:opacity-60"
                >
                  {submittingPrayer
                    ? "Submitting..."
                    : "Submit Prayer Request"}
                </button>
              </form>
            </div>

            <div className={cardClass}>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-bold text-blue-950">
                  My Prayer Requests
                </h3>

                <button
                  onClick={() => void loadPrayerRequests()}
                  disabled={loadingPrayer}
                  className="rounded-lg border border-blue-950 px-4 py-2 text-sm font-semibold text-blue-950"
                >
                  {loadingPrayer ? "Refreshing..." : "Refresh"}
                </button>
              </div>

              {prayerError && <Notice>{prayerError}</Notice>}

              {loadingPrayer ? (
                <p className="text-slate-500">
                  Loading your prayer requests...
                </p>
              ) : prayerRequests.length === 0 ? (
                <p className="text-slate-500">
                  You have not submitted any prayer requests yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {prayerRequests.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-xl border border-slate-200 p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-slate-500">
                          {dateLabel(item.created_at)}
                        </p>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            item.status === "Answered"
                              ? "bg-green-100 text-green-700"
                              : item.status === "Praying"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>

                      <p className="mt-3 whitespace-pre-wrap text-slate-700">
                        {item.request}
                      </p>

                      {item.admin_notes && (
                        <div className="mt-4 rounded-lg bg-blue-50 p-4">
                          <p className="font-bold text-blue-950">
                            Church Administration Response
                          </p>
                          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                            {item.admin_notes}
                          </p>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {activeMenu === "My Ministries" && (
          <section className="space-y-6">
            <div className="rounded-xl bg-gradient-to-r from-blue-950 to-blue-800 p-8 text-white">
              <p className="font-semibold text-yellow-400">
                Find your place to serve
              </p>

              <h3 className="mt-2 text-2xl font-bold">
                My Church Ministry
              </h3>

              <p className="mt-3 text-blue-100">
                Your ministry and branch information from your membership
                profile.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className={cardClass}>
                <p className="text-sm text-slate-500">Assigned Ministry</p>
                <h3 className="mt-3 text-2xl font-bold text-blue-950">
                  {profile.ministry || "No Ministry Assigned"}
                </h3>
                <p className="mt-3 text-sm text-slate-500">
                  Your current ministry assignment.
                </p>
              </div>

              <div className={cardClass}>
                <p className="text-sm text-slate-500">Church Branch</p>
                <h3 className="mt-3 text-2xl font-bold text-blue-950">
                  {profile.branch || "No Branch Recorded"}
                </h3>
                <p className="mt-3 text-sm text-slate-500">
                  Your registered church branch.
                </p>
              </div>
            </div>

            <div className={cardClass}>
              <h3 className="text-xl font-bold text-blue-950">
                Need to update your ministry?
              </h3>

              <p className="mt-3 leading-7 text-slate-600">
                Your ministry assignment is managed by the church
                administration. If you would like to join a ministry or change
                your assignment, contact your church administrator.
              </p>

              <button
                onClick={() => selectMenu("My Profile")}
                className={`mt-5 ${buttonClass}`}
              >
                View My Profile
              </button>
            </div>
          </section>
        )}

        {activeMenu === "Events" && (
          <section className="space-y-6">
            <div className="rounded-xl bg-gradient-to-r from-blue-950 to-blue-800 p-8 text-white">
              <p className="font-semibold text-yellow-400">
                Stay connected with your church
              </p>

              <h3 className="mt-2 text-2xl font-bold">
                Church Events and Activities
              </h3>

              <p className="mt-3 text-blue-100">
                Discover upcoming programmes published by your church
                administration.
              </p>
            </div>

            <div className={cardClass}>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-xl font-bold text-blue-950">
                    Published Church Events
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Published events appear here when their scheduled
                    publishing time arrives.
                  </p>
                </div>

                <button
                  onClick={() => void loadEvents()}
                  disabled={loadingEvents}
                  className="rounded-lg border border-blue-950 px-4 py-2 text-sm font-semibold text-blue-950 disabled:opacity-50"
                >
                  {loadingEvents ? "Refreshing..." : "Refresh Events"}
                </button>
              </div>

              {eventsError && <Notice>{eventsError}</Notice>}

              {loadingEvents && events.length === 0 ? (
                <p className="text-slate-500">
                  Loading church events...
                </p>
              ) : events.length === 0 ? (
                <div className="rounded-lg bg-slate-50 p-8 text-center">
                  <div className="mb-3 text-4xl">📅</div>

                  <h4 className="text-lg font-bold text-blue-950">
                    No Events Available
                  </h4>

                  <p className="mt-2 text-sm text-slate-500">
                    There are no published events available at the moment.
                    Please check again later.
                  </p>
                </div>
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {events.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        <footer className="mt-10 border-t border-slate-200 py-6 text-center text-sm text-slate-500">
          <p>ChurchConnect Member Portal</p>
          <p className="mt-1">Grow in Faith. Connect. Serve.</p>
        </footer>
      </main>
    </div>
  );
}
