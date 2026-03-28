"use client";

import { useState, useEffect, useCallback, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import type { JobSite, Quote, QuoteItem } from "@/types/database";
import Toast from "@/components/Toast";

type ToastState = {
  message: string;
  type: "success" | "error";
} | null;

type QuoteWithItems = Quote & { items: QuoteItem[] };

const statusConfig = {
  planned: { label: "Planned", bg: "bg-yellow-50", text: "text-yellow-700", dot: "bg-yellow-400" },
  in_progress: { label: "In Progress", bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-400" },
  completed: { label: "Completed", bg: "bg-green-50", text: "text-green-700", dot: "bg-green-400" },
};

const quoteStatusConfig = {
  draft: { label: "Draft", bg: "bg-gray-100", text: "text-gray-700", dot: "bg-gray-400" },
  sent: { label: "Sent", bg: "bg-yellow-50", text: "text-yellow-700", dot: "bg-yellow-400" },
  accepted: { label: "Accepted", bg: "bg-green-50", text: "text-green-700", dot: "bg-green-400" },
  rejected: { label: "Rejected", bg: "bg-red-50", text: "text-red-700", dot: "bg-red-400" },
};

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

export default function JobSiteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();

  const [jobSite, setJobSite] = useState<JobSite | null>(null);
  const [quotes, setQuotes] = useState<QuoteWithItems[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { data: jsData, error: jsError } = await supabase
        .from("job_sites")
        .select("*, client:clients(*)")
        .eq("id", id)
        .eq("user_id", user?.id ?? "")
        .single();

      if (jsError) throw jsError;
      setJobSite(jsData);

      const { data: quotesData, error: quotesError } = await supabase
        .from("quotes")
        .select("*, items:quote_items(*)")
        .eq("job_site_id", id)
        .eq("user_id", user?.id ?? "")
        .order("created_at", { ascending: false });

      if (quotesError) throw quotesError;
      setQuotes(quotesData ?? []);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load job site";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (isLoading) {
    return (
      <div>
        <div className="mb-8">
          <div className="h-6 w-32 bg-gray-100 rounded animate-pulse mb-4" />
          <div className="h-8 w-64 bg-gray-100 rounded animate-pulse" />
        </div>
        <div className="bg-white rounded-xl border border-border shadow-sm p-6">
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-4 w-full bg-gray-100 rounded animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !jobSite) {
    return (
      <div>
        <button
          onClick={() => router.push("/job-sites")}
          className="inline-flex items-center gap-1 text-sm text-muted hover:text-gray-900 mb-4"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
            <path d="m15 18-6-6 6-6" />
          </svg>
          Back to Job Sites
        </button>
        <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-4">
          <p className="text-sm font-medium text-red-800">
            {error ?? "Job site not found"}
          </p>
        </div>
      </div>
    );
  }

  const sc = statusConfig[jobSite.status];

  return (
    <div>
      {/* Back link */}
      <button
        onClick={() => router.push("/job-sites")}
        className="inline-flex items-center gap-1 text-sm text-muted hover:text-gray-900 mb-4 transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
          <path d="m15 18-6-6 6-6" />
        </svg>
        Back to Job Sites
      </button>

      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{jobSite.title}</h1>
          <p className="mt-1 text-sm text-muted">
            Client:{" "}
            <span className="text-gray-700 font-medium">
              {jobSite.client?.name ?? "—"}
            </span>
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${sc.bg} ${sc.text}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${sc.dot}`} />
          {sc.label}
        </span>
      </div>

      {/* Job site details */}
      <div className="bg-white rounded-xl border border-border shadow-sm p-6 mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-muted">Address</span>
            <p className="mt-1 text-gray-900">{jobSite.address ?? "—"}</p>
          </div>
          <div>
            <span className="text-muted">Start Date</span>
            <p className="mt-1 text-gray-900">
              {jobSite.start_date
                ? new Date(jobSite.start_date).toLocaleDateString()
                : "—"}
            </p>
          </div>
          <div>
            <span className="text-muted">End Date</span>
            <p className="mt-1 text-gray-900">
              {jobSite.end_date
                ? new Date(jobSite.end_date).toLocaleDateString()
                : "—"}
            </p>
          </div>
          {jobSite.notes && (
            <div className="sm:col-span-2">
              <span className="text-muted">Notes</span>
              <p className="mt-1 text-gray-900">{jobSite.notes}</p>
            </div>
          )}
        </div>
      </div>

      {/* Quotes section */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Quotes</h2>
        <Link
          href={`/quotes/new?job_site_id=${jobSite.id}`}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-primary-hover transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="M12 5v14" />
            <path d="M5 12h14" />
          </svg>
          New Quote
        </Link>
      </div>

      {quotes.length === 0 ? (
        <div className="bg-white rounded-xl border border-border shadow-sm">
          <div className="px-6 py-12 text-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              className="mx-auto h-10 w-10 text-gray-300"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
              />
            </svg>
            <p className="mt-3 text-sm text-muted">
              No quotes yet for this job site.
            </p>
            <Link
              href={`/quotes/new?job_site_id=${jobSite.id}`}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-primary-hover transition-colors"
            >
              Create First Quote
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-gray-50/50">
                  <th className="px-6 py-3 text-left font-medium text-muted">
                    Quote #
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-muted">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left font-medium text-muted">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right font-medium text-muted">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {quotes.map((quote) => {
                  const qsc = quoteStatusConfig[quote.status];
                  const total = (quote.items ?? []).reduce(
                    (sum, item) => sum + item.quantity * item.unit_price,
                    0
                  );
                  return (
                    <tr
                      key={quote.id}
                      onClick={() => router.push(`/quotes/${quote.id}`)}
                      className="hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {quote.quote_number}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {new Date(quote.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${qsc.bg} ${qsc.text}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${qsc.dot}`}
                          />
                          {qsc.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-medium text-gray-900">
                        {formatCurrency(total)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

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
