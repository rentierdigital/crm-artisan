"use client";

import { Suspense, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import Toast from "@/components/Toast";

export default function DashboardPageWrapper() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}

function DashboardSkeleton() {
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="h-7 w-32 bg-gray-100 rounded animate-pulse" />
          <div className="mt-2 h-4 w-48 bg-gray-100 rounded animate-pulse" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-xl border border-border p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="h-4 w-24 bg-gray-100 rounded animate-pulse" />
              <div className="h-8 w-8 bg-gray-100 rounded-lg animate-pulse" />
            </div>
            <div className="h-8 w-16 bg-gray-100 rounded animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}

type DashboardData = {
  totalClients: number;
  activeJobSites: number;
  pendingQuotes: number;
  monthlyRevenue: number;
};

type ActivityItem = {
  id: string;
  type: "client" | "job_site" | "quote";
  label: string;
  updatedAt: string;
};

type ToastState = {
  message: string;
  type: "success" | "error";
} | null;

function DashboardContent() {
  const { user } = useAuth();
  const { isPremium } = useSubscription();
  const searchParams = useSearchParams();
  const [data, setData] = useState<DashboardData | null>(null);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  // Show upgrade success toast
  useEffect(() => {
    if (searchParams.get("upgraded") === "true") {
      setToast({ message: "Welcome to Premium! You now have unlimited job sites.", type: "success" });
      // Clean up the URL
      window.history.replaceState({}, "", "/");
    }
  }, [searchParams]);

  const fetchDashboard = useCallback(async () => {
    if (!user) return;

    setIsLoading(true);
    setError(null);

    try {
      // Fetch all counts in parallel
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

      const [clientsRes, jobSitesRes, quotesRes, revenueQuotesRes] =
        await Promise.all([
          // Total clients
          supabase
            .from("clients")
            .select("id", { count: "exact", head: true })
            .eq("user_id", user.id),
          // Active job sites (planned or in_progress)
          supabase
            .from("job_sites")
            .select("id", { count: "exact", head: true })
            .eq("user_id", user.id)
            .in("status", ["planned", "in_progress"]),
          // Pending quotes (draft or sent)
          supabase
            .from("quotes")
            .select("id", { count: "exact", head: true })
            .eq("user_id", user.id)
            .in("status", ["draft", "sent"]),
          // Revenue: accepted quotes this month with their items
          supabase
            .from("quotes")
            .select("id, quote_items(quantity, unit_price)")
            .eq("user_id", user.id)
            .eq("status", "accepted")
            .gte("created_at", monthStart),
        ]);

      if (clientsRes.error) throw clientsRes.error;
      if (jobSitesRes.error) throw jobSitesRes.error;
      if (quotesRes.error) throw quotesRes.error;
      if (revenueQuotesRes.error) throw revenueQuotesRes.error;

      // Calculate monthly revenue from quote items
      let monthlyRevenue = 0;
      if (revenueQuotesRes.data) {
        for (const quote of revenueQuotesRes.data) {
          const items = (quote as Record<string, unknown>).quote_items as
            | { quantity: number; unit_price: number }[]
            | null;
          if (items) {
            for (const item of items) {
              monthlyRevenue += item.quantity * item.unit_price;
            }
          }
        }
      }

      setData({
        totalClients: clientsRes.count ?? 0,
        activeJobSites: jobSitesRes.count ?? 0,
        pendingQuotes: quotesRes.count ?? 0,
        monthlyRevenue,
      });

      // Fetch recent activity: last 5 updated items across tables
      const [recentClients, recentJobSites, recentQuotes] = await Promise.all([
        supabase
          .from("clients")
          .select("id, name, updated_at")
          .eq("user_id", user.id)
          .order("updated_at", { ascending: false })
          .limit(5),
        supabase
          .from("job_sites")
          .select("id, title, updated_at")
          .eq("user_id", user.id)
          .order("updated_at", { ascending: false })
          .limit(5),
        supabase
          .from("quotes")
          .select("id, quote_number, updated_at")
          .eq("user_id", user.id)
          .order("updated_at", { ascending: false })
          .limit(5),
      ]);

      const items: ActivityItem[] = [];

      if (recentClients.data) {
        for (const c of recentClients.data) {
          items.push({
            id: c.id,
            type: "client",
            label: c.name,
            updatedAt: c.updated_at,
          });
        }
      }
      if (recentJobSites.data) {
        for (const js of recentJobSites.data) {
          items.push({
            id: js.id,
            type: "job_site",
            label: js.title,
            updatedAt: js.updated_at,
          });
        }
      }
      if (recentQuotes.data) {
        for (const q of recentQuotes.data) {
          items.push({
            id: q.id,
            type: "quote",
            label: `Quote ${q.quote_number}`,
            updatedAt: q.updated_at,
          });
        }
      }

      // Sort by updated_at desc and take 5
      items.sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
      setActivity(items.slice(0, 5));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load dashboard";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  async function handleUpgrade() {
    setIsCheckingOut(true);
    try {
      const res = await fetch("/api/checkout", { method: "POST" });
      const json = await res.json();
      if (json.url) {
        window.location.href = json.url;
      } else {
        setToast({
          message: json.error || "Could not start checkout",
          type: "error",
        });
        setIsCheckingOut(false);
      }
    } catch {
      setToast({ message: "Could not start checkout", type: "error" });
      setIsCheckingOut(false);
    }
  }

  function formatCurrency(amount: number): string {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  function formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  }

  const typeConfig = {
    client: {
      label: "Client",
      href: (id: string) => `/clients`,
      bg: "bg-blue-50",
      text: "text-blue-700",
    },
    job_site: {
      label: "Job Site",
      href: (id: string) => `/job-sites/${id}`,
      bg: "bg-green-50",
      text: "text-green-700",
    },
    quote: {
      label: "Quote",
      href: (id: string) => `/quotes`,
      bg: "bg-purple-50",
      text: "text-purple-700",
    },
  };

  const cards = [
    {
      title: "Total Clients",
      value: data ? data.totalClients.toString() : "0",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Active Job Sites",
      value: data ? data.activeJobSites.toString() : "0",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      ),
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      title: "Pending Quotes",
      value: data ? data.pendingQuotes.toString() : "0",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6" />
          <path d="M16 13H8" />
          <path d="M16 17H8" />
          <path d="M10 9H8" />
        </svg>
      ),
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      title: "Monthly Revenue",
      value: data ? formatCurrency(data.monthlyRevenue) : "$0",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
          <line x1="12" y1="1" x2="12" y2="23" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      ),
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
  ];

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            Overview of your business activity
          </p>
        </div>
        {/* Plan badge */}
        {isPremium ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700 border border-green-200">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
            Premium
          </span>
        ) : (
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 border border-gray-200">
              Free Plan
            </span>
            <button
              onClick={handleUpgrade}
              disabled={isCheckingOut}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-hover transition-colors disabled:opacity-50"
            >
              {isCheckingOut ? (
                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                  <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
                </svg>
              )}
              Upgrade to Premium - $19/mo
            </button>
          </div>
        )}
      </div>

      {/* Error state */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-6 py-4">
          <div className="flex items-start gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-red-600 mt-0.5 shrink-0">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <div>
              <p className="text-sm font-medium text-red-800">Something went wrong</p>
              <p className="mt-1 text-sm text-red-700">Check your connection and try again.</p>
              <button
                onClick={fetchDashboard}
                className="mt-2 text-sm font-medium text-red-700 underline hover:text-red-800"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading skeletons */}
      {isLoading && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-white rounded-xl border border-border p-6 shadow-sm"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="h-4 w-24 bg-gray-100 rounded animate-pulse" />
                  <div className="h-8 w-8 bg-gray-100 rounded-lg animate-pulse" />
                </div>
                <div className="h-8 w-16 bg-gray-100 rounded animate-pulse" />
              </div>
            ))}
          </div>
          <div className="bg-white rounded-xl border border-border shadow-sm">
            <div className="px-6 py-4 border-b border-border">
              <div className="h-5 w-32 bg-gray-100 rounded animate-pulse" />
            </div>
            <div className="divide-y divide-border">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="px-6 py-4 flex items-center gap-4">
                  <div className="h-4 w-16 bg-gray-100 rounded animate-pulse" />
                  <div className="h-4 w-40 bg-gray-100 rounded animate-pulse" />
                  <div className="ml-auto h-4 w-20 bg-gray-100 rounded animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Loaded content */}
      {!isLoading && !error && (
        <>
          {/* Metric cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {cards.map((card) => (
              <div
                key={card.title}
                className="bg-white rounded-xl border border-border p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-medium text-muted">{card.title}</p>
                  <div className={`p-2 rounded-lg ${card.bg}`}>
                    <span className={card.color}>{card.icon}</span>
                  </div>
                </div>
                <p className="text-3xl font-bold text-gray-900">{card.value}</p>
              </div>
            ))}
          </div>

          {/* Recent activity */}
          <div className="bg-white rounded-xl border border-border shadow-sm">
            <div className="px-6 py-4 border-b border-border">
              <h2 className="text-lg font-semibold text-gray-900">
                Recent Activity
              </h2>
            </div>

            {activity.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  className="mx-auto h-12 w-12 text-gray-300"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                  />
                </svg>
                <p className="mt-4 text-sm text-muted">
                  No activity yet. Start by adding your first client.
                </p>
                <Link
                  href="/clients"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-primary-hover transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                    <path d="M12 5v14" />
                    <path d="M5 12h14" />
                  </svg>
                  Add your first client
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {activity.map((item) => {
                  const config = typeConfig[item.type];
                  return (
                    <Link
                      key={`${item.type}-${item.id}`}
                      href={config.href(item.id)}
                      className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors"
                    >
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${config.bg} ${config.text}`}
                      >
                        {config.label}
                      </span>
                      <span className="text-sm font-medium text-gray-900 truncate">
                        {item.label}
                      </span>
                      <span className="ml-auto text-xs text-muted whitespace-nowrap">
                        {formatDate(item.updatedAt)}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
