"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import type { JobSite } from "@/types/database";
import Toast from "@/components/Toast";

type ToastState = {
  message: string;
  type: "success" | "error";
} | null;

type LineItem = {
  tempId: string;
  description: string;
  quantity: string;
  unit_price: string;
  errors: { description?: string; quantity?: string; unit_price?: string };
};

function generateTempId() {
  return Math.random().toString(36).slice(2, 11);
}

function emptyLine(): LineItem {
  return {
    tempId: generateTempId(),
    description: "",
    quantity: "1",
    unit_price: "0",
    errors: {},
  };
}

function NewQuoteContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const preselectedJobSiteId = searchParams.get("job_site_id") ?? "";

  const [jobSites, setJobSites] = useState<(JobSite & { client?: { name: string } })[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  const [jobSiteId, setJobSiteId] = useState(preselectedJobSiteId);
  const [quoteNumber, setQuoteNumber] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [lines, setLines] = useState<LineItem[]>([emptyLine()]);

  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoadingData(true);
    try {
      // Fetch job sites with client names (only current user's)
      const { data: jsData, error: jsError } = await supabase
        .from("job_sites")
        .select("*, client:clients(name)")
        .eq("user_id", user?.id ?? "")
        .order("created_at", { ascending: false });

      if (jsError) throw jsError;
      setJobSites(jsData ?? []);

      // Generate next quote number (scoped to current user)
      const { data: lastQuote } = await supabase
        .from("quotes")
        .select("quote_number")
        .eq("user_id", user?.id ?? "")
        .order("created_at", { ascending: false })
        .limit(1);

      let nextNum = 1;
      if (lastQuote && lastQuote.length > 0) {
        const match = lastQuote[0].quote_number.match(/Q-(\d+)/);
        if (match) nextNum = parseInt(match[1], 10) + 1;
      }
      setQuoteNumber(`Q-${String(nextNum).padStart(3, "0")}`);
    } catch {
      setFormError("Failed to load data. Please try again.");
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function updateLine(tempId: string, field: keyof LineItem, value: string) {
    setLines((prev) =>
      prev.map((line) =>
        line.tempId === tempId
          ? {
              ...line,
              [field]: value,
              errors: { ...line.errors, [field]: undefined },
            }
          : line
      )
    );
  }

  function addLine() {
    setLines((prev) => [...prev, emptyLine()]);
  }

  function removeLine(tempId: string) {
    setLines((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((l) => l.tempId !== tempId);
    });
  }

  function lineTotal(line: LineItem): number {
    const qty = parseFloat(line.quantity) || 0;
    const price = parseFloat(line.unit_price) || 0;
    return qty * price;
  }

  function quoteTotal(): number {
    return lines.reduce((sum, line) => sum + lineTotal(line), 0);
  }

  function validateLines(): boolean {
    let valid = true;
    setLines((prev) =>
      prev.map((line) => {
        const errors: LineItem["errors"] = {};

        if (!line.description.trim()) {
          errors.description = "Required";
          valid = false;
        }

        const qty = parseFloat(line.quantity);
        if (isNaN(qty) || qty <= 0) {
          errors.quantity = "Must be > 0";
          valid = false;
        }

        const price = parseFloat(line.unit_price);
        if (isNaN(price) || price < 0) {
          errors.unit_price = "Must be >= 0";
          valid = false;
        }

        return { ...line, errors };
      })
    );
    return valid;
  }

  async function handleSave() {
    setFormError(null);

    if (!jobSiteId) {
      setFormError("Please select a job site.");
      return;
    }

    if (!validateLines()) return;

    setIsSaving(true);
    try {
      // Insert quote — attach user_id
      const { data: quoteData, error: quoteError } = await supabase
        .from("quotes")
        .insert({
          quote_number: quoteNumber,
          job_site_id: jobSiteId,
          date,
          status: "draft",
          ...(user ? { user_id: user.id } : {}),
        })
        .select("id")
        .single();

      if (quoteError) throw quoteError;

      // Insert line items
      const items = lines.map((line) => ({
        quote_id: quoteData.id,
        description: line.description.trim(),
        quantity: parseFloat(line.quantity),
        unit_price: parseFloat(line.unit_price),
      }));

      const { error: itemsError } = await supabase
        .from("quote_items")
        .insert(items);

      if (itemsError) throw itemsError;

      setToast({ message: "Quote created successfully", type: "success" });
      // Redirect to the quote detail page after a short delay
      setTimeout(() => {
        router.push(`/quotes/${quoteData.id}`);
      }, 500);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to save quote";
      setFormError(message);
    } finally {
      setIsSaving(false);
    }
  }

  function formatCurrency(amount: number): string {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  }

  if (isLoadingData) {
    return (
      <div>
        <div className="mb-8">
          <div className="h-6 w-32 bg-gray-100 rounded animate-pulse mb-4" />
          <div className="h-8 w-48 bg-gray-100 rounded animate-pulse" />
        </div>
        <div className="bg-white rounded-xl border border-border shadow-sm p-6">
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-10 w-full bg-gray-100 rounded animate-pulse"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Back link */}
      <button
        onClick={() => router.push("/quotes")}
        className="inline-flex items-center gap-1 text-sm text-muted hover:text-gray-900 mb-4 transition-colors"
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
          <path d="m15 18-6-6 6-6" />
        </svg>
        Back to Quotes
      </button>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">New Quote</h1>
          <p className="mt-1 text-sm text-muted">
            Quote number: {quoteNumber}
          </p>
        </div>
      </div>

      {formError && (
        <div className="mb-6 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {formError}
        </div>
      )}

      {/* Quote metadata */}
      <div className="bg-white rounded-xl border border-border shadow-sm p-6 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="quote-jobsite"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Job Site <span className="text-destructive">*</span>
            </label>
            <select
              id="quote-jobsite"
              value={jobSiteId}
              onChange={(e) => setJobSiteId(e.target.value)}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            >
              <option value="">Select a job site</option>
              {jobSites.map((js) => (
                <option key={js.id} value={js.id}>
                  {js.title}
                  {js.client?.name ? ` (${js.client.name})` : ""}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="quote-date"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Date
            </label>
            <input
              id="quote-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Line items */}
      <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-gray-900">Line Items</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-gray-50/50">
                <th className="px-6 py-3 text-left font-medium text-muted w-[40%]">
                  Description
                </th>
                <th className="px-4 py-3 text-left font-medium text-muted w-[15%]">
                  Qty
                </th>
                <th className="px-4 py-3 text-left font-medium text-muted w-[15%]">
                  Unit Price
                </th>
                <th className="px-4 py-3 text-right font-medium text-muted w-[15%]">
                  Total
                </th>
                <th className="px-4 py-3 w-[15%]" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {lines.map((line) => (
                <tr key={line.tempId}>
                  <td className="px-6 py-3">
                    <input
                      type="text"
                      value={line.description}
                      onChange={(e) =>
                        updateLine(line.tempId, "description", e.target.value)
                      }
                      placeholder="Item description"
                      className={`w-full rounded-lg border px-3 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors ${
                        line.errors.description
                          ? "border-destructive"
                          : "border-border"
                      }`}
                    />
                    {line.errors.description && (
                      <p className="mt-0.5 text-xs text-destructive">
                        {line.errors.description}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      value={line.quantity}
                      onChange={(e) =>
                        updateLine(line.tempId, "quantity", e.target.value)
                      }
                      min="0.01"
                      step="any"
                      className={`w-full rounded-lg border px-3 py-1.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors ${
                        line.errors.quantity
                          ? "border-destructive"
                          : "border-border"
                      }`}
                    />
                    {line.errors.quantity && (
                      <p className="mt-0.5 text-xs text-destructive">
                        {line.errors.quantity}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      value={line.unit_price}
                      onChange={(e) =>
                        updateLine(line.tempId, "unit_price", e.target.value)
                      }
                      min="0"
                      step="any"
                      className={`w-full rounded-lg border px-3 py-1.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors ${
                        line.errors.unit_price
                          ? "border-destructive"
                          : "border-border"
                      }`}
                    />
                    {line.errors.unit_price && (
                      <p className="mt-0.5 text-xs text-destructive">
                        {line.errors.unit_price}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">
                    {formatCurrency(lineTotal(line))}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => removeLine(line.tempId)}
                      disabled={lines.length <= 1}
                      className="inline-flex items-center rounded-lg p-1.5 text-gray-400 hover:text-destructive hover:bg-red-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Remove line"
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
                        <path d="M3 6h18" />
                        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add line + total */}
        <div className="px-6 py-4 border-t border-border flex items-center justify-between">
          <button
            type="button"
            onClick={addLine}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-hover transition-colors"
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
            Add Line Item
          </button>
          <div className="text-right">
            <span className="text-sm text-muted mr-4">Total:</span>
            <span className="text-lg font-bold text-gray-900">
              {formatCurrency(quoteTotal())}
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={() => router.push("/quotes")}
          disabled={isSaving}
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover transition-colors disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save Draft"}
        </button>
      </div>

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

export default function NewQuotePage() {
  return (
    <Suspense
      fallback={
        <div>
          <div className="mb-8">
            <div className="h-8 w-48 bg-gray-100 rounded animate-pulse" />
          </div>
          <div className="bg-white rounded-xl border border-border shadow-sm p-6">
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-10 w-full bg-gray-100 rounded animate-pulse"
                />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <NewQuoteContent />
    </Suspense>
  );
}
