
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";

type Member = {
  id: string;
  full_name: string;
  membership_id: string | null;
  ministry: string | null;
};

type ContributionEntry = {
  amount: string;
  selected: boolean;
};

type ContributionRecord = {
  id: string;
  member_id: string;
  contribution_type: string;
  amount: number;
  currency: string;
  contribution_date: string;
  payment_method: string | null;
  notes: string | null;
};

function formatDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function ContributionsPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [entries, setEntries] = useState<
    Record<string, ContributionEntry>
  >({});
  const [ministries, setMinistries] = useState<string[]>([]);
  const [selectedMinistry, setSelectedMinistry] =
    useState("All Ministries");
  const [searchTerm, setSearchTerm] = useState("");
  const [bulkAmount, setBulkAmount] = useState("");
  const [contributionType, setContributionType] = useState("Tithe");
  const [currency, setCurrency] = useState("GHS");
  const [contributionDate, setContributionDate] =
    useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  // Report states
  const [reportStart, setReportStart] = useState("");
  const [reportEnd, setReportEnd] = useState("");
  const [reportRecords, setReportRecords] = useState<
    ContributionRecord[]
  >([]);
  const [reportMembers, setReportMembers] = useState<
    Record<string, Member>
  >({});
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState("");
  const [reportGenerated, setReportGenerated] = useState(false);

  const loadMembers = useCallback(() =>
    supabase.auth.getUser().then(async ({ data: { user }, error: authError }) => {

      if (authError || !user) {
        setError("Please log in to continue.");
        setLoading(false);
        return;
      }

      const { data: admin, error: adminError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (adminError || !["admin", "super_admin"].includes(admin?.role)) {
        setError("You are not authorized to manage contributions.");
        setLoading(false);
        return;
      }

      const { data, error: membersError } = await supabase
        .from("profiles")
        .select("id, full_name, membership_id, ministry")
        .eq("role", "member")
        .eq("approval_status", "approved")
        .order("full_name");

      if (membersError) {
        setError(membersError.message);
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

      const initialEntries: Record<string, ContributionEntry> = {};

      memberList.forEach((member) => {
        initialEntries[member.id] = {
          amount: "",
          selected: false,
        };
      });

      setEntries(initialEntries);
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

      setContributionDate(formatDate(today));
      setReportStart(formatDate(firstDay));
      setReportEnd(formatDate(today));
    });

    void loadMembers();
  }, [loadMembers]);

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const matchesMinistry =
        selectedMinistry === "All Ministries" ||
        member.ministry?.trim() === selectedMinistry;

      const search = searchTerm.toLowerCase();

      const matchesSearch =
        member.full_name.toLowerCase().includes(search) ||
        (member.membership_id || "").toLowerCase().includes(search);

      return matchesMinistry && matchesSearch;
    });
  }, [members, selectedMinistry, searchTerm]);

  const selectedMembers = useMemo(
    () => members.filter((member) => entries[member.id]?.selected),
    [members, entries]
  );

  const totalAmount = useMemo(
    () =>
      selectedMembers.reduce(
        (total, member) =>
          total + (Number(entries[member.id]?.amount) || 0),
        0
      ),
    [selectedMembers, entries]
  );

  const contributorsWithAmounts = useMemo(
    () =>
      selectedMembers.filter(
        (member) => Number(entries[member.id]?.amount) > 0
      ),
    [selectedMembers, entries]
  );

  const averageAmount =
    contributorsWithAmounts.length > 0
      ? totalAmount / contributorsWithAmounts.length
      : 0;

  function updateEntry(
    memberId: string,
    changes: Partial<ContributionEntry>
  ) {
    setEntries((previous) => ({
      ...previous,
      [memberId]: {
        ...previous[memberId],
        ...changes,
      },
    }));
  }

  function toggleMember(memberId: string) {
    updateEntry(memberId, {
      selected: !entries[memberId]?.selected,
    });
  }

  function selectAllMembers() {
    setEntries((previous) => {
      const updated = { ...previous };

      filteredMembers.forEach((member) => {
        updated[member.id] = {
          ...updated[member.id],
          selected: true,
        };
      });

      return updated;
    });
  }

  function clearSelection() {
    setEntries((previous) => {
      const updated = { ...previous };

      filteredMembers.forEach((member) => {
        updated[member.id] = {
          ...updated[member.id],
          selected: false,
        };
      });

      return updated;
    });
  }

  function applyBulkAmount() {
    const amount = Number(bulkAmount);

    if (!bulkAmount || !Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid bulk amount first.");
      return;
    }

    if (selectedMembers.length === 0) {
      setError("Select at least one member first.");
      return;
    }

    setError("");

    setEntries((previous) => {
      const updated = { ...previous };

      selectedMembers.forEach((member) => {
        updated[member.id] = {
          ...updated[member.id],
          amount: bulkAmount,
        };
      });

      return updated;
    });

    setMessage(
      `Amount applied to ${selectedMembers.length} selected member(s).`
    );
  }

  function setQuickAmount(amount: number) {
    if (selectedMembers.length === 0) {
      setError("Select at least one member first.");
      return;
    }

    setError("");

    setEntries((previous) => {
      const updated = { ...previous };

      selectedMembers.forEach((member) => {
        updated[member.id] = {
          ...updated[member.id],
          amount: String(amount),
        };
      });

      return updated;
    });

    setBulkAmount(String(amount));
    setMessage(`${currency} ${amount} applied to selected members.`);
  }

  function validateForm() {
    if (selectedMembers.length === 0) {
      setError("Please select at least one member.");
      return false;
    }

    const invalidMembers = selectedMembers.filter((member) => {
      const amount = Number(entries[member.id]?.amount);
      return !Number.isFinite(amount) || amount <= 0;
    });

    if (invalidMembers.length > 0) {
      setError(
        `Enter a valid amount for: ${invalidMembers
          .map((member) => member.full_name)
          .join(", ")}`
      );
      return false;
    }

    if (!contributionDate) {
      setError("Please select a contribution date.");
      return false;
    }

    return true;
  }

  async function saveContributions() {
    if (!validateForm()) return;

    setSaving(true);
    setError("");
    setMessage("");

    const records = selectedMembers.map((member) => ({
      member_id: member.id,
      contribution_type: contributionType,
      amount: Number(entries[member.id].amount),
      currency,
      contribution_date: contributionDate,
      payment_method: paymentMethod,
      notes: notes.trim() || null,
    }));

    const { error: insertError } = await supabase
      .from("contributions")
      .insert(records);

    if (insertError) {
      setError(insertError.message);
      setSaving(false);
      return;
    }

    setMessage(
      `Successfully recorded ${records.length} contribution(s), totalling ${currency} ${totalAmount.toLocaleString()}.`
    );

    setEntries((previous) => {
      const updated = { ...previous };

      selectedMembers.forEach((member) => {
        updated[member.id] = {
          amount: "",
          selected: false,
        };
      });

      return updated;
    });

    setBulkAmount("");
    setNotes("");
    setShowPreview(false);
    setSaving(false);

    if (reportStart && reportEnd) {
      await loadContributionReport(reportStart, reportEnd);
    }
  }

  // REPORT FUNCTIONS

  async function loadContributionReport(start: string, end: string) {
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

    const { data, error: contributionError } = await supabase
      .from("contributions")
      .select(
        "id, member_id, contribution_type, amount, currency, contribution_date, payment_method, notes"
      )
      .gte("contribution_date", start)
      .lte("contribution_date", end)
      .order("contribution_date", { ascending: false });

    if (contributionError) {
      setReportError(contributionError.message);
      setReportLoading(false);
      return;
    }

    const records = (data || []) as ContributionRecord[];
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
        "Contributions loaded, but member names could not be loaded: " +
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

    const start = formatDate(monday);
    const end = formatDate(sunday);

    setReportStart(start);
    setReportEnd(end);
    loadContributionReport(start, end);
  }

  function generateMonthlyReport() {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    const start = formatDate(firstDay);
    const end = formatDate(lastDay);

    setReportStart(start);
    setReportEnd(end);
    loadContributionReport(start, end);
  }

  function generateYearlyReport() {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), 0, 1);
    const lastDay = new Date(today.getFullYear(), 11, 31);

    const start = formatDate(firstDay);
    const end = formatDate(lastDay);

    setReportStart(start);
    setReportEnd(end);
    loadContributionReport(start, end);
  }

  // Group totals by currency, contribution type and payment method
  const currencyTotals = useMemo(() => {
    const totals: Record<string, number> = {};

    reportRecords.forEach((record) => {
      const code = record.currency || "GHS";
      totals[code] = (totals[code] || 0) + Number(record.amount || 0);
    });

    return totals;
  }, [reportRecords]);

  const typeTotals = useMemo(() => {
    const totals: Record<string, Record<string, number>> = {};

    reportRecords.forEach((record) => {
      const code = record.currency || "GHS";
      const type = record.contribution_type || "Other";

      if (!totals[type]) totals[type] = {};
      totals[type][code] =
        (totals[type][code] || 0) + Number(record.amount || 0);
    });

    return totals;
  }, [reportRecords]);

  const paymentTotals = useMemo(() => {
    const totals: Record<string, Record<string, number>> = {};

    reportRecords.forEach((record) => {
      const code = record.currency || "GHS";
      const method = record.payment_method || "Not specified";

      if (!totals[method]) totals[method] = {};
      totals[method][code] =
        (totals[method][code] || 0) + Number(record.amount || 0);
    });

    return totals;
  }, [reportRecords]);

  const contributorCount = new Set(
    reportRecords.map((record) => record.member_id)
  ).size;

  function money(amount: number, code: string) {
    return `${code} ${amount.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="mt-4 text-gray-600">Loading members...</p>
        </div>
      </div>
    );
  }

  if (error && members.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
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
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Contribution Management
            </h1>
            <p className="mt-2 text-gray-600">
              Record contributions and review church financial reports.
            </p>
          </div>

          <a
            href="/admin"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Back to Dashboard
          </a>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        {/* CONTRIBUTION ENTRY */}

        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Current Entry Total</p>
            <h2 className="mt-2 text-2xl font-bold text-green-700">
              {currency} {totalAmount.toLocaleString()}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Selected Contributors</p>
            <h2 className="mt-2 text-2xl font-bold text-blue-700">
              {contributorsWithAmounts.length}
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {selectedMembers.length} members selected
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Average Contribution</p>
            <h2 className="mt-2 text-2xl font-bold text-purple-700">
              {currency}{" "}
              {averageAmount.toLocaleString(undefined, {
                maximumFractionDigits: 2,
              })}
            </h2>
          </div>
        </div>

        <div className="mb-6 rounded-xl bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-gray-800">
            Contribution Details
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Contribution Type
              </label>
              <select
                value={contributionType}
                onChange={(e) => setContributionType(e.target.value)}
                className="w-full rounded-lg border border-gray-300 p-3"
              >
                {[
                  "Tithe",
                  "Offering",
                  "Donation",
                  "Building Fund",
                  "Thanksgiving",
                  "Other",
                ].map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full rounded-lg border border-gray-300 p-3"
              >
                {["GHS", "USD", "GBP", "EUR"].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Contribution Date
              </label>
              <input
                type="date"
                value={contributionDate}
                onChange={(e) => setContributionDate(e.target.value)}
                className="w-full rounded-lg border border-gray-300 p-3"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full rounded-lg border border-gray-300 p-3"
              >
                {[
                  "Cash",
                  "Mobile Money",
                  "Bank Transfer",
                  "Cheque",
                  "Other",
                ].map((method) => (
                  <option key={method}>{method}</option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Notes
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional contribution notes"
                className="w-full rounded-lg border border-gray-300 p-3"
              />
            </div>
          </div>
        </div>

        <div className="mb-6 rounded-xl bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-gray-800">
            Select Members
          </h2>

          <div className="mb-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Filter by Ministry
              </label>
              <select
                value={selectedMinistry}
                onChange={(e) => setSelectedMinistry(e.target.value)}
                className="w-full rounded-lg border border-gray-300 p-3"
              >
                <option>All Ministries</option>
                {ministries.map((ministry) => (
                  <option key={ministry}>{ministry}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Search Members
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name or membership ID..."
                className="w-full rounded-lg border border-gray-300 p-3"
              />
            </div>
          </div>

          <div className="mb-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={selectAllMembers}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Select All
            </button>

            <button
              type="button"
              onClick={clearSelection}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              Clear Selection
            </button>

            <span className="ml-auto text-sm font-semibold text-blue-700">
              {selectedMembers.length} selected
            </span>
          </div>

          <div className="mb-5 rounded-lg bg-blue-50 p-4">
            <h3 className="mb-3 font-semibold text-blue-900">
              Quick Amount Entry
            </h3>

            <div className="mb-3 flex flex-wrap gap-2">
              {[50, 100, 200, 500].map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => setQuickAmount(amount)}
                  className="rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                >
                  {currency} {amount}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="number"
                min="0"
                step="0.01"
                value={bulkAmount}
                onChange={(e) => setBulkAmount(e.target.value)}
                placeholder="Enter an amount for selected members"
                className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white p-3"
              />

              <button
                type="button"
                onClick={applyBulkAmount}
                className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
              >
                Apply to Selected
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-gray-100 text-sm text-gray-600">
                <tr>
                  <th className="p-3">Select</th>
                  <th className="p-3">Member Name</th>
                  <th className="p-3">Membership ID</th>
                  <th className="p-3">Ministry</th>
                  <th className="p-3">Amount ({currency})</th>
                </tr>
              </thead>

              <tbody>
                {filteredMembers.map((member) => {
                  const selected = entries[member.id]?.selected;

                  return (
                    <tr
                      key={member.id}
                      className={`border-b ${
                        selected ? "bg-blue-50" : "hover:bg-gray-50"
                      }`}
                    >
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={Boolean(selected)}
                          onChange={() => toggleMember(member.id)}
                          className="h-5 w-5 cursor-pointer accent-blue-600"
                        />
                      </td>

                      <td className="p-3 font-medium text-gray-800">
                        {member.full_name}
                      </td>

                      <td className="p-3 text-gray-600">
                        {member.membership_id || "N/A"}
                      </td>

                      <td className="p-3 text-gray-600">
                        {member.ministry || "Not assigned"}
                      </td>

                      <td className="p-3">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={entries[member.id]?.amount || ""}
                          onChange={(e) =>
                            updateEntry(member.id, {
                              amount: e.target.value,
                            })
                          }
                          disabled={!selected}
                          placeholder="0.00"
                          className="w-32 rounded-lg border border-gray-300 p-2 disabled:bg-gray-100 disabled:text-gray-400"
                        />
                      </td>
                    </tr>
                  );
                })}

                {filteredMembers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-500">
                      No approved members found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm text-gray-500">Total to be recorded</p>
              <h2 className="mt-1 text-2xl font-bold text-green-700">
                {currency} {totalAmount.toLocaleString()}
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {contributorsWithAmounts.length} contributors
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setError("");
                if (validateForm()) setShowPreview(true);
              }}
              disabled={selectedMembers.length === 0}
              className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              Preview Contributions
            </button>
          </div>
        </div>

        {/* PREVIEW WINDOW */}

        {showPreview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">
                  Review Contributions
                </h2>

                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  className="rounded-lg px-3 py-1 text-xl text-gray-500 hover:bg-gray-100"
                >
                  ×
                </button>
              </div>

              <div className="mb-5 grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-blue-50 p-3">
                  <p className="text-sm text-gray-600">Contributors</p>
                  <p className="text-xl font-bold text-blue-700">
                    {contributorsWithAmounts.length}
                  </p>
                </div>

                <div className="rounded-lg bg-green-50 p-3">
                  <p className="text-sm text-gray-600">Total Amount</p>
                  <p className="text-xl font-bold text-green-700">
                    {currency} {totalAmount.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="mb-5 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="p-3">Member</th>
                      <th className="p-3">Amount</th>
                    </tr>
                  </thead>

                  <tbody>
                    {selectedMembers.map((member) => (
                      <tr key={member.id} className="border-b">
                        <td className="p-3">{member.full_name}</td>
                        <td className="p-3 font-semibold">
                          {currency}{" "}
                          {Number(entries[member.id].amount).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mb-5 rounded-lg bg-gray-50 p-4 text-sm text-gray-700">
                <p><strong>Type:</strong> {contributionType}</p>
                <p><strong>Date:</strong> {contributionDate}</p>
                <p><strong>Payment:</strong> {paymentMethod}</p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  disabled={saving}
                  className="flex-1 rounded-lg border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Go Back and Edit
                </button>

                <button
                  type="button"
                  onClick={saveContributions}
                  disabled={saving}
                  className="flex-1 rounded-lg bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700 disabled:bg-gray-400"
                >
                  {saving ? "Saving..." : "Confirm and Save"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CONTRIBUTION REPORTS */}

        <div className="mt-8 rounded-xl bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-xl font-bold text-gray-900">
            Contribution Reports
          </h2>

          <p className="mt-2 text-sm text-gray-600">
            Review contributions by date, type, payment method and member.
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

            <button
              type="button"
              onClick={generateYearlyReport}
              disabled={reportLoading}
              className="rounded-lg bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
            >
              This Year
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
                className="w-full rounded-lg border border-gray-300 p-3"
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
                className="w-full rounded-lg border border-gray-300 p-3"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              loadContributionReport(reportStart, reportEnd)
            }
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
              {/* SUMMARY */}

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-xl bg-blue-50 p-5">
                  <p className="text-sm text-blue-700">
                    Contribution Records
                  </p>
                  <p className="mt-2 text-3xl font-bold text-blue-900">
                    {reportRecords.length}
                  </p>
                </div>

                <div className="rounded-xl bg-green-50 p-5">
                  <p className="text-sm text-green-700">
                    Unique Contributors
                  </p>
                  <p className="mt-2 text-3xl font-bold text-green-900">
                    {contributorCount}
                  </p>
                </div>

                <div className="rounded-xl bg-purple-50 p-5">
                  <p className="text-sm text-purple-700">
                    Different Currencies
                  </p>
                  <p className="mt-2 text-3xl font-bold text-purple-900">
                    {Object.keys(currencyTotals).length}
                  </p>
                </div>
              </div>

              {/* TOTALS BY CURRENCY */}

              <div className="mt-8">
                <h3 className="mb-3 text-lg font-bold text-gray-800">
                  Total Contributions by Currency
                </h3>

                {Object.keys(currencyTotals).length === 0 ? (
                  <p className="rounded-lg bg-gray-50 p-5 text-gray-500">
                    No contributions were recorded during this period.
                  </p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {Object.entries(currencyTotals).map(([code, amount]) => (
                      <div
                        key={code}
                        className="rounded-xl border border-gray-200 p-5"
                      >
                        <p className="text-sm text-gray-500">{code}</p>
                        <p className="mt-2 text-2xl font-bold text-green-700">
                          {money(amount, code)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* BY CONTRIBUTION TYPE */}

              <div className="mt-8">
                <h3 className="mb-3 text-lg font-bold text-gray-800">
                  Contributions by Type
                </h3>

                {Object.keys(typeTotals).length === 0 ? (
                  <p className="text-gray-500">No contribution types found.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-gray-100 text-gray-700">
                        <tr>
                          <th className="p-3">Contribution Type</th>
                          <th className="p-3">Currency</th>
                          <th className="p-3">Total Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(typeTotals).flatMap(
                          ([type, currencies]) =>
                            Object.entries(currencies).map(([code, amount]) => (
                              <tr
                                key={`${type}-${code}`}
                                className="border-b"
                              >
                                <td className="p-3 font-medium text-gray-800">
                                  {type}
                                </td>
                                <td className="p-3 text-gray-600">{code}</td>
                                <td className="p-3 font-semibold text-green-700">
                                  {money(amount, code)}
                                </td>
                              </tr>
                            ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* BY PAYMENT METHOD */}

              <div className="mt-8">
                <h3 className="mb-3 text-lg font-bold text-gray-800">
                  Contributions by Payment Method
                </h3>

                {Object.keys(paymentTotals).length === 0 ? (
                  <p className="text-gray-500">
                    No payment methods found.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-gray-100 text-gray-700">
                        <tr>
                          <th className="p-3">Payment Method</th>
                          <th className="p-3">Currency</th>
                          <th className="p-3">Total Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(paymentTotals).flatMap(
                          ([method, currencies]) =>
                            Object.entries(currencies).map(([code, amount]) => (
                              <tr
                                key={`${method}-${code}`}
                                className="border-b"
                              >
                                <td className="p-3 font-medium text-gray-800">
                                  {method}
                                </td>
                                <td className="p-3 text-gray-600">{code}</td>
                                <td className="p-3 font-semibold text-green-700">
                                  {money(amount, code)}
                                </td>
                              </tr>
                            ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* INDIVIDUAL CONTRIBUTION HISTORY */}

              <div className="mt-8">
                <h3 className="mb-3 text-lg font-bold text-gray-800">
                  Individual Contribution History
                </h3>

                {reportRecords.length === 0 ? (
                  <p className="rounded-lg bg-gray-50 p-5 text-gray-500">
                    No contribution history found for these dates.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[750px] text-left text-sm">
                      <thead className="bg-gray-100 text-gray-700">
                        <tr>
                          <th className="p-3">Date</th>
                          <th className="p-3">Member</th>
                          <th className="p-3">Membership ID</th>
                          <th className="p-3">Type</th>
                          <th className="p-3">Amount</th>
                          <th className="p-3">Payment Method</th>
                          <th className="p-3">Notes</th>
                        </tr>
                      </thead>

                      <tbody>
                        {reportRecords.map((record) => {
                          const member = reportMembers[record.member_id];

                          return (
                            <tr key={record.id} className="border-b">
                              <td className="p-3 text-gray-700">
                                {record.contribution_date}
                              </td>
                              <td className="p-3 font-medium text-gray-800">
                                {member?.full_name || "Unknown Member"}
                              </td>
                              <td className="p-3 text-gray-600">
                                {member?.membership_id || "—"}
                              </td>
                              <td className="p-3 text-gray-700">
                                {record.contribution_type}
                              </td>
                              <td className="p-3 font-semibold text-green-700">
                                {money(
                                  Number(record.amount),
                                  record.currency || "GHS"
                                )}
                              </td>
                              <td className="p-3 text-gray-700">
                                {record.payment_method || "—"}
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
