"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import type { Client } from "@/types/database";
import ClientFormModal from "@/components/ClientFormModal";
import ConfirmDialog from "@/components/ConfirmDialog";
import Toast from "@/components/Toast";

type ToastState = {
  message: string;
  type: "success" | "error";
} | null;

// Extract city from an address string (last meaningful segment before ZIP/country)
function extractCity(address: string | null): string {
  if (!address) return "—";
  // Split by comma, trim, take the second part if it exists (typically city)
  const parts = address.split(",").map((p) => p.trim());
  if (parts.length >= 2) return parts[1];
  return parts[0];
}

export default function ClientsPage() {
  const { user } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Modal state
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  // Delete state
  const [deletingClient, setDeletingClient] = useState<Client | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast state
  const [toast, setToast] = useState<ToastState>(null);

  const fetchClients = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from("clients")
        .select("*")
        .eq("user_id", user?.id ?? "")
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;
      setClients(data ?? []);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load clients";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  // Filter clients by search query
  const filteredClients = clients.filter((client) =>
    client.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Create or update a client
  async function handleSaveClient(formData: {
    name: string;
    phone: string;
    email: string;
    address: string;
    notes: string;
  }) {
    const payload = {
      name: formData.name.trim(),
      phone: formData.phone.trim() || null,
      email: formData.email.trim() || null,
      address: formData.address.trim() || null,
      notes: formData.notes.trim() || null,
    };

    if (editingClient) {
      // Update — only if owned by current user
      const { error: updateError } = await supabase
        .from("clients")
        .update({ ...payload, updated_at: new Date().toISOString() })
        .eq("id", editingClient.id);

      if (updateError) throw updateError;

      setToast({ message: "Client updated successfully", type: "success" });
    } else {
      // Create — attach user_id
      const { error: insertError } = await supabase
        .from("clients")
        .insert({ ...payload, ...(user ? { user_id: user.id } : {}) });

      if (insertError) throw insertError;

      setToast({ message: "Client added successfully", type: "success" });
    }

    setShowFormModal(false);
    setEditingClient(null);
    await fetchClients();
  }

  // Delete a client
  async function handleDeleteClient() {
    if (!deletingClient) return;

    setIsDeleting(true);
    try {
      const { error: deleteError } = await supabase
        .from("clients")
        .delete()
        .eq("id", deletingClient.id);

      if (deleteError) throw deleteError;

      setClients((prev) =>
        prev.filter((c) => c.id !== deletingClient.id)
      );
      setToast({ message: "Client deleted", type: "success" });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to delete client";
      setToast({ message, type: "error" });
    } finally {
      setIsDeleting(false);
      setDeletingClient(null);
    }
  }

  function openCreateModal() {
    setEditingClient(null);
    setShowFormModal(true);
  }

  function openEditModal(client: Client) {
    setEditingClient(client);
    setShowFormModal(true);
  }

  function closeFormModal() {
    setShowFormModal(false);
    setEditingClient(null);
  }

  // ---------- Render ----------

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Clients</h1>
          <p className="mt-1 text-sm text-muted">
            Manage your client database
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
          Add Client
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
                Failed to load clients
              </p>
              <p className="mt-1 text-sm text-red-700">{error}</p>
              <button
                onClick={fetchClients}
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
                <div className="h-4 w-24 bg-gray-100 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Content (after loading) */}
      {!isLoading && !error && (
        <>
          {clients.length === 0 ? (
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
                    d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z"
                  />
                </svg>
                <h3 className="mt-4 text-sm font-semibold text-gray-900">
                  No clients yet
                </h3>
                <p className="mt-2 text-sm text-muted">
                  Add your first client to get started.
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
                  Add Client
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Search bar */}
              <div className="mb-4">
                <div className="relative">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search clients by name..."
                    className="w-full rounded-lg border border-border bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                  />
                </div>
              </div>

              {/* Client table */}
              <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-gray-50/50">
                        <th className="px-6 py-3 text-left font-medium text-muted">
                          Name
                        </th>
                        <th className="px-6 py-3 text-left font-medium text-muted">
                          Phone
                        </th>
                        <th className="px-6 py-3 text-left font-medium text-muted">
                          Email
                        </th>
                        <th className="px-6 py-3 text-left font-medium text-muted">
                          City
                        </th>
                        <th className="px-6 py-3 text-right font-medium text-muted">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredClients.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-6 py-12 text-center text-sm text-muted"
                          >
                            No clients match &ldquo;{searchQuery}&rdquo;
                          </td>
                        </tr>
                      ) : (
                        filteredClients.map((client) => (
                          <tr
                            key={client.id}
                            onClick={() => openEditModal(client)}
                            className="hover:bg-gray-50 cursor-pointer transition-colors"
                          >
                            <td className="px-6 py-4 font-medium text-gray-900">
                              {client.name}
                            </td>
                            <td className="px-6 py-4 text-gray-600">
                              {client.phone ?? "—"}
                            </td>
                            <td className="px-6 py-4 text-gray-600">
                              {client.email ?? "—"}
                            </td>
                            <td className="px-6 py-4 text-gray-600">
                              {extractCity(client.address)}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDeletingClient(client);
                                }}
                                className="inline-flex items-center rounded-lg p-1.5 text-gray-400 hover:text-destructive hover:bg-red-50 transition-colors"
                                title="Delete client"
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
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Result count */}
              <p className="mt-3 text-xs text-muted">
                {filteredClients.length}{" "}
                {filteredClients.length === 1 ? "client" : "clients"}
                {searchQuery && ` matching "${searchQuery}"`}
              </p>
            </>
          )}
        </>
      )}

      {/* Create / Edit modal */}
      {showFormModal && (
        <ClientFormModal
          client={editingClient}
          onSave={handleSaveClient}
          onClose={closeFormModal}
        />
      )}

      {/* Delete confirmation dialog */}
      {deletingClient && (
        <ConfirmDialog
          title="Delete client"
          message={`Are you sure you want to delete "${deletingClient.name}"? This cannot be undone.`}
          confirmLabel="Delete"
          onConfirm={handleDeleteClient}
          onCancel={() => setDeletingClient(null)}
          isLoading={isDeleting}
        />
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
