import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { adminStatsAuthorized } from "@/lib/server/admin-stats-auth";
import { siteVisitBaseline } from "@/lib/server/env";
import { services } from "@/lib/server/services";
import type { SiteVisitWindowStats } from "@/lib/server/store/types";

export const metadata: Metadata = {
  title: "Visit stats",
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ key?: string }>;
}

function WindowCard({ title, stats }: { title: string; stats: SiteVisitWindowStats }) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-soft ring-1 ring-line">
      <h2 className="text-sm font-bold tracking-[0.14em] text-ink-muted uppercase">{title}</h2>
      <dl className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <dt className="text-sm text-ink-muted">Unique visitors</dt>
          <dd className="mt-1 font-display text-4xl text-plum-900">{stats.uniqueVisitors}</dd>
        </div>
        <div>
          <dt className="text-sm text-ink-muted">Pageviews</dt>
          <dd className="mt-1 font-display text-4xl text-plum-900">{stats.pageviews}</dd>
        </div>
      </dl>
      {stats.topPaths.length > 0 ? (
        <div className="mt-6">
          <h3 className="text-sm font-bold text-plum-900">Top pages</h3>
          <ul className="mt-2 divide-y divide-line text-sm">
            {stats.topPaths.map((row) => (
              <li key={row.path} className="flex items-center justify-between gap-4 py-2">
                <span className="truncate font-mono text-ink-muted">{row.path}</span>
                <span className="shrink-0 font-bold text-plum-900">{row.views}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-6 text-sm text-ink-muted">No visits in this window yet.</p>
      )}
    </section>
  );
}

export default async function AdminStatsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const headerList = await headers();
  const proto = headerList.get("x-forwarded-proto") ?? "http";
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host") ?? "localhost";
  const url = new URL("/admin/stats", `${proto}://${host}`);
  if (params.key) url.searchParams.set("key", params.key);

  const request = new Request(url, {
    headers: {
      authorization: headerList.get("authorization") ?? "",
    },
  });

  if (!adminStatsAuthorized(request, params.key)) notFound();

  const stats = await services().store.siteVisitStats();
  const baseline = siteVisitBaseline();
  const allTime: SiteVisitWindowStats = {
    ...stats.allTime,
    uniqueVisitors: stats.allTime.uniqueVisitors + baseline,
    pageviews: stats.allTime.pageviews + baseline,
  };

  return (
    <main className="min-h-dvh bg-ivory-50 px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm font-bold tracking-[0.16em] text-coral-700 uppercase">Private</p>
        <h1 className="mt-2 font-display text-4xl text-plum-900">Visit stats</h1>
        <p className="mt-2 max-w-xl text-ink-muted">
          Unique visitors are counted once per day (hashed IP + browser). Pageviews are unique path
          visits per visitor per day — refreshes do not inflate the numbers.
          {baseline > 0 ? (
            <>
              {" "}
              All-time totals include a starting baseline of {baseline.toLocaleString("en-IN")}.
            </>
          ) : null}
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-white p-5 shadow-soft ring-1 ring-line">
            <p className="text-sm text-ink-muted">Gift views (all time)</p>
            <p className="mt-1 font-display text-3xl text-plum-900">{stats.giftViews}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-soft ring-1 ring-line">
            <p className="text-sm text-ink-muted">Gift opens (all time)</p>
            <p className="mt-1 font-display text-3xl text-plum-900">{stats.giftOpens}</p>
          </div>
        </div>

        <div className="mt-8 grid gap-6">
          <WindowCard title="Today" stats={stats.today} />
          <WindowCard title="Last 7 days" stats={stats.last7Days} />
          <WindowCard title="All time" stats={allTime} />
        </div>
      </div>
    </main>
  );
}
