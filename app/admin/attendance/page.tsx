
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";

type Member = {
  id: string;
  full_name: string;
  membership_id: string | null;
  ministry: string | null;
};

type AttendanceStatus = "Present" | "Absent";

type AttendanceRecord = {
  id: string;
  member_id: string;
  service_date: string;
  service_type: string;
  status: string;
  notes: string | null;
};

function localDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function AdminAttendance() {
  const [members, setMembers] = useState<Member[]>([]);
  const [ministries, setMinistries] = useState<string[]>([]);
  const [attendance, setAttendance] = useState<
    Record<string, AttendanceStatus>
  >({});
  const [selectedMinistry, setSelectedMinistry] =
    useState("All Ministries");
  const [serviceDate, setServiceDate] = useState("");
  const [serviceType, setServiceType] = useState("Sunday Service");
  const [search, setSearch] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Attendance report states
  const [reportStart, setReportStart] = useState("");
  const [reportEnd, setReportEnd] = useState("");
  const [reportRecords, setReportRecords] = useState<AttendanceRecord[]>([]);
  const [reportMembers, setReportMembers] = useState<
    Record<string, Member>
  >({});
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState("");
  const [reportGenerated, setReportGenerated] = useState(false);

  const loadMembers = useCallback(() =>
    supabase.auth.getUser().then(async ({ data: authData }) => {

      if (!authData.user) {
        setError("Please log in first.");
        setLoading(false);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", authData.user.id)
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

      const { data, error: memberError } = await supabase
        .from("profiles")
        .select("id, full_name, membership_id, ministry")
        .eq("role", "member")
        .eq("approval_status", "approved")
        .order("full_name");

      if (memberError) {
        setError(memberError.message);
        setLoading(false);
        return;
      }

      const memberList = (data || []) as Member[];
      setMembers(memberList);

      const uniqueMinistries = Array.from(
        new Set(
          memberList
            .map((member) => member.ministry?.trim())
            .filter((ministry): ministry is string => Boolean(ministry))
        )
      ).sort();

      setMinistries(uniqueMinistries);

      const initialAttendance: Record<string, AttendanceStatus> = {};

      memberList.forEach((member) => {
        initialAttendance[member.id] = "Present";
      });

      setAttendance(initialAttendance);
      setLoading(false);
    }), []);

  function refreshMembers() {
    setLoading(true);
    setError("");
    void loadMembers();
  }

  useEffect(() => {
    void Promise.resolve().then(() => {
      const today = new Date();
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

      setServiceDate(localDate(today));
      setReportStart(localDate(firstDay));
      setReportEnd(localDate(today));
    });

    void loadMembers();
  }, [loadMembers]);

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const matchesMinistry =
        selectedMinistry === "All Ministries" ||
        member.ministry?.trim() === selectedMinistry;

      const matchesSearch =
        member.full_name.toLowerCase().includes(search.toLowerCase()) ||
        (member.membership_id || "")
          .toLowerCase()
          .includes(search.toLowerCase());

      return matchesMinistry && matchesSearch;
    });
  }, [members, selectedMinistry, search]);

  const presentCount = filteredMembers.filter(
    (member) => attendance[member.id] === "Present"
  ).length;

  const absentCount = filteredMembers.filter(
    (member) => attendance[member.id] === "Absent"
  ).length;

  function markAllPresent() {
    setAttendance((previous) => {
      const updated = { ...previous };

      filteredMembers.forEach((member) => {
        updated[member.id] = "Present";
      });

      return updated;
    });
  }

  function markAllAbsent() {
    setAttendance((previous) => {
      const updated = { ...previous };

      filteredMembers.forEach((member) => {
        updated[member.id] = "Absent";
      });

      return updated;
    });
  }

  async function saveAttendance(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!serviceDate) {
      setError("Please select the service date.");
      return;
    }

    if (filteredMembers.length === 0) {
      setError("There are no members in this selection.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    const memberIds = filteredMembers.map((member) => member.id);

    const { data: existingRecords, error: checkError } = await supabase
      .from("attendance")
      .select("member_id")
      .in("member_id", memberIds)
      .eq("service_date", serviceDate)
      .eq("service_type", serviceType);

    if (checkError) {
      setError("Could not check existing records: " + checkError.message);
      setSaving(false);
      return;
    }

    const existingIds = new Set(
      (existingRecords || []).map((record) => record.member_id)
    );

    const newRecords = filteredMembers
      .filter((member) => !existingIds.has(member.id))
      .map((member) => ({
        member_id: member.id,
        service_date: serviceDate,
        service_type: serviceType,
        status: attendance[member.id] || "Present",
        notes: notes.trim() || null,
      }));

    if (newRecords.length === 0) {
      setError(
        "Attendance has already been recorded for all selected members for this service."
      );
      setSaving(false);
      return;
    }

    const { error: insertError } = await supabase
      .from("attendance")
      .insert(newRecords);

    if (insertError) {
      setError("Could not save attendance: " + insertError.message);
      setSaving(false);
      return;
    }

    setMessage(
      `Successfully recorded attendance for ${newRecords.length} members.`
    );

    if (existingIds.size > 0) {
      setMessage(
        `Recorded ${newRecords.length} new records. ${existingIds.size} existing records were skipped to prevent duplicates.`
      );
    }

    setNotes("");
    setSaving(false);

    if (reportStart && reportEnd) {
      await loadAttendanceReport(reportStart, reportEnd);
    }
  }

  // Load attendance reports for a selected date range
  async function loadAttendanceReport(start: string, end: string) {
    if (!start || !end) {
      setReportError("Please select both report dates.");
      return;
    }

    if (start > end) {
      setReportError("The start date cannot be after the end date.");
      return;
    }

    setReportLoading(true);
    setReportError("");
    setReportGenerated(false);

    const { data, error: attendanceError } = await supabase
      .from("attendance")
      .select(
        "id, member_id, service_date, service_type, status, notes"
      )
      .gte("service_date", start)
      .lte("service_date", end)
      .order("service_date", { ascending: false });

    if (attendanceError) {
      setReportError(attendanceError.message);
      setReportLoading(false);
      return;
    }

    const records = (data || []) as AttendanceRecord[];
    setReportRecords(records);

    const memberIds = Array.from(
      new Set(records.map((record) => record.member_id))
    );

    if (memberIds.length === 0) {
      setReportMembers({});
      setReportGenerated(true);
      setReportLoading(false);
      return;
    }

    const { data: memberData, error: memberError } = await supabase
      .from("profiles")
      .select("id, full_name, membership_id, ministry")
      .in("id", memberIds);

    if (memberError) {
      setReportError(
        "Attendance loaded, but member names could not be loaded: " +
          memberError.message
      );
      setReportLoading(false);
      return;
    }

    const memberMap: Record<string, Member> = {};

    (memberData || []).forEach((member) => {
      memberMap[member.id] = member as Member;
    });

    setReportMembers(memberMap);
    setReportGenerated(true);
    setReportLoading(false);
  }

  function generateWeeklyReport() {
    const today = new Date();
    const day = today.getDay();
    const mondayOffset = day === 0 ? -6 : 1 - day;

    const monday = new Date(today);
    monday.setDate(today.getDate() + mondayOffset);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    const start = localDate(monday);
    const end = localDate(sunday);

    setReportStart(start);
    setReportEnd(end);
    loadAttendanceReport(start, end);
  }

  function generateMonthlyReport() {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    const start = localDate(firstDay);
    const end = localDate(lastDay);

    setReportStart(start);
    setReportEnd(end);
    loadAttendanceReport(start, end);
  }

  const reportPresent = reportRecords.filter(
    (record) => record.status.toLowerCase() === "present"
  ).length;

  const reportAbsent = reportRecords.filter(
    (record) => record.status.toLowerCase() === "absent"
  ).length;

  const reportTotal = reportPresent + reportAbsent;

  const attendancePercentage =
    reportTotal > 0
      ? Math.round((reportPresent / reportTotal) * 100)
      : 0;

  // Group attendance by service date and service type
  const serviceSummaries = useMemo(() => {
    const groups: Record<
      string,
      {
        date: string;
        type: string;
        present: number;
        absent: number;
      }
    > = {};

    reportRecords.forEach((record) => {
      const key = `${record.service_date}-${record.service_type}`;

      if (!groups[key]) {
        groups[key] = {
          date: record.service_date,
          type: record.service_type,
          present: 0,
          absent: 0,
        };
      }

      if (record.status.toLowerCase() === "present") {
        groups[key].present++;
      } else if (record.status.toLowerCase() === "absent") {
        groups[key].absent++;
      }
    });

    return Object.values(groups).sort((a, b) =>
      b.date.localeCompare(a.date)
    );
  }, [reportRecords]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-600">Loading members...</p>
      </div>
    );
  }

  if (error && members.length === 0) {
    return (
      <div className="min-h-screen bg-gray-100 p-6">
        <div className="mx-auto max-w-3xl rounded-xl bg-white p-6 shadow">
          <p className="text-red-600">{error}</p>
          <button
            onClick={refreshMembers}
            className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-white"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <a
          href="/admin"
          className="text-sm font-semibold text-blue-600 hover:underline"
        >
          ← Back to Admin Dashboard
        </a>

        <h1 className="mt-4 text-3xl font-bold text-gray-900">
          Attendance Management
        </h1>

        <p className="mt-2 text-gray-600">
          Record attendance and review church attendance reports.
        </p>

        {/* ATTENDANCE ENTRY */}
        <form onSubmit={saveAttendance}>
          <div className="mt-8 rounded-xl bg-white p-6 shadow">
            <h2 className="mb-5 text-xl font-bold text-gray-800">
              Record Attendance
            </h2>

            {message && (
              <p className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
                {message}
              </p>
            )}

            {error && (
              <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
                {error}
              </p>
            )}

            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label className="mb-2 block font-medium text-gray-700">
                  Select Ministry
                </label>
                <select
                  value={selectedMinistry}
                  onChange={(e) => setSelectedMinistry(e.target.value)}
                  className="w-full rounded-lg border p-3 text-gray-800"
                >
                  <option value="All Ministries">All Ministries</option>
                  {ministries.map((ministry) => (
                    <option key={ministry} value={ministry}>
                      {ministry}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block font-medium text-gray-700">
                  Service Date
                </label>
                <input
                  type="date"
                  required
                  value={serviceDate}
                  onChange={(e) => setServiceDate(e.target.value)}
                  className="w-full rounded-lg border p-3 text-gray-800"
                />
              </div>

              <div>
                <label className="mb-2 block font-medium text-gray-700">
                  Service Type
                </label>
                <select
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full rounded-lg border p-3 text-gray-800"
                >
                  <option>Sunday Service</option>
                  <option>Bible Study</option>
                  <option>Prayer Meeting</option>
                  <option>Midweek Service</option>
                  <option>Special Programme</option>
                  <option>Other</option>
                </select>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3">
              <div className="rounded-lg bg-blue-50 p-4">
                <p className="text-sm text-blue-700">Selected Members</p>
                <p className="text-2xl font-bold text-blue-900">
                  {filteredMembers.length}
                </p>
              </div>

              <div className="rounded-lg bg-green-50 p-4">
                <p className="text-sm text-green-700">Present</p>
                <p className="text-2xl font-bold text-green-900">
                  {presentCount}
                </p>
              </div>

              <div className="rounded-lg bg-red-50 p-4">
                <p className="text-sm text-red-700">Absent</p>
                <p className="text-2xl font-bold text-red-900">
                  {absentCount}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <label className="mb-2 block font-medium text-gray-700">
                Search Members
              </label>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or membership ID..."
                className="w-full rounded-lg border p-3 text-gray-800"
              />
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={markAllPresent}
                className="rounded-lg bg-green-600 px-4 py-2 font-semibold text-white"
              >
                Select All Present
              </button>

              <button
                type="button"
                onClick={markAllAbsent}
                className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white"
              >
                Select All Absent
              </button>
            </div>

            <div className="mt-6 overflow-x-auto">
              {filteredMembers.length === 0 ? (
                <p className="rounded-lg bg-gray-50 p-5 text-gray-500">
                  No approved members found in this selection.
                </p>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b bg-gray-50 text-gray-700">
                      <th className="p-3">Member</th>
                      <th className="p-3">Membership ID</th>
                      <th className="p-3">Ministry</th>
                      <th className="p-3">Attendance</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredMembers.map((member) => (
                      <tr key={member.id} className="border-b">
                        <td className="p-3 font-medium text-gray-800">
                          {member.full_name}
                        </td>

                        <td className="p-3 text-gray-600">
                          {member.membership_id || "—"}
                        </td>

                        <td className="p-3 text-gray-600">
                          {member.ministry || "Not assigned"}
                        </td>

                        <td className="p-3">
                          <select
                            value={attendance[member.id] || "Present"}
                            onChange={(e) =>
                              setAttendance((previous) => ({
                                ...previous,
                                [member.id]: e.target.value as AttendanceStatus,
                              }))
                            }
                            className="rounded-lg border p-2 text-gray-800"
                          >
                            <option value="Present">Present</option>
                            <option value="Absent">Absent</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="mt-6">
              <label className="mb-2 block font-medium text-gray-700">
                General Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Notes about this service..."
                className="w-full rounded-lg border p-3 text-gray-800"
              />
            </div>

            <button
              type="submit"
              disabled={saving || filteredMembers.length === 0}
              className="mt-6 rounded-lg bg-blue-600 px-7 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "Saving Attendance..." : "Save Attendance"}
            </button>
          </div>
        </form>

        {/* ATTENDANCE REPORTS */}
        <div className="mt-8 rounded-xl bg-white p-6 shadow">
          <h2 className="text-xl font-bold text-gray-800">
            Attendance Reports
          </h2>

          <p className="mt-2 text-sm text-gray-600">
            View attendance statistics for a week, month, or custom date range.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={generateWeeklyReport}
              disabled={reportLoading}
              className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              This Week
            </button>

            <button
              type="button"
              onClick={generateMonthlyReport}
              disabled={reportLoading}
              className="rounded-lg bg-purple-600 px-4 py-2 font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
            >
              This Month
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Start Date
              </label>
              <input
                type="date"
                value={reportStart}
                onChange={(e) => setReportStart(e.target.value)}
                className="w-full rounded-lg border p-3 text-gray-800"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                End Date
              </label>
              <input
                type="date"
                value={reportEnd}
                onChange={(e) => setReportEnd(e.target.value)}
                className="w-full rounded-lg border p-3 text-gray-800"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => loadAttendanceReport(reportStart, reportEnd)}
            disabled={reportLoading}
            className="mt-4 rounded-lg bg-gray-900 px-6 py-3 font-semibold text-white hover:bg-gray-700 disabled:opacity-50"
          >
            {reportLoading ? "Generating Report..." : "Generate Report"}
          </button>

          {reportError && (
            <p className="mt-4 rounded-lg bg-red-100 p-3 text-red-700">
              {reportError}
            </p>
          )}

          {reportGenerated && (
            <>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl bg-blue-50 p-5">
                  <p className="text-sm text-blue-700">Total Records</p>
                  <p className="mt-2 text-3xl font-bold text-blue-900">
                    {reportRecords.length}
                  </p>
                </div>

                <div className="rounded-xl bg-green-50 p-5">
                  <p className="text-sm text-green-700">Present</p>
                  <p className="mt-2 text-3xl font-bold text-green-900">
                    {reportPresent}
                  </p>
                </div>

                <div className="rounded-xl bg-red-50 p-5">
                  <p className="text-sm text-red-700">Absent</p>
                  <p className="mt-2 text-3xl font-bold text-red-900">
                    {reportAbsent}
                  </p>
                </div>

                <div className="rounded-xl bg-purple-50 p-5">
                  <p className="text-sm text-purple-700">Attendance Rate</p>
                  <p className="mt-2 text-3xl font-bold text-purple-900">
                    {attendancePercentage}%
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="mb-3 font-bold text-gray-800">
                  Attendance Rate
                </h3>

                <div className="h-4 overflow-hidden rounded-full bg-gray-200">
                  <div
                    className="h-full rounded-full bg-green-500 transition-all"
                    style={{ width: `${attendancePercentage}%` }}
                  />
                </div>

                <p className="mt-2 text-sm text-gray-600">
                  {attendancePercentage}% of recorded attendance entries were
                  marked Present.
                </p>
              </div>

              {/* SERVICE SUMMARIES */}
              <div className="mt-8">
                <h3 className="mb-3 text-lg font-bold text-gray-800">
                  Attendance by Service
                </h3>

                {serviceSummaries.length === 0 ? (
                  <p className="rounded-lg bg-gray-50 p-5 text-gray-500">
                    No attendance records were found for this period.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b bg-gray-50 text-gray-700">
                          <th className="p-3">Date</th>
                          <th className="p-3">Service</th>
                          <th className="p-3">Present</th>
                          <th className="p-3">Absent</th>
                          <th className="p-3">Rate</th>
                        </tr>
                      </thead>

                      <tbody>
                        {serviceSummaries.map((item) => {
                          const total = item.present + item.absent;
                          const rate =
                            total > 0
                              ? Math.round((item.present / total) * 100)
                              : 0;

                          return (
                            <tr
                              key={`${item.date}-${item.type}`}
                              className="border-b"
                            >
                              <td className="p-3 text-gray-700">
                                {item.date}
                              </td>
                              <td className="p-3 font-medium text-gray-800">
                                {item.type}
                              </td>
                              <td className="p-3 text-green-700">
                                {item.present}
                              </td>
                              <td className="p-3 text-red-700">
                                {item.absent}
                              </td>
                              <td className="p-3 font-semibold text-gray-800">
                                {rate}%
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* ATTENDANCE HISTORY */}
              <div className="mt-8">
                <h3 className="mb-3 text-lg font-bold text-gray-800">
                  Attendance History
                </h3>

                {reportRecords.length === 0 ? (
                  <p className="rounded-lg bg-gray-50 p-5 text-gray-500">
                    No attendance history found for the selected dates.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b bg-gray-50 text-gray-700">
                          <th className="p-3">Date</th>
                          <th className="p-3">Member</th>
                          <th className="p-3">Membership ID</th>
                          <th className="p-3">Service</th>
                          <th className="p-3">Status</th>
                          <th className="p-3">Notes</th>
                        </tr>
                      </thead>

                      <tbody>
                        {reportRecords.map((record) => {
                          const member = reportMembers[record.member_id];

                          return (
                            <tr key={record.id} className="border-b">
                              <td className="p-3 text-gray-700">
                                {record.service_date}
                              </td>

                              <td className="p-3 font-medium text-gray-800">
                                {member?.full_name || "Unknown Member"}
                              </td>

                              <td className="p-3 text-gray-600">
                                {member?.membership_id || "—"}
                              </td>

                              <td className="p-3 text-gray-700">
                                {record.service_type}
                              </td>

                              <td className="p-3">
                                <span
                                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                    record.status.toLowerCase() === "present"
                                      ? "bg-green-100 text-green-700"
                                      : "bg-red-100 text-red-700"
                                  }`}
                                >
                                  {record.status}
                                </span>
                              </td>

                              <td className="p-3 text-gray-600">
                                {record.notes || "—"}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
