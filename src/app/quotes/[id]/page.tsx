"use client";

import { useState, useEffect, useCallback, use } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import type { Quote, QuoteItem } from "@/types/database";
import { generateQuotePdf } from "@/lib/generateQuotePdf";
import ConfirmDialog from "@/components/ConfirmDialog";
import Toast from "@/components/Toast";

type ToastState = {
  message: string;
  type: "success" | "error";
} | null;

type QuoteWithDetails = Quote & {
  items: QuoteItem[];
  job_site?: {
    title: string;
    address: string | null;
    client?: {
      name: string;
      address: string | null;
    };
  };
};

type LineItem = {
  id?: string;
  tempId: string;
  description: string;
  quantity: string;
  unit_price: string;
  errors: { description?: string; quantity?: string; unit_price?: string };
};

function generateTempId() {
  return Math.random().toString(36).slice(2, 11);
}

const statusConfig = {
  draft: {
    label: "Draft",
    bg: "bg-gray-100",
    text: "text-gray-700",
    dot: "bg-gray-400",
  },
  sent: {
    label: "Sent",
    bg: "bg-yellow-50",
    text: "text-yellow-700",
    dot: "bg-yellow-400",
  },
  accepted: {
    label: "Accepted",
    bg: "bg-green-50",
    text: "text-green-700",
    dot: "bg-green-400",
  },
  rejected: {
    label: "Rejected",
    bg: "bg-red-50",
    text: "text-red-700",
    dot: "bg-red-400",
  },
};

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

export default function QuoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();

  const [quote, setQuote] = useState<QuoteWithDetails | null>(null);
  const [lines, setLines] = useState<LineItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isReadOnly = quote
    ? quote.status !== "draft"
    : false;

  const fetchQuote = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from("quotes")
        .select(
          "*, items:quote_items(*), job_site:job_sites(title, address, client:clients(name, address))"
        )
        .eq("id", id)
        .eq("user_id", user?.id ?? "")
        .single();

      if (fetchError) throw fetchError;

      setQuote(data);

      // Convert items to editable line items
      const editableLines: LineItem[] = (data.items ?? []).map(
        (item: QuoteItem) => ({
          id: item.id,
          tempId: generateTempId(),
          description: item.description,
          quantity: String(item.quantity),
          unit_price: String(item.unit_price),
          errors: {},
        })
      );

      if (editableLines.length === 0) {
        editableLines.push({
          tempId: generateTempId(),
          description: "",
          quantity: "1",
          unit_price: "0",
          errors: {},
        });
      }

      setLines(editableLines);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load quote";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchQuote();
  }, [fetchQuote]);

  function updateLine(tempId: string, field: string, value: string) {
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
    setLines((prev) => [
      ...prev,
      {
        tempId: generateTempId(),
        description: "",
        quantity: "1",
        unit_price: "0",
        errors: {},
      },
    ]);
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
    if (!quote || isReadOnly) return;
    setFormError(null);

    if (!validateLines()) return;

    setIsSaving(true);
    try {
      // Delete existing items
      const { error: deleteError } = await supabase
        .from("quote_items")
        .delete()
        .eq("quote_id", quote.id);

      if (deleteError) throw deleteError;

      // Insert new items
      const items = lines.map((line) => ({
        quote_id: quote.id,
        description: line.description.trim(),
        quantity: parseFloat(line.quantity),
        unit_price: parseFloat(line.unit_price),
      }));

      const { error: insertError } = await supabase
        .from("quote_items")
        .insert(items);

      if (insertError) throw insertError;

      // Update the quote's updated_at
      const { error: updateError } = await supabase
        .from("quotes")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", quote.id);

      if (updateError) throw updateError;

      setToast({ message: "Quote saved successfully", type: "success" });
      await fetchQuote();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to save quote";
      setFormError(message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleStatusChange(
    newStatus: "sent" | "accepted" | "rejected"
  ) {
    if (!quote) return;
    setIsUpdatingStatus(true);

    try {
      // If changing to sent, save lines first
      if (newStatus === "sent" && quote.status === "draft") {
        if (!validateLines()) {
          setIsUpdatingStatus(false);
          return;
        }

        // Delete and re-insert items
        await supabase.from("quote_items").delete().eq("quote_id", quote.id);

        const items = lines.map((line) => ({
          quote_id: quote.id,
          description: line.description.trim(),
          quantity: parseFloat(line.quantity),
          unit_price: parseFloat(line.unit_price),
        }));

        const { error: itemsError } = await supabase
          .from("quote_items")
          .insert(items);

        if (itemsError) throw itemsError;
      }

      const { error: updateError } = await supabase
        .from("quotes")
        .update({
          status: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", quote.id);

      if (updateError) throw updateError;

      const labels = { sent: "sent", accepted: "accepted", rejected: "rejected" };
      setToast({
        message: `Quote marked as ${labels[newStatus]}`,
        type: "success",
      });
      await fetchQuote();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update status";
      setToast({ message, type: "error" });
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  function handleDownloadPdf() {
    if (!quote) return;

    const pdfData = {
      ...quote,
      items: lines.map((line) => ({
        id: line.id ?? "",
        quote_id: quote.id,
        description: line.description.trim(),
        quantity: parseFloat(line.quantity) || 0,
        unit_price: parseFloat(line.unit_price) || 0,
        created_at: "",
      })),
    };

    generateQuotePdf(pdfData);
  }

  async function handleDelete() {
    if (!quote) return;
    setIsDeleting(true);

    try {
      // Delete items first
      const { error: itemsError } = await supabase
        .from("quote_items")
        .delete()
        .eq("quote_id", quote.id);

      if (itemsError) throw itemsError;

      // Delete quote
      const { error: quoteError } = await supabase
        .from("quotes")
        .delete()
        .eq("id", quote.id);

      if (quoteError) throw quoteError;

      setToast({ message: "Quote deleted", type: "success" });
      setTimeout(() => router.push("/quotes"), 500);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to delete quote";
      setToast({ message, type: "error" });
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  }

  // Loading state
  if (isLoading) {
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

  // Error state
  if (error || !quote) {
    return (
      <div>
        <button
          onClick={() => router.push("/quotes")}
          className="inline-flex items-center gap-1 text-sm text-muted hover:text-gray-900 mb-4"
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
        <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-4">
          <p className="text-sm font-medium text-red-800">
            {error ?? "Quote not found"}
          </p>
        </div>
      </div>
    );
  }

  const sc = statusConfig[quote.status];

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

      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Quote {quote.quote_number}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {quote.job_site?.client?.name ?? "—"} &mdash;{" "}
            {quote.job_site?.title ?? "—"}
          </p>
          <p className="text-sm text-muted">
            Date:{" "}
            {new Date(quote.date).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${sc.bg} ${sc.text}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${sc.dot}`} />
            {sc.label}
          </span>
          <button
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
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
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Download PDF
          </button>
        </div>
      </div>

      {formError && (
        <div className="mb-6 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {formError}
        </div>
      )}

      {isReadOnly && (
        <div className="mb-6 rounded-lg bg-blue-50 border border-blue-200 px-4 py-3 text-sm text-blue-700">
          This quote is {quote.status} and cannot be edited.
        </div>
      )}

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
                {!isReadOnly && <th className="px-4 py-3 w-[15%]" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {lines.map((line) => (
                <tr key={line.tempId}>
                  <td className="px-6 py-3">
                    {isReadOnly ? (
                      <span className="text-gray-900">{line.description}</span>
                    ) : (
                      <>
                        <input
                          type="text"
                          value={line.description}
                          onChange={(e) =>
                            updateLine(
                              line.tempId,
                              "description",
                              e.target.value
                            )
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
                      </>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {isReadOnly ? (
                      <span className="text-gray-900">{line.quantity}</span>
                    ) : (
                      <>
                        <input
                          type="number"
                          value={line.quantity}
                          onChange={(e) =>
                            updateLine(
                              line.tempId,
                              "quantity",
                              e.target.value
                            )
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
                      </>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {isReadOnly ? (
                      <span className="text-gray-900">
                        {formatCurrency(parseFloat(line.unit_price) || 0)}
                      </span>
                    ) : (
                      <>
                        <input
                          type="number"
                          value={line.unit_price}
                          onChange={(e) =>
                            updateLine(
                              line.tempId,
                              "unit_price",
                              e.target.value
                            )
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
                      </>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">
                    {formatCurrency(lineTotal(line))}
                  </td>
                  {!isReadOnly && (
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
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add line + total */}
        <div className="px-6 py-4 border-t border-border flex items-center justify-between">
          {!isReadOnly ? (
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
          ) : (
            <div />
          )}
          <div className="text-right">
            <span className="text-sm text-muted mr-4">Total:</span>
            <span className="text-lg font-bold text-gray-900">
              {formatCurrency(quoteTotal())}
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <div>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-destructive hover:bg-red-50 transition-colors"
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
            Delete Quote
          </button>
        </div>

        <div className="flex gap-3">
          {quote.status === "draft" && (
            <>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                {isSaving ? "Saving..." : "Save Draft"}
              </button>
              <button
                onClick={() => handleStatusChange("sent")}
                disabled={isUpdatingStatus}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover transition-colors disabled:opacity-50"
              >
                {isUpdatingStatus ? "Sending..." : "Mark as Sent"}
              </button>
            </>
          )}

          {quote.status === "sent" && (
            <>
              <button
                onClick={() => handleStatusChange("rejected")}
                disabled={isUpdatingStatus}
                className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 transition-colors disabled:opacity-50"
              >
                Reject
              </button>
              <button
                onClick={() => handleStatusChange("accepted")}
                disabled={isUpdatingStatus}
                className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                Accept
              </button>
            </>
          )}
        </div>
      </div>

      {/* Delete confirmation */}
      {showDeleteConfirm && (
        <ConfirmDialog
          title="Delete quote"
          message={`Are you sure you want to delete quote ${quote.quote_number}? This cannot be undone.`}
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteConfirm(false)}
          isLoading={isDeleting}
        />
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
