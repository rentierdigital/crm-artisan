"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import type { Client, JobSite } from "@/types/database";
import JobSiteFormModal from "@/components/JobSiteFormModal";
import ConfirmDialog from "@/components/ConfirmDialog";
import UpgradePrompt from "@/components/UpgradePrompt";
import Toast from "@/components/Toast";

type ToastState = {
  message: string;
  type: "success" | "error";
} | null;

type StatusFilter = "all" | "planned" | "in_progress" | "completed";

const statusConfig = {
  planned: { label: "Planned", bg: "bg-yellow-50", text: "text-yellow-700", dot: "bg-yellow-400" },
  in_progress: { label: "In Progress", bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-400" },
  completed: { label: "Completed", bg: "bg-green-50", text: "text-green-700", dot: "bg-green-400" },
};

const FREE_TIER_LIMIT = 5;

export default function JobSitesPage() {
  const { user } = useAuth();
  const { isPremium } = useSubscription();
  const [jobSites, setJobSites] = useState<JobSite[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  // Modal state
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingJobSite, setEditingJobSite] = useState<JobSite | null>(null);

  // Delete state
  const [deletingJobSite, setDeletingJobSite] = useState<JobSite | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Upgrade prompt state
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);

  // Toast state
  const [toast, setToast] = useState<ToastState>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [jobSitesRes, clientsRes] = await Promise.all([
        supabase
          .from("job_sites")
          .select("*, client:clients(*)")
          .eq("user_id", user?.id ?? "")
          .order("created_at", { ascending: false }),
        supabase
          .from("clients")
          .select("*")
          .eq("user_id", user?.id ?? "")
          .order("name", { ascending: true }),
      ]);

      if (jobSitesRes.error) throw jobSitesRes.error;
      if (clientsRes.error) throw clientsRes.error;

      setJobSites(jobSitesRes.data ?? []);
      setClients(clientsRes.data ?? []);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load job sites";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Filter by status
  const filteredJobSites =
    statusFilter === "all"
      ? jobSites
      : jobSites.filter((js) => js.status === statusFilter);

  // Create or update a job site
  async function handleSaveJobSite(formData: {
    title: string;
    client_id: string;
    address: string;
    start_date: string;
    end_date: string;
    status: "planned" | "in_progress" | "completed";
    notes: string;
  }) {
    const payload = {
      title: formData.title.trim(),
      client_id: formData.client_id,
      address: formData.address.trim() || null,
      start_date: formData.start_date || null,
      end_date: formData.end_date || null,
      status: formData.status,
      notes: formData.notes.trim() || null,
    };

    if (editingJobSite) {
      const { error: updateError } = await supabase
        .from("job_sites")
        .update({ ...payload, updated_at: new Date().toISOString() })
        .eq("id", editingJobSite.id);

      if (updateError) throw updateError;

      setToast({ message: "Job site updated successfully", type: "success" });
    } else {
      const { error: insertError } = await supabase
        .from("job_sites")
        .insert({ ...payload, ...(user ? { user_id: user.id } : {}) });

      if (insertError) throw insertError;

      setToast({ message: "Job site added successfully", type: "success" });
    }

    setShowFormModal(false);
    setEditingJobSite(null);
    await fetchData();
  }

  // Delete a job site
  async function handleDeleteJobSite() {
    if (!deletingJobSite) return;

    setIsDeleting(true);
    try {
      const { error: deleteError } = await supabase
        .from("job_sites")
        .delete()
        .eq("id", deletingJobSite.id);

      if (deleteError) throw deleteError;

      setJobSites((prev) =>
        prev.filter((js) => js.id !== deletingJobSite.id)
      );
      setToast({ message: "Job site deleted", type: "success" });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to delete job site";
      setToast({ message, type: "error" });
    } finally {
      setIsDeleting(false);
      setDeletingJobSite(null);
    }
  }

  function openCreateModal() {
    // Check free tier limit: count active job sites (planned + in_progress)
    if (!isPremium) {
      const activeCount = jobSites.filter(
        (js) => js.status === "planned" || js.status === "in_progress"
      ).length;
      if (activeCount >= FREE_TIER_LIMIT) {
        setShowUpgradePrompt(true);
        return;
      }
    }
    setEditingJobSite(null);
    setShowFormModal(true);
  }

  function openEditModal(jobSite: JobSite) {
    setEditingJobSite(jobSite);
    setShowFormModal(true);
  }

  function closeFormModal() {
    setShowFormModal(false);
    setEditingJobSite(null);
  }

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Job Sites</h1>
          <p className="mt-1 text-sm text-muted">
            Track your active and completed job sites
          </p>
        </div>
        <button
          onClick={openCreateModal}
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
          Add Job Site
        </button>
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
                Failed to load job sites
              </p>
              <p className="mt-1 text-sm text-red-700">{error}</p>
              <button
                onClick={fetchData}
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
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="px-6 py-4 flex items-center gap-4">
                <div className="h-4 w-40 bg-gray-100 rounded animate-pulse" />
                <div className="h-4 w-28 bg-gray-100 rounded animate-pulse" />
                <div className="h-4 w-44 bg-gray-100 rounded animate-pulse" />
                <div className="h-4 w-20 bg-gray-100 rounded animate-pulse" />
                <div className="h-4 w-24 bg-gray-100 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Content (after loading) */}
      {!isLoading && !error && (
        <>
          {jobSites.length === 0 ? (
            /* Empty state */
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
                    d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z"
                  />
                </svg>
                <h3 className="mt-4 text-sm font-semibold text-gray-900">
                  No job sites yet
                </h3>
                <p className="mt-2 text-sm text-muted">
                  Create a job site to start tracking your work.
                </p>
                <button
                  onClick={openCreateModal}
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
                  Add Job Site
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Status filter */}
              <div className="mb-4 flex gap-2">
                {(
                  [
                    { value: "all", label: "All" },
                    { value: "planned", label: "Planned" },
                    { value: "in_progress", label: "In Progress" },
                    { value: "completed", label: "Completed" },
                  ] as const
                ).map((filter) => (
                  <button
                    key={filter.value}
                    onClick={() => setStatusFilter(filter.value)}
                    className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                      statusFilter === filter.value
                        ? "bg-primary text-white"
                        : "bg-white text-gray-600 border border-border hover:bg-gray-50"
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>

              {/* Job sites table */}
              <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-gray-50/50">
                        <th className="px-6 py-3 text-left font-medium text-muted">
                          Title
                        </th>
                        <th className="px-6 py-3 text-left font-medium text-muted">
                          Client
                        </th>
                        <th className="px-6 py-3 text-left font-medium text-muted">
                          Address
                        </th>
                        <th className="px-6 py-3 text-left font-medium text-muted">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left font-medium text-muted">
                          Start Date
                        </th>
                        <th className="px-6 py-3 text-right font-medium text-muted">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredJobSites.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-6 py-12 text-center text-sm text-muted"
                          >
                            No job sites with status &ldquo;
                            {statusFilter.replace("_", " ")}&rdquo;
                          </td>
                        </tr>
                      ) : (
                        filteredJobSites.map((jobSite) => {
                          const sc = statusConfig[jobSite.status];
                          return (
                            <tr
                              key={jobSite.id}
                              onClick={() => openEditModal(jobSite)}
                              className="hover:bg-gray-50 cursor-pointer transition-colors"
                            >
                              <td className="px-6 py-4 font-medium text-gray-900">
                                <Link
                                  href={`/job-sites/${jobSite.id}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="hover:text-primary transition-colors"
                                >
                                  {jobSite.title}
                                </Link>
                              </td>
                              <td className="px-6 py-4 text-gray-600">
                                {jobSite.client?.name ?? "—"}
                              </td>
                              <td className="px-6 py-4 text-gray-600">
                                {jobSite.address ?? "—"}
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
                                {jobSite.start_date
                                  ? new Date(
                                      jobSite.start_date
                                    ).toLocaleDateString()
                                  : "—"}
                              </td>
                              <td className="px-6 py-4 text-right">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDeletingJobSite(jobSite);
                                  }}
                                  className="inline-flex items-center rounded-lg p-1.5 text-gray-400 hover:text-destructive hover:bg-red-50 transition-colors"
                                  title="Delete job site"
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
                                    <line x1="10" y1="11" x2="10" y2="17" />
                                    <line x1="14" y1="11" x2="14" y2="17" />
                                  </svg>
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Result count */}
              <p className="mt-3 text-xs text-muted">
                {filteredJobSites.length}{" "}
                {filteredJobSites.length === 1 ? "job site" : "job sites"}
                {statusFilter !== "all" &&
                  ` with status "${statusFilter.replace("_", " ")}"`}
              </p>
            </>
          )}
        </>
      )}

      {/* Create / Edit modal */}
      {showFormModal && (
        <JobSiteFormModal
          jobSite={editingJobSite}
          clients={clients}
          onSave={handleSaveJobSite}
          onClose={closeFormModal}
        />
      )}

      {/* Delete confirmation dialog */}
      {deletingJobSite && (
        <ConfirmDialog
          title="Delete job site"
          message={`Are you sure you want to delete "${deletingJobSite.title}"? This will also delete all quotes linked to this job site. This cannot be undone.`}
          confirmLabel="Delete"
          onConfirm={handleDeleteJobSite}
          onCancel={() => setDeletingJobSite(null)}
          isLoading={isDeleting}
        />
      )}

      {/* Upgrade prompt */}
      {showUpgradePrompt && (
        <UpgradePrompt onClose={() => setShowUpgradePrompt(false)} />
      )}

      {/* Toast notifications */}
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
