"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import type { Quote, QuoteItem } from "@/types/database";

type QuoteWithDetails = Quote & {
  items: QuoteItem[];
  job_site?: {
    title: string;
    client?: { name: string };
  };
};

const statusConfig = {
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

export default function QuotesPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [quotes, setQuotes] = useState<QuoteWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchQuotes = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from("quotes")
        .select("*, items:quote_items(*), job_site:job_sites(title, client:clients(name))")
        .eq("user_id", user?.id ?? "")
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;
      setQuotes(data ?? []);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load quotes";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuotes();
  }, [fetchQuotes]);

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quotes</h1>
          <p className="mt-1 text-sm text-muted">
            Create and manage your quotes
          </p>
        </div>
        <Link
          href="/quotes/new"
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

      {/* Error state */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-6 py-4">
          <div className="flex items-start gap-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 text-red-600 mt-0.5 shrink-0"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <div>
              <p className="text-sm font-medium text-red-800">
                Failed to load quotes
              </p>
              <p className="mt-1 text-sm text-red-700">{error}</p>
              <button
                onClick={fetchQuotes}
                className="mt-2 text-sm font-medium text-red-700 underline hover:text-red-800"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading skeleton */}
      {isLoading && (
        <div className="bg-white rounded-xl border border-border shadow-sm">
          <div className="px-6 py-4 border-b border-border">
            <div className="h-8 w-64 bg-gray-100 rounded-lg animate-pulse" />
          </div>
          <div className="divide-y divide-border">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="px-6 py-4 flex items-center gap-4">
                <div className="h-4 w-20 bg-gray-100 rounded animate-pulse" />
                <div className="h-4 w-32 bg-gray-100 rounded animate-pulse" />
                <div className="h-4 w-20 bg-gray-100 rounded animate-pulse" />
                <div className="h-4 w-24 bg-gray-100 rounded animate-pulse" />
                <div className="h-4 w-20 bg-gray-100 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Content */}
      {!isLoading && !error && (
        <>
          {quotes.length === 0 ? (
            <div className="bg-white rounded-xl border border-border shadow-sm">
              <div className="px-6 py-16 text-center">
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
                    d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                  />
                </svg>
                <h3 className="mt-4 text-sm font-semibold text-gray-900">
                  No quotes yet
                </h3>
                <p className="mt-2 text-sm text-muted">
                  Create your first quote for a client.
                </p>
                <Link
                  href="/quotes/new"
                  className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-primary-hover transition-colors"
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
            </div>
          ) : (
            <>
              <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-gray-50/50">
                        <th className="px-6 py-3 text-left font-medium text-muted">
                          Quote #
                        </th>
                        <th className="px-6 py-3 text-left font-medium text-muted">
                          Client
                        </th>
                        <th className="px-6 py-3 text-left font-medium text-muted">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left font-medium text-muted">
                          Date
                        </th>
                        <th className="px-6 py-3 text-right font-medium text-muted">
                          Total
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {quotes.map((quote) => {
                        const sc = statusConfig[quote.status];
                        const total = (quote.items ?? []).reduce(
                          (sum, item) =>
                            sum + item.quantity * item.unit_price,
                          0
                        );
                        return (
                          <tr
                            key={quote.id}
                            onClick={() =>
                              router.push(`/quotes/${quote.id}`)
                            }
                            className="hover:bg-gray-50 cursor-pointer transition-colors"
                          >
                            <td className="px-6 py-4 font-medium text-gray-900">
                              {quote.quote_number}
                            </td>
                            <td className="px-6 py-4 text-gray-600">
                              {quote.job_site?.client?.name ?? "—"}
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${sc.bg} ${sc.text}`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${sc.dot}`}
                                />
                                {sc.label}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-gray-600">
                              {new Date(quote.date).toLocaleDateString()}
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

              <p className="mt-3 text-xs text-muted">
                {quotes.length} {quotes.length === 1 ? "quote" : "quotes"}
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}
