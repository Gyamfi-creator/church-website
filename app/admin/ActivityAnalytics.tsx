import ChurchLoader from "../ChurchLoader";

type ActivityPeriod = 7 | 30 | 90;

type ActivityBucket = {
  label: string;
  rangeLabel: string;
  attendanceCount: number;
  contributionCount: number;
};

type ActivityAnalyticsProps = {
  period: ActivityPeriod;
  onPeriodChange: (period: ActivityPeriod) => void;
  buckets: ActivityBucket[];
  contributionCount: number;
  contributionTotals: { currency: string; amount: string }[];
  loading: boolean;
  error: string;
};

export default function ActivityAnalytics({
  period,
  onPeriodChange,
  buckets,
  contributionCount,
  contributionTotals,
  loading,
  error,
}: ActivityAnalyticsProps) {
  const maximumCount = Math.max(
    1,
    ...buckets.flatMap((bucket) => [
      bucket.attendanceCount,
      bucket.contributionCount,
    ])
  );

  function handlePeriodChange(value: string) {
    const nextPeriod = Number(value);

    if (nextPeriod === 7 || nextPeriod === 30 || nextPeriod === 90) {
      onPeriodChange(nextPeriod);
    }
  }

  return (
    <section className="mt-8 rounded-xl bg-white p-4 shadow sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Recent Church Activity
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Attendance and contribution records over the selected period.
          </p>
        </div>

        <label className="flex items-center gap-3 text-sm font-semibold text-gray-700">
          Period
          <select
            aria-label="Activity analytics period"
            value={period}
            onChange={(event) => handlePeriodChange(event.target.value)}
            disabled={loading}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 disabled:cursor-wait disabled:opacity-60"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </label>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          Unable to load activity analytics: {error}
        </p>
      )}

      {loading ? (
        <ChurchLoader label="Loading activity analytics..." />
      ) : (
        <>
          <div className="mt-6 flex flex-wrap gap-5 text-sm">
            <p className="flex items-center gap-2 text-gray-700">
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-sm bg-blue-700"
              />
              Attendance records
            </p>
            <p className="flex items-center gap-2 text-gray-700">
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-sm bg-yellow-500"
              />
              Contribution records
            </p>
          </div>

          {buckets.length > 0 ? (
            <div
              role="list"
              aria-label="Attendance and contribution records by period"
              className="mt-4 flex gap-3 overflow-x-auto pb-2"
            >
              {buckets.map((bucket) => (
                <div
                  role="listitem"
                  key={bucket.rangeLabel}
                  aria-label={`${bucket.rangeLabel}: ${bucket.attendanceCount} attendance records, ${bucket.contributionCount} contribution records`}
                  className="flex min-w-14 flex-1 flex-col items-center gap-2"
                  title={`${bucket.rangeLabel}: ${bucket.attendanceCount} attendance records, ${bucket.contributionCount} contribution records`}
                >
                  <div
                    aria-hidden="true"
                    className="flex h-40 w-full items-end justify-center gap-1 rounded-lg bg-gray-50 px-1 pt-2"
                  >
                    <div
                      className="w-4 rounded-t bg-blue-700 transition-[height]"
                      style={{
                        height: `${(bucket.attendanceCount / maximumCount) * 100}%`,
                      }}
                    />
                    <div
                      className="w-4 rounded-t bg-yellow-500 transition-[height]"
                      style={{
                        height: `${(bucket.contributionCount / maximumCount) * 100}%`,
                      }}
                    />
                  </div>
                  <span
                    aria-hidden="true"
                    className="whitespace-nowrap text-xs text-gray-500"
                  >
                    {bucket.label}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-6 rounded-lg bg-gray-50 p-5 text-center text-sm text-gray-500">
              No activity records were found for this period.
            </p>
          )}

          <div className="mt-6 border-t border-gray-100 pt-5">
            <p className="text-sm font-semibold text-gray-700">
              {contributionCount} contribution record(s) in this period
            </p>
            {contributionTotals.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-3">
                {contributionTotals.map((total) => (
                  <div
                    key={total.currency}
                    className="rounded-lg bg-gray-50 px-4 py-3"
                  >
                    <p className="text-xs text-gray-500">
                      Recorded total · {total.currency}
                    </p>
                    <p className="mt-1 font-bold text-green-700">
                      {total.amount}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
