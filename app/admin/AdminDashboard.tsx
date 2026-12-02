
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "../lib/supabase";
import ChurchLoader from "../ChurchLoader";
import ActivityAnalytics from "./ActivityAnalytics";
import ChurchThemeManager from "./ChurchThemeManager";

type ActivityPeriod = 7 | 30 | 90;

type ActivityBucket = {
  label: string;
  rangeLabel: string;
  attendanceCount: number;
  contributionCount: number;
};

type Member = {
  id: string;
  full_name: string | null;
  email: string;
  membership_id: string | null;
  role: string;
  is_pastor: boolean;
};

type RecentContribution = {
  id: string;
  amount: number | string;
  currency: string;
  contribution_type: string;
  contribution_date: string;
  created_at: string;
};

type PrayerRequest = {
  id: string;
  member_id: string;
  request: string;
  status: "Pending" | "Praying" | "Answered";
  admin_notes: string | null;
  created_at: string;
  member_name: string;
  membership_id: string | null;
};

type ChurchEvent = {
  id: string;
  title: string;
  description: string | null;
  event_date: string;
  location: string | null;
  status: "Draft" | "Published" | "Cancelled";
  flyer_url: string | null;
  publish_at: string;
  created_at: string;
};

type DashboardStats = {
  totalMembers: number;
  newMembersThisMonth: number;
  attendanceRecords: number;
  totalContributions: number;
};

const emptyEventForm = {
  title: "",
  description: "",
  event_date: "",
  location: "",
  publish_at: "",
  status: "Draft" as "Draft" | "Published" | "Cancelled",
};

function toLocalDateTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16);
}

function formatDateTime(value: string) {
  if (!value) return "Not available";

  return new Date(value).toLocaleString("en-GH", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function AdminDashboard({
  view = "overview",
}: {
  view?: "overview" | "events";
}) {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [adminName, setAdminName] = useState("");
  const [currentAdminId, setCurrentAdminId] = useState("");
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [isPastor, setIsPastor] = useState(false);

  const [members, setMembers] = useState<Member[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);

  const [stats, setStats] = useState<DashboardStats>({
    totalMembers: 0,
    newMembersThisMonth: 0,
    attendanceRecords: 0,
    totalContributions: 0,
  });

  const [contributionTotals, setContributionTotals] =
    useState<Record<string, number>>({});

  const [recentContributions, setRecentContributions] =
    useState<RecentContribution[]>([]);

  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState("");

  const [activityPeriod, setActivityPeriod] =
    useState<ActivityPeriod>(30);
  const [activityBuckets, setActivityBuckets] =
    useState<ActivityBucket[]>([]);
  const [activityContributionCount, setActivityContributionCount] =
    useState(0);
  const [activityContributionTotals, setActivityContributionTotals] =
    useState<Record<string, number>>({});
  const [loadingActivity, setLoadingActivity] = useState(true);
  const [activityError, setActivityError] = useState("");

  // Prayer requests
  const [prayerRequests, setPrayerRequests] = useState<PrayerRequest[]>([]);
  const [loadingPrayerRequests, setLoadingPrayerRequests] = useState(true);
  const [prayerError, setPrayerError] = useState("");
  const [savingPrayerId, setSavingPrayerId] = useState("");
  const [prayerFilter, setPrayerFilter] = useState("All");
  const [prayerSearch, setPrayerSearch] = useState("");

  // Events
  const [events, setEvents] = useState<ChurchEvent[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [eventError, setEventError] = useState("");
  const [eventSuccess, setEventSuccess] = useState("");
  const [savingEvent, setSavingEvent] = useState(false);
  const [deletingEventId, setDeletingEventId] = useState("");
  const [editingEventId, setEditingEventId] = useState("");
  const [eventFlyer, setEventFlyer] = useState<File | null>(null);
  const [eventSearch, setEventSearch] = useState("");
  const [eventFilter, setEventFilter] = useState("All");

  const [eventForm, setEventForm] = useState(emptyEventForm);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          router.replace("/login");
          return;
        }

        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("full_name, role, is_pastor")
          .eq("id", user.id)
          .single();

        if (
          profileError ||
          !profile ||
          !["admin", "super_admin"].includes(profile.role)
        ) {
          router.replace("/dashboard");
          return;
        }

        setAdminName(profile.full_name || "Administrator");
        setCurrentAdminId(user.id);

        const superAdmin = profile.role === "super_admin";
        const pastor = profile.role === "admin" && profile.is_pastor === true;
        const canViewPrayerRequests = superAdmin || pastor;

        setIsSuperAdmin(superAdmin);
        setIsPastor(pastor);

        if (view === "events") {
          await loadEvents();
          return;
        }

        await Promise.all([
          loadStatistics(),
          loadActivity(30),
          canViewPrayerRequests
            ? loadPrayerRequests()
            : Promise.resolve(),
        ]);

        if (!canViewPrayerRequests) {
          setPrayerRequests([]);
          setLoadingPrayerRequests(false);
        }

        if (superAdmin) {
          setLoadingMembers(true);

          const { data: memberData, error: memberError } = await supabase
            .from("profiles")
            .select("id, full_name, email, membership_id, role, is_pastor")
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

    loadDashboard();
  }, [router, view]);

  async function loadStatistics() {
    setLoadingStats(true);
    setStatsError("");

    try {
      const now = new Date();
      const monthStart = new Date(
        now.getFullYear(),
        now.getMonth(),
        1
      ).toISOString();
      const nextMonthStart = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        1
      ).toISOString();

      const [
        membersResult,
        newMembersResult,
        attendanceResult,
        contributionsResult,
        recentResult,
      ] = await Promise.all([
        supabase
          .from("profiles")
          .select("*", { count: "exact", head: true })
          .eq("role", "member")
          .eq("approval_status", "approved"),

        supabase
          .from("profiles")
          .select("*", { count: "exact", head: true })
          .eq("role", "member")
          .gte("created_at", monthStart)
          .lt("created_at", nextMonthStart),

        supabase
          .from("attendance")
          .select("*", { count: "exact", head: true }),

        supabase
          .from("contributions")
          .select("amount, currency"),

        supabase
          .from("contributions")
          .select(
            "id, amount, currency, contribution_type, contribution_date, created_at"
          )
          .order("created_at", { ascending: false })
          .limit(6),
      ]);

      setStats({
        totalMembers: membersResult.count || 0,
        newMembersThisMonth: newMembersResult.count || 0,
        attendanceRecords: attendanceResult.count || 0,
        totalContributions: contributionsResult.error
          ? 0
          : (contributionsResult.data || []).length,
      });

      if (!contributionsResult.error) {
        const totals: Record<string, number> = {};

        (contributionsResult.data || []).forEach((item) => {
          const currency = item.currency || "GHS";

          totals[currency] =
            (totals[currency] || 0) + Number(item.amount || 0);
        });

        setContributionTotals(totals);
      }

      if (!recentResult.error) {
        setRecentContributions(
          (recentResult.data || []) as RecentContribution[]
        );
      }

      if (
        membersResult.error ||
        newMembersResult.error ||
        attendanceResult.error ||
        contributionsResult.error ||
        recentResult.error
      ) {
        setStatsError(
          "Some dashboard statistics could not be loaded. Check the browser console."
        );
      }
    } catch (error) {
      console.error("Dashboard statistics error:", error);
      setStatsError("Unable to load dashboard statistics.");
    } finally {
      setLoadingStats(false);
    }
  }

  async function loadActivity(days: ActivityPeriod) {
    setLoadingActivity(true);
    setActivityError("");

    try {
      const endDate = new Date();
      const startDate = new Date(endDate);
      startDate.setDate(startDate.getDate() - days + 1);

      const toDateKey = (date: Date) =>
        `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

      const startKey = toDateKey(startDate);
      const endKey = toDateKey(endDate);
      const pageSize = 1000;
      const attendanceRows: { service_date: string }[] = [];
      const contributionRows: {
        contribution_date: string;
        amount: number;
        currency: string | null;
      }[] = [];

      let offset = 0;
      while (true) {
        const { data, error } = await supabase
          .from("attendance")
          .select("service_date")
          .gte("service_date", startKey)
          .lte("service_date", endKey)
          .order("service_date", { ascending: true })
          .range(offset, offset + pageSize - 1);

        if (error) throw error;

        const page = data || [];
        attendanceRows.push(...page);

        if (page.length < pageSize) break;
        offset += pageSize;
      }

      offset = 0;
      while (true) {
        const { data, error } = await supabase
          .from("contributions")
          .select("contribution_date, amount, currency")
          .gte("contribution_date", startKey)
          .lte("contribution_date", endKey)
          .order("contribution_date", { ascending: true })
          .range(offset, offset + pageSize - 1);

        if (error) throw error;

        const page = data || [];
        contributionRows.push(...page);

        if (page.length < pageSize) break;
        offset += pageSize;
      }

      const dailyActivity = new Map<
        string,
        { attendanceCount: number; contributionCount: number }
      >();

      const cursor = new Date(startDate);
      for (let index = 0; index < days; index += 1) {
        dailyActivity.set(toDateKey(cursor), {
          attendanceCount: 0,
          contributionCount: 0,
        });
        cursor.setDate(cursor.getDate() + 1);
      }

      attendanceRows.forEach((row) => {
        const activity = dailyActivity.get(row.service_date);
        if (activity) activity.attendanceCount += 1;
      });

      const totals: Record<string, number> = {};
      contributionRows.forEach((row) => {
        const activity = dailyActivity.get(row.contribution_date);
        if (activity) activity.contributionCount += 1;

        const currency = row.currency || "GHS";
        totals[currency] =
          (totals[currency] || 0) + Number(row.amount || 0);
      });

      const dailyRows = Array.from(dailyActivity.entries()).map(
        ([date, activity]) => ({ date, ...activity })
      );
      const bucketSize = days === 7 ? 1 : 7;
      const buckets: ActivityBucket[] = [];

      for (let index = 0; index < dailyRows.length; index += bucketSize) {
        const rows = dailyRows.slice(index, index + bucketSize);
        const firstDate = new Date(`${rows[0].date}T00:00:00`);
        const lastDate = new Date(`${rows[rows.length - 1].date}T00:00:00`);
        const formatDate = (date: Date) =>
          date.toLocaleDateString("en-GH", {
            day: "numeric",
            month: "short",
          });
        const startLabel = formatDate(firstDate);
        const endLabel = formatDate(lastDate);

        buckets.push({
          label: days === 7 ? startLabel : `${startLabel}–${endLabel}`,
          rangeLabel: `${rows[0].date}:${rows[rows.length - 1].date}`,
          attendanceCount: rows.reduce(
            (total, row) => total + row.attendanceCount,
            0
          ),
          contributionCount: rows.reduce(
            (total, row) => total + row.contributionCount,
            0
          ),
        });
      }

      setActivityBuckets(buckets);
      setActivityContributionCount(contributionRows.length);
      setActivityContributionTotals(totals);
    } catch (error) {
      console.error("Activity analytics error:", error);
      setActivityError(
        error instanceof Error
          ? error.message
          : "Unable to load activity analytics."
      );
      setActivityBuckets([]);
      setActivityContributionCount(0);
      setActivityContributionTotals({});
    } finally {
      setLoadingActivity(false);
    }
  }

  // Prayer request management
  async function loadPrayerRequests() {
    setLoadingPrayerRequests(true);
    setPrayerError("");

    try {
      const { data: requests, error } = await supabase
        .from("prayer_requests")
        .select("id, member_id, request, status, admin_notes, created_at")
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (!requests || requests.length === 0) {
        setPrayerRequests([]);
        return;
      }

      const memberIds = [
        ...new Set(requests.map((request) => request.member_id)),
      ];

      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("id, full_name, membership_id")
        .in("id", memberIds);

      if (profilesError) throw profilesError;

      const updatedRequests: PrayerRequest[] = requests.map((request) => {
        const member = (profiles || []).find(
          (profile) => profile.id === request.member_id
        );

        return {
          ...request,
          status: request.status as PrayerRequest["status"],
          member_name: member?.full_name || "Unknown Member",
          membership_id: member?.membership_id || null,
        };
      });

      setPrayerRequests(updatedRequests);
    } catch (error) {
      console.error("Prayer requests loading error:", error);

      setPrayerError(
        error instanceof Error
          ? error.message
          : "Unable to load prayer requests."
      );
    } finally {
      setLoadingPrayerRequests(false);
    }
  }

  function updatePrayerField(
    requestId: string,
    field: "status" | "admin_notes",
    value: string
  ) {
    setPrayerRequests((current) =>
      current.map((request) =>
        request.id === requestId
          ? { ...request, [field]: value }
          : request
      )
    );
  }

  async function savePrayerResponse(request: PrayerRequest) {
    setSavingPrayerId(request.id);

    try {
      const { error } = await supabase
        .from("prayer_requests")
        .update({
          status: request.status,
          admin_notes: request.admin_notes || null,
        })
        .eq("id", request.id);

      if (error) throw error;

      alert("Prayer request updated successfully.");
    } catch (error) {
      console.error("Prayer request update error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to update prayer request."
      );
    } finally {
      setSavingPrayerId("");
    }
  }

  // Events management
  async function loadEvents() {
    setLoadingEvents(true);
    setEventError("");

    try {
      const { data, error } = await supabase
        .from("events")
        .select(
          "id, title, description, event_date, location, status, flyer_url, publish_at, created_at"
        )
        .order("event_date", { ascending: true });

      if (error) throw error;

      setEvents((data || []) as ChurchEvent[]);
    } catch (error) {
      console.error("Events loading error:", error);

      setEventError(
        error instanceof Error
          ? error.message
          : "Unable to load events."
      );
    } finally {
      setLoadingEvents(false);
    }
  }

  function updateEventField(
    field: keyof typeof emptyEventForm,
    value: string
  ) {
    setEventForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function resetEventForm() {
    setEventForm(emptyEventForm);
    setEventFlyer(null);
    setEditingEventId("");

    const fileInput = document.getElementById(
      "event-flyer"
    ) as HTMLInputElement | null;

    if (fileInput) fileInput.value = "";
  }

  function editEvent(event: ChurchEvent) {
    setEditingEventId(event.id);

    setEventForm({
      title: event.title,
      description: event.description || "",
      event_date: toLocalDateTime(event.event_date),
      location: event.location || "",
      publish_at: toLocalDateTime(event.publish_at),
      status: event.status,
    });

    setEventFlyer(null);

    const fileInput = document.getElementById(
      "event-flyer"
    ) as HTMLInputElement | null;

    if (fileInput) fileInput.value = "";

    setEventError("");
    setEventSuccess("");

    document.getElementById("event-form")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  async function uploadEventFlyer(): Promise<string | null> {
    if (!eventFlyer) return null;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];

    if (!allowedTypes.includes(eventFlyer.type)) {
      throw new Error("Please upload a JPG, PNG, WEBP or PDF flyer.");
    }

    if (eventFlyer.size > 5 * 1024 * 1024) {
      throw new Error("The flyer must not be larger than 5 MB.");
    }

    const fileExtension =
      eventFlyer.name.split(".").pop()?.toLowerCase() || "jpg";

    const fileName = `${crypto.randomUUID()}.${fileExtension}`;
    const filePath = `events/${fileName}`;

    const { error } = await supabase.storage
      .from("event-flyers")
      .upload(filePath, eventFlyer, {
        cacheControl: "3600",
        upsert: false,
        contentType: eventFlyer.type,
      });

    if (error) throw error;

    const { data } = supabase.storage
      .from("event-flyers")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  async function saveEvent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSavingEvent(true);
    setEventError("");
    setEventSuccess("");

    try {
      if (!eventForm.title.trim()) {
        throw new Error("Please enter the event title.");
      }

      if (!eventForm.event_date || !eventForm.publish_at) {
        throw new Error("Please select the event date and publishing date.");
      }

      const eventDate = new Date(eventForm.event_date);
      const publishDate = new Date(eventForm.publish_at);

      if (
        Number.isNaN(eventDate.getTime()) ||
        Number.isNaN(publishDate.getTime())
      ) {
        throw new Error("Please enter valid event and publishing dates.");
      }

      let flyerUrl: string | null = null;

      if (eventFlyer) {
        flyerUrl = await uploadEventFlyer();
      }

      const eventData = {
        title: eventForm.title.trim(),
        description: eventForm.description.trim() || null,
        event_date: eventDate.toISOString(),
        location: eventForm.location.trim() || null,
        status: eventForm.status,
        publish_at: publishDate.toISOString(),
        ...(flyerUrl ? { flyer_url: flyerUrl } : {}),
      };

      if (editingEventId) {
        const { error } = await supabase
          .from("events")
          .update(eventData)
          .eq("id", editingEventId);

        if (error) throw error;

        setEventSuccess("Event updated successfully.");
      } else {
        const { error } = await supabase
          .from("events")
          .insert(eventData);

        if (error) throw error;

        setEventSuccess("Event created successfully.");
      }

      resetEventForm();
      await loadEvents();
    } catch (error) {
      console.error("Event saving error:", error);

      setEventError(
        error instanceof Error
          ? error.message
          : "Unable to save event."
      );
    } finally {
      setSavingEvent(false);
    }
  }

  async function updateEventStatus(
    event: ChurchEvent,
    status: "Draft" | "Published" | "Cancelled"
  ) {
    const action =
      status === "Published"
        ? "publish"
        : status === "Cancelled"
        ? "cancel"
        : "save as a draft";

    if (!window.confirm(`Are you sure you want to ${action} this event?`)) {
      return;
    }

    setEventError("");
    setEventSuccess("");

    const { error } = await supabase
      .from("events")
      .update({ status })
      .eq("id", event.id);

    if (error) {
      setEventError(error.message);
      return;
    }

    setEventSuccess(`Event ${action}ed successfully.`);
    await loadEvents();
  }

  async function deleteEvent(event: ChurchEvent) {
    if (
      !window.confirm(
        `Are you sure you want to permanently delete "${event.title}"?`
      )
    ) {
      return;
    }

    setDeletingEventId(event.id);
    setEventError("");
    setEventSuccess("");

    try {
      const { error } = await supabase
        .from("events")
        .delete()
        .eq("id", event.id);

      if (error) throw error;

      setEvents((current) =>
        current.filter((item) => item.id !== event.id)
      );

      if (editingEventId === event.id) resetEventForm();

      setEventSuccess("Event deleted successfully.");
    } catch (error) {
      setEventError(
        error instanceof Error
          ? error.message
          : "Unable to delete event."
      );
    } finally {
      setDeletingEventId("");
    }
  }

  function getEventDisplayStatus(event: ChurchEvent) {
    if (event.status === "Draft") return "Draft";
    if (event.status === "Cancelled") return "Cancelled";

    if (new Date(event.publish_at).getTime() > Date.now()) {
      return "Scheduled";
    }

    return "Published";
  }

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

    const memberBeingChanged = members.find((member) => member.id === memberId);

    if (!makeAdmin && memberBeingChanged?.is_pastor) {
      const { error: pastorError } = await supabase.rpc(
        "set_member_pastor_status",
        {
          target_user_id: memberId,
          make_pastor: false,
        }
      );

      if (pastorError) {
        alert(pastorError.message);
        return;
      }
    }

    const { error } = await supabase.rpc("set_member_admin_status", {
      target_user_id: memberId,
      make_admin: makeAdmin,
    });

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
              is_pastor: false,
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

  async function changePastorStatus(
    memberId: string,
    makePastor: boolean
  ) {
    if (!isSuperAdmin) {
      alert("Only the Super Admin can assign Pastor status.");
      return;
    }

    const member = members.find((item) => item.id === memberId);

    if (!member || member.role !== "admin") {
      alert("Pastor status can only be assigned to an Admin.");
      return;
    }

    const action = makePastor
      ? "assign Pastor status to this administrator"
      : "remove Pastor status from this administrator";

    if (!window.confirm(`Are you sure you want to ${action}?`)) return;

    const { error } = await supabase.rpc("set_member_pastor_status", {
      target_user_id: memberId,
      make_pastor: makePastor,
    });

    if (error) {
      alert(error.message);
      return;
    }

    setMembers((currentMembers) =>
      currentMembers.map((item) =>
        item.id === memberId
          ? { ...item, is_pastor: makePastor }
          : item
      )
    );

    alert(
      makePastor
        ? "Pastor status successfully assigned."
        : "Pastor status successfully removed."
    );
  }

  function formatAmount(amount: number | string, currency: string) {
    return `${currency} ${Number(amount || 0).toLocaleString("en-GH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  function formatDate(date: string) {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  const pendingPrayerCount = prayerRequests.filter(
    (request) => request.status === "Pending"
  ).length;

  const prayingPrayerCount = prayerRequests.filter(
    (request) => request.status === "Praying"
  ).length;

  const answeredPrayerCount = prayerRequests.filter(
    (request) => request.status === "Answered"
  ).length;

  const filteredPrayerRequests = prayerRequests.filter((request) => {
    const matchesStatus =
      prayerFilter === "All" || request.status === prayerFilter;

    const search = prayerSearch.toLowerCase();

    const matchesSearch =
      request.member_name.toLowerCase().includes(search) ||
      (request.membership_id || "").toLowerCase().includes(search) ||
      request.request.toLowerCase().includes(search);

    return matchesStatus && matchesSearch;
  });

  const filteredEvents = events.filter((event) => {
    const status = getEventDisplayStatus(event);

    const matchesStatus =
      eventFilter === "All" || status === eventFilter;

    const search = eventSearch.toLowerCase();

    const matchesSearch =
      event.title.toLowerCase().includes(search) ||
      (event.location || "").toLowerCase().includes(search) ||
      (event.description || "").toLowerCase().includes(search);

    return matchesStatus && matchesSearch;
  });

  if (loading) {
    return (
      <ChurchLoader
        fullScreen
        label="Checking administrator access..."
      />
    );
  }

  return (
    <div className="min-h-screen min-w-0 bg-gray-100">
      <header className="bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-950 px-4 py-4 text-white shadow sm:px-6 sm:py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {view === "events" ? "Event Management" : "ChurchConnect Admin"}
            </h1>

            <p className="mt-1 text-sm text-blue-200">
              {view === "events"
                ? "Create, schedule and manage church events."
                : isSuperAdmin
                ? "Super Administrator Dashboard"
                : isPastor
                ? "Pastor & Administrator Dashboard"
                : "Administrator Dashboard"}
            </p>
          </div>

          <span className="self-start rounded-full bg-blue-800 px-4 py-2 text-sm font-semibold sm:self-auto">
            {isSuperAdmin
              ? "Super Admin"
              : isPastor
              ? "Pastor Admin"
              : "Administrator"}
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
        {view === "overview" && (
          <>
        <div className="flex min-w-0 flex-col justify-between gap-5 rounded-2xl border border-blue-100 bg-gradient-to-br from-white via-white to-blue-50 p-5 shadow-sm sm:p-7 lg:flex-row lg:items-center">
          <div className="min-w-0">
            <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-blue-900">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-yellow-500"
              />
              Church administration
            </p>
            <h2 className="break-words text-2xl font-extrabold tracking-tight text-blue-950 lg:text-3xl">
              Welcome, {adminName}
            </h2>

            <p className="mt-2 text-gray-600">
              Here&apos;s an overview of your church management activities.
            </p>
          </div>

          <button
            onClick={() => window.location.reload()}
            className="w-full shrink-0 rounded-xl bg-blue-950 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-500 lg:w-auto"
          >
            Refresh Dashboard
          </button>
        </div>

        {(isSuperAdmin || isPastor) && <ChurchThemeManager />}

        {/* Dashboard Statistics */}
        <section className="mt-8">
          <h2 className="mb-4 text-xl font-bold text-gray-900">
            Church Overview
          </h2>

          {statsError && (
            <p className="mb-4 rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">
              {statsError}
            </p>
          )}

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl bg-white p-4 shadow sm:p-6">
              <p className="text-sm font-medium text-gray-500">
                Approved Members
              </p>
              <p className="mt-3 text-3xl font-bold text-blue-950">
                {loadingStats ? "..." : stats.totalMembers}
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Registered approved members
              </p>
            </div>

            <div className="rounded-xl bg-white p-4 shadow sm:p-6">
              <p className="text-sm font-medium text-gray-500">
                New Members This Month
              </p>
              <p className="mt-3 text-3xl font-bold text-indigo-700">
                {loadingStats ? "..." : stats.newMembersThisMonth}
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Member accounts registered this month
              </p>
            </div>

            <div className="rounded-xl bg-white p-4 shadow sm:p-6">
              <p className="text-sm font-medium text-gray-500">
                Attendance Records
              </p>
              <p className="mt-3 text-3xl font-bold text-green-700">
                {loadingStats ? "..." : stats.attendanceRecords}
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Total recorded attendance entries
              </p>
            </div>

            <div className="rounded-xl bg-white p-4 shadow sm:p-6">
              <p className="text-sm font-medium text-gray-500">
                Contribution Records
              </p>
              <p className="mt-3 text-3xl font-bold text-purple-700">
                {loadingStats ? "..." : stats.totalContributions}
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Total contribution entries
              </p>
            </div>
          </div>
        </section>

        <ActivityAnalytics
          period={activityPeriod}
          onPeriodChange={(period) => {
            setActivityPeriod(period);
            void loadActivity(period);
          }}
          buckets={activityBuckets}
          contributionCount={activityContributionCount}
          contributionTotals={Object.entries(activityContributionTotals).map(
            ([currency, amount]) => ({
              currency,
              amount: formatAmount(amount, currency),
            })
          )}
          loading={loadingActivity}
          error={activityError}
        />

        {/* Contribution Summary */}
        <section className="mt-8 rounded-xl bg-white p-4 shadow sm:p-6">
          <h2 className="text-xl font-bold text-gray-900">
            Contribution Summary
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Total recorded contributions, separated by currency.
          </p>

          {loadingStats ? (
            <ChurchLoader label="Loading contribution totals..." />
          ) : Object.keys(contributionTotals).length === 0 ? (
            <p className="mt-5 text-gray-500">
              No contribution records found.
            </p>
          ) : (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Object.entries(contributionTotals).map(
                ([currency, amount]) => (
                  <div
                    key={currency}
                    className="rounded-lg bg-gray-50 p-4"
                  >
                    <p className="text-sm text-gray-500">
                      {currency} Total
                    </p>
                    <p className="mt-2 text-2xl font-bold text-green-700">
                      {formatAmount(amount, currency)}
                    </p>
                  </div>
                )
              )}
            </div>
          )}
        </section>

        {/* Quick Actions */}
        <section className="mt-10">
          <h2 className="mb-5 text-xl font-bold text-gray-900">
            Quick Actions
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              href="/admin/members"
              className="rounded-xl bg-blue-950 p-5 text-white shadow transition hover:-translate-y-1 hover:bg-blue-900 sm:p-6"
            >
              <h3 className="text-lg font-bold">Manage Members</h3>
              <p className="mt-2 text-sm text-blue-100">
                View, search and manage church members.
              </p>
              <p className="mt-5 text-sm font-semibold">
                Open Members →
              </p>
            </Link>

            <Link
              href="/admin/events"
              className="rounded-xl bg-orange-600 p-5 text-white shadow transition hover:-translate-y-1 hover:bg-orange-700 sm:p-6"
            >
              <h3 className="text-lg font-bold">Event Management</h3>
              <p className="mt-2 text-sm text-orange-100">
                Create events, add flyers and schedule when they appear for members.
              </p>
              <p className="mt-5 text-sm font-semibold">
                Manage Events →
              </p>
            </Link>

            <Link
              href="/admin/attendance"
              className="rounded-xl bg-green-700 p-5 text-white shadow transition hover:-translate-y-1 hover:bg-green-800 sm:p-6"
            >
              <h3 className="text-lg font-bold">
                Record Attendance
              </h3>
              <p className="mt-2 text-sm text-green-100">
                Record and manage church service attendance.
              </p>
              <p className="mt-5 text-sm font-semibold">
                Open Attendance →
              </p>
            </Link>

            <Link
              href="/admin/contributions"
              className="rounded-xl bg-purple-800 p-5 text-white shadow transition hover:-translate-y-1 hover:bg-purple-900 sm:p-6"
            >
              <h3 className="text-lg font-bold">
                Manage Contributions
              </h3>
              <p className="mt-2 text-sm text-purple-100">
                Record and manage member contributions.
              </p>
              <p className="mt-5 text-sm font-semibold">
                Open Contributions →
              </p>
            </Link>

            <Link
              href="/admin/gallery"
              className="rounded-xl bg-pink-700 p-5 text-white shadow transition hover:-translate-y-1 hover:bg-pink-800 sm:p-6"
            >
              <h3 className="text-lg font-bold">
                Gallery Management
              </h3>
              <p className="mt-2 text-sm text-pink-100">
                Upload church photographs, manage descriptions and delete uploaded pictures.
              </p>
              <p className="mt-5 text-sm font-semibold">
                Manage Gallery →
              </p>
            </Link>
          </div>
        </section>
          </>
        )}

        {view === "events" && (
        <section className="rounded-xl bg-white p-4 shadow sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Events Management
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Create events, upload flyers and schedule when members can see them.
              </p>
            </div>

            <button
              type="button"
              onClick={loadEvents}
              disabled={loadingEvents}
              className="rounded-lg bg-blue-950 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
            >
              {loadingEvents ? "Refreshing..." : "Refresh Events"}
            </button>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Total Events",
                count: events.length,
                color: "text-blue-800",
                background: "bg-blue-50",
              },
              {
                label: "Published",
                count: events.filter(
                  (event) => getEventDisplayStatus(event) === "Published"
                ).length,
                color: "text-green-700",
                background: "bg-green-50",
              },
              {
                label: "Scheduled",
                count: events.filter(
                  (event) => getEventDisplayStatus(event) === "Scheduled"
                ).length,
                color: "text-purple-700",
                background: "bg-purple-50",
              },
              {
                label: "Drafts",
                count: events.filter(
                  (event) => event.status === "Draft"
                ).length,
                color: "text-orange-700",
                background: "bg-orange-50",
              },
            ].map((item) => (
              <div
                key={item.label}
                className={`rounded-lg p-4 ${item.background}`}
              >
                <p className={`text-sm font-medium ${item.color}`}>
                  {item.label}
                </p>
                <p className={`mt-2 text-3xl font-bold ${item.color}`}>
                  {loadingEvents ? "..." : item.count}
                </p>
              </div>
            ))}
          </div>

          {/* Event Creation Form */}
          <div
            id="event-form"
            className="mt-8 rounded-xl border border-gray-200 p-4 sm:p-5"
          >
            <h3 className="text-xl font-bold text-gray-900">
              {editingEventId ? "Edit Event" : "Create New Event"}
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Fill in the event details and choose when it should appear on members&apos; dashboards.
            </p>

            <form onSubmit={saveEvent} className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Event Title *
                </label>

                <input
                  type="text"
                  required
                  value={eventForm.title}
                  onChange={(e) =>
                    updateEventField("title", e.target.value)
                  }
                  placeholder="e.g. Annual Church Convention"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-700"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Event Description
                </label>

                <textarea
                  rows={4}
                  value={eventForm.description}
                  onChange={(e) =>
                    updateEventField("description", e.target.value)
                  }
                  placeholder="Describe the event..."
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-700"
                />
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Event Date and Start Time *
                  </label>

                  <input
                    type="datetime-local"
                    required
                    value={eventForm.event_date}
                    onChange={(e) =>
                      updateEventField("event_date", e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Event Location
                  </label>

                  <input
                    type="text"
                    value={eventForm.location}
                    onChange={(e) =>
                      updateEventField("location", e.target.value)
                    }
                    placeholder="e.g. Main Church Auditorium"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
                  />
                </div>
              </div>

              <div className="rounded-lg bg-blue-50 p-4">
                <h4 className="font-bold text-blue-950">
                  Member Dashboard Publishing Schedule
                </h4>

                <p className="mt-1 text-sm text-blue-800">
                  Choose the exact date and time members should start seeing this event.
                </p>

                <div className="mt-4">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Publish Date and Time *
                  </label>

                  <input
                    type="datetime-local"
                    required
                    value={eventForm.publish_at}
                    onChange={(e) =>
                      updateEventField("publish_at", e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Event Flyer (Optional)
                </label>

                <input
                  id="event-flyer"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
                  onChange={(e) =>
                    setEventFlyer(e.target.files?.[0] || null)
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700"
                />

                <p className="mt-1 text-xs text-gray-500">
                  JPG, PNG, WEBP or PDF. Maximum size: 5 MB.
                  {editingEventId
                    ? " Leave empty to keep the existing flyer."
                    : ""}
                </p>

                {eventFlyer && (
                  <p className="mt-2 text-sm font-medium text-green-700">
                    Selected: {eventFlyer.name}
                  </p>
                )}

                {editingEventId &&
                  events.find((event) => event.id === editingEventId)
                    ?.flyer_url && (
                    <a
                      href={
                        events.find(
                          (event) => event.id === editingEventId
                        )?.flyer_url || "#"
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-block text-sm font-semibold text-blue-700 underline"
                    >
                      View current flyer
                    </a>
                  )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Event Status
                </label>

                <select
                  value={eventForm.status}
                  onChange={(e) =>
                    updateEventField("status", e.target.value)
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
                >
                  <option value="Draft">Save as Draft</option>
                  <option value="Published">
                    Publish / Schedule Event
                  </option>
                  <option value="Cancelled">Cancelled</option>
                </select>

                <p className="mt-2 text-xs text-gray-500">
                  Select Publish / Schedule Event to make the event visible at the publishing date and time above.
                </p>
              </div>

              {eventError && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {eventError}
                </p>
              )}

              {eventSuccess && (
                <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                  {eventSuccess}
                </p>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={savingEvent}
                  className="rounded-lg bg-blue-950 px-6 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                >
                  {savingEvent
                    ? "Saving Event..."
                    : editingEventId
                    ? "Update Event"
                    : "Save Event"}
                </button>

                {editingEventId && (
                  <button
                    type="button"
                    onClick={resetEventForm}
                    className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-100"
                  >
                    Cancel Editing
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Events List */}
          <div className="mt-10">
            <h3 className="text-xl font-bold text-gray-900">
              All Church Events
            </h3>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={eventSearch}
                onChange={(e) => setEventSearch(e.target.value)}
                placeholder="Search event title, description or location..."
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900"
              />

              <select
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900"
              >
                <option value="All">All Events</option>
                <option value="Published">Published</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Draft">Drafts</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            {loadingEvents ? (
              <ChurchLoader label="Loading events..." />
            ) : filteredEvents.length === 0 ? (
              <p className="py-10 text-center text-gray-500">
                {events.length === 0
                  ? "No events have been created yet."
                  : "No events match your search or filter."}
              </p>
            ) : (
              <div className="mt-6 grid gap-5 lg:grid-cols-2">
                {filteredEvents.map((event) => {
                  const displayStatus = getEventDisplayStatus(event);

                  return (
                    <div
                      key={event.id}
                      className="overflow-hidden rounded-xl border border-gray-200 bg-white"
                    >
                      {event.flyer_url && (
                        <div className="border-b bg-gray-50 p-3">
                          {event.flyer_url.toLowerCase().includes(".pdf") ? (
                            <a
                              href={event.flyer_url}
                              target="_blank"
                              rel="noreferrer"
                              className="flex min-h-24 items-center justify-center gap-3 text-blue-800 hover:underline"
                            >
                              <span className="text-3xl">📄</span>
                              <span className="font-semibold">
                                View Event Flyer (PDF)
                              </span>
                            </a>
                          ) : (
                            <a
                              href={event.flyer_url}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <Image
                                src={event.flyer_url}
                                alt={`${event.title} flyer`}
                                width={1200}
                                height={800}
                                sizes="(max-width: 768px) 100vw, 50vw"
                                className="max-h-64 w-full rounded-lg object-contain"
                              />
                            </a>
                          )}
                        </div>
                      )}

                      <div className="p-5">
                        <div className="flex items-start justify-between gap-3">
                          <h4 className="text-lg font-bold text-gray-900">
                            {event.title}
                          </h4>

                          <span
                            className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                              displayStatus === "Published"
                                ? "bg-green-100 text-green-700"
                                : displayStatus === "Scheduled"
                                ? "bg-purple-100 text-purple-700"
                                : displayStatus === "Cancelled"
                                ? "bg-red-100 text-red-700"
                                : "bg-orange-100 text-orange-700"
                            }`}
                          >
                            {displayStatus}
                          </span>
                        </div>

                        {event.description && (
                          <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                            {event.description}
                          </p>
                        )}

                        <div className="mt-4 space-y-2 text-sm text-gray-600">
                          <p>
                            <strong>Event:</strong>{" "}
                            {formatDateTime(event.event_date)}
                          </p>

                          <p>
                            <strong>Location:</strong>{" "}
                            {event.location || "Not specified"}
                          </p>

                          <p>
                            <strong>Appears on dashboard:</strong>{" "}
                            {formatDateTime(event.publish_at)}
                          </p>
                        </div>

                        <div className="mt-5 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => editEvent(event)}
                            className="rounded-lg bg-blue-950 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                          >
                            Edit
                          </button>

                          {event.status !== "Published" && (
                            <button
                              type="button"
                              onClick={() =>
                                updateEventStatus(event, "Published")
                              }
                              className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"
                            >
                              Publish
                            </button>
                          )}

                          {event.status !== "Draft" && (
                            <button
                              type="button"
                              onClick={() =>
                                updateEventStatus(event, "Draft")
                              }
                              className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                            >
                              Make Draft
                            </button>
                          )}

                          {event.status !== "Cancelled" && (
                            <button
                              type="button"
                              onClick={() =>
                                updateEventStatus(event, "Cancelled")
                              }
                              className="rounded-lg bg-gray-600 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-700"
                            >
                              Cancel Event
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => deleteEvent(event)}
                            disabled={deletingEventId === event.id}
                            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                          >
                            {deletingEventId === event.id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
        )}

        {view === "overview" && (
          <>
        {/* Prayer Requests Management: Super Admin or Pastor Admin only */}
        {(isSuperAdmin || isPastor) && (
        <section className="mt-10 rounded-xl bg-white p-4 shadow sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Prayer Requests
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Review members&apos; requests, update their progress and send responses.
              </p>
            </div>

            <button
              onClick={loadPrayerRequests}
              disabled={loadingPrayerRequests}
              className="rounded-lg bg-blue-950 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
            >
              {loadingPrayerRequests ? "Refreshing..." : "Refresh Requests"}
            </button>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-orange-50 p-4">
              <p className="text-sm font-medium text-orange-700">Pending</p>
              <p className="mt-2 text-3xl font-bold text-orange-700">
                {loadingPrayerRequests ? "..." : pendingPrayerCount}
              </p>
            </div>

            <div className="rounded-lg bg-blue-50 p-4">
              <p className="text-sm font-medium text-blue-700">Praying</p>
              <p className="mt-2 text-3xl font-bold text-blue-700">
                {loadingPrayerRequests ? "..." : prayingPrayerCount}
              </p>
            </div>

            <div className="rounded-lg bg-green-50 p-4">
              <p className="text-sm font-medium text-green-700">Answered</p>
              <p className="mt-2 text-3xl font-bold text-green-700">
                {loadingPrayerRequests ? "..." : answeredPrayerCount}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={prayerSearch}
              onChange={(e) => setPrayerSearch(e.target.value)}
              placeholder="Search member, membership ID or request..."
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900"
            />

            <select
              value={prayerFilter}
              onChange={(e) => setPrayerFilter(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900"
            >
              <option value="All">All Requests</option>
              <option value="Pending">Pending</option>
              <option value="Praying">Praying</option>
              <option value="Answered">Answered</option>
            </select>
          </div>

          {prayerError && (
            <p className="mt-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {prayerError}
            </p>
          )}

          {loadingPrayerRequests ? (
            <ChurchLoader label="Loading prayer requests..." />
          ) : filteredPrayerRequests.length === 0 ? (
            <p className="py-10 text-center text-gray-500">
              {prayerRequests.length === 0
                ? "No prayer requests have been submitted yet."
                : "No requests match your search or selected filter."}
            </p>
          ) : (
            <div className="mt-6 space-y-5">
              {filteredPrayerRequests.map((request) => (
                <div
                  key={request.id}
                  className="rounded-xl border border-gray-200 p-5"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row">
                    <div>
                      <h3 className="font-bold text-gray-900">
                        {request.member_name}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        Membership ID: {request.membership_id || "Not assigned"}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        Submitted: {formatDate(request.created_at)}
                      </p>
                    </div>

                    <span
                      className={`h-fit rounded-full px-3 py-1 text-xs font-semibold ${
                        request.status === "Answered"
                          ? "bg-green-100 text-green-700"
                          : request.status === "Praying"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {request.status}
                    </span>
                  </div>

                  <div className="mt-4 rounded-lg bg-gray-50 p-4">
                    <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">
                      Prayer Request
                    </p>
                    <p className="whitespace-pre-wrap text-sm leading-6 text-gray-800">
                      {request.request}
                    </p>
                  </div>

                  <div className="mt-5">
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Update Request Status
                    </label>

                    <select
                      value={request.status}
                      onChange={(e) =>
                        updatePrayerField(
                          request.id,
                          "status",
                          e.target.value
                        )
                      }
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Praying">Praying</option>
                      <option value="Answered">Answered</option>
                    </select>
                  </div>

                  <div className="mt-4">
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Response to Member
                    </label>

                    <textarea
                      value={request.admin_notes || ""}
                      onChange={(e) =>
                        updatePrayerField(
                          request.id,
                          "admin_notes",
                          e.target.value
                        )
                      }
                      rows={3}
                      placeholder="Write a response or update for this member..."
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900"
                    />

                    <p className="mt-1 text-xs text-gray-500">
                      The member can read this response in their Prayer Requests section.
                    </p>
                  </div>

                  <button
                    onClick={() => savePrayerResponse(request)}
                    disabled={savingPrayerId === request.id}
                    className="mt-4 rounded-lg bg-blue-950 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                  >
                    {savingPrayerId === request.id
                      ? "Saving..."
                      : "Save Response"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
        )}

        {/* Recent Contributions */}
        <section className="mt-10 rounded-xl bg-white p-4 shadow sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Recent Contributions
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                The latest contribution records entered into ChurchConnect.
              </p>
            </div>

            <Link
              href="/admin/contributions"
              className="text-sm font-semibold text-blue-950 hover:underline"
            >
              View All Contributions →
            </Link>
          </div>

          {loadingStats ? (
            <ChurchLoader label="Loading recent contributions..." />
          ) : recentContributions.length === 0 ? (
            <p className="py-8 text-center text-gray-500">
              No contributions have been recorded yet.
            </p>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[600px] text-left">
                <thead>
                  <tr className="border-b bg-gray-50 text-sm text-gray-600">
                    <th className="p-3">Contribution Type</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Recorded</th>
                  </tr>
                </thead>

                <tbody>
                  {recentContributions.map((contribution) => (
                    <tr
                      key={contribution.id}
                      className="border-b last:border-0"
                    >
                      <td className="p-3 font-medium text-gray-800">
                        {contribution.contribution_type}
                      </td>

                      <td className="p-3 font-semibold text-green-700">
                        {formatAmount(
                          contribution.amount,
                          contribution.currency
                        )}
                      </td>

                      <td className="p-3 text-gray-600">
                        {formatDate(contribution.contribution_date)}
                      </td>

                      <td className="p-3 text-gray-600">
                        {formatDate(contribution.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Super Admin Management */}
        {isSuperAdmin && (
          <section className="mt-10 rounded-xl bg-white p-4 shadow sm:p-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                Admin Management
              </h2>

              <p className="mt-2 text-sm text-gray-600">
                Only the Super Admin can promote members, remove administrator access, and assign Pastor status to an Admin.
              </p>
            </div>

            {loadingMembers ? (
              <ChurchLoader label="Loading members..." />
            ) : (
              <div className="space-y-4">
                {members.map((member) => (
                  <div
                    key={member.id}
                    className="flex flex-col justify-between gap-4 rounded-lg border p-4 lg:flex-row lg:items-center"
                  >
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {member.full_name || "Unnamed Member"}
                      </h3>

                      <p className="text-sm text-gray-500">
                        {member.email}
                      </p>

                      <p className="text-sm text-gray-500">
                        Membership ID: {member.membership_id || "Not assigned"}
                      </p>

                      {member.is_pastor && member.role === "admin" && (
                        <span className="ml-2 mt-2 inline-block rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800">
                          Pastor
                        </span>
                      )}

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
                          ? member.is_pastor
                            ? "Pastor & Administrator"
                            : "Administrator"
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
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() =>
                              changePastorStatus(member.id, !member.is_pastor)
                            }
                            className={`rounded-lg px-4 py-2 text-sm font-semibold text-white ${
                              member.is_pastor
                                ? "bg-yellow-700 hover:bg-yellow-800"
                                : "bg-blue-700 hover:bg-blue-800"
                            }`}
                          >
                            {member.is_pastor ? "Remove Pastor" : "Make Pastor"}
                          </button>

                          <button
                            onClick={() =>
                              changeAdminStatus(member.id, false)
                            }
                            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                          >
                            Remove Admin
                          </button>
                        </div>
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
          </>
        )}
      </main>
    </div>
  );
}
