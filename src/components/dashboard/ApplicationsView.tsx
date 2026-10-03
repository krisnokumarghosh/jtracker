"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRightFromSquare,
  Eye,
  Magnifier,
  TrashBin,
  Xmark,
} from "@gravity-ui/icons";
import { Applications } from "@/lib/dataInterfase/application";
import { deleteApplicationAction } from "@/lib/actions/applications";
import { errorToast, successToast } from "@/lib/toasts";

/* ------------------------------------------------------------------ */
/* Filter & Status Options (Matches NewApplicationModal)               */
/* ------------------------------------------------------------------ */

const STATUS_OPTIONS = [
  "all",
  "applied",
  "interview",
  "interview completed",
  "offer",
  "rejected",
  "ghosted",
];

const JOB_TYPE_OPTIONS = ["all", "remote", "on-site", "hybrid"];

/* ------------------------------------------------------------------ */
/* Helper: Status Badge Style                                          */
/* ------------------------------------------------------------------ */

function getStatusBadgeClass(status: string) {
  const s = status.toLowerCase();
  switch (s) {
    case "applied":
      return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    case "interview":
      return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    case "interview completed":
      return "bg-purple-500/10 text-purple-400 border-purple-500/20";
    case "offer":
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    case "rejected":
      return "bg-rose-500/10 text-rose-400 border-rose-500/20";
    case "ghosted":
      return "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";
    default:
      return "bg-zinc-500/10 text-zinc-300 border-white/10";
  }
}

/* ------------------------------------------------------------------ */
/* Helper: Date Formatter (e.g. "Oct 12, 2026")                        */
/* ------------------------------------------------------------------ */

function formatDate(dateString: string) {
  if (!dateString) return "—";
  try {
    const parts = dateString.split("-");
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      return new Date(year, month, day).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    }
    return dateString;
  } catch {
    return dateString;
  }
}

/* ------------------------------------------------------------------ */
/* Helper: Format Salary                                               */
/* ------------------------------------------------------------------ */

function formatSalary(app: Applications) {
  const { minSalary, maxSalary, currency, sallaryType } = app;
  if (!minSalary && !maxSalary) return "—";

  const curr = currency ? ` ${currency}` : "";
  const period = sallaryType ? ` / ${sallaryType}` : "";

  if (minSalary && maxSalary) {
    return `${minSalary.toLocaleString()} - ${maxSalary.toLocaleString()}${curr}${period}`;
  }
  if (minSalary) {
    return `From ${minSalary.toLocaleString()}${curr}${period}`;
  }
  if (maxSalary) {
    return `Up to ${maxSalary.toLocaleString()}${curr}${period}`;
  }
  return "—";
}

/* ------------------------------------------------------------------ */
/* Application Details Modal Component                                */
/* ------------------------------------------------------------------ */

function DetailsModal({
  app,
  onClose,
}: {
  app: Applications;
  onClose: () => void;
}) {
  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-[#161616] p-6 text-zinc-100 shadow-2xl transition-all"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/10 pb-4">
          <div>
            <h2 id="modal-title" className="text-lg font-semibold text-white">
              {app.companyName}
            </h2>
            <p className="text-sm text-zinc-400 mt-0.5">{app.position}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <Xmark className="h-4 w-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="mt-5 space-y-4 text-sm max-h-[70vh] overflow-y-auto pr-1">
          {/* Status & Applied Date */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-xs text-zinc-500 font-medium">Status</span>
              <div className="mt-1">
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${getStatusBadgeClass(
                    app.status,
                  )}`}
                >
                  {app.status}
                </span>
              </div>
            </div>

            <div>
              <span className="text-xs text-zinc-500 font-medium">
                Date Applied
              </span>
              <p className="mt-1 text-zinc-200">{formatDate(app.dateApplied)}</p>
            </div>
          </div>

          {/* Job Type, Nature & Location */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-xs text-zinc-500 font-medium">
                Type & Nature
              </span>
              <p className="mt-1 text-zinc-200 capitalize">
                {[app.jobType, app.jobNature].filter(Boolean).join(" • ") || "—"}
              </p>
            </div>

            <div>
              <span className="text-xs text-zinc-500 font-medium">Location</span>
              <p className="mt-1 text-zinc-200">{app.location || "—"}</p>
            </div>
          </div>

          {/* Salary */}
          <div>
            <span className="text-xs text-zinc-500 font-medium">Salary</span>
            <p className="mt-1 text-zinc-200">{formatSalary(app)}</p>
          </div>

          {/* Applied Via */}
          {app.engagementWay && (
            <div>
              <span className="text-xs text-zinc-500 font-medium">Applied Via</span>
              <p className="mt-1 text-zinc-200">{app.engagementWay}</p>
            </div>
          )}

          {/* Additional / Interview Date */}
          {app.additionalDate && (
            <div>
              <span className="text-xs text-zinc-500 font-medium">
                Interview / Follow-up Date
              </span>
              <p className="mt-1 text-zinc-200">{formatDate(app.additionalDate)}</p>
            </div>
          )}

          {/* Job URL Link */}
          {app.jobUrl && (
            <div>
              <span className="text-xs text-zinc-500 font-medium">Job Post URL</span>
              <div className="mt-1">
                <a
                  href={app.jobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 hover:underline break-all"
                >
                  <span>Open Job Posting</span>
                  <ArrowUpRightFromSquare className="h-3 w-3 shrink-0" />
                </a>
              </div>
            </div>
          )}

          {/* Additional Notes */}
          {app.additionalNote && (
            <div className="border-t border-white/5 pt-3">
              <span className="text-xs text-zinc-500 font-medium">
                Additional Notes
              </span>
              <p className="mt-1 whitespace-pre-wrap text-xs text-zinc-300 bg-white/[0.02] p-3 rounded-xl border border-white/5">
                {app.additionalNote}
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="mt-6 border-t border-white/10 pt-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10 hover:text-white transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------------------ */
/* Delete Confirmation Modal Component                                 */
/* ------------------------------------------------------------------ */

function DeleteConfirmModal({
  app,
  onConfirm,
  onCancel,
  isDeleting,
}: {
  app: Applications;
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting: boolean;
}) {
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onCancel}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-[#161616] p-6 text-zinc-100 shadow-2xl"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-500/10 text-rose-400 mb-4">
          <TrashBin className="h-5 w-5" />
        </div>

        <h3 id="delete-title" className="text-base font-semibold text-white">
          Delete Application
        </h3>
        <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
          Are you sure you want to delete the application for{" "}
          <span className="font-medium text-zinc-200">{app.companyName}</span> (
          {app.position})? This action cannot be undone.
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:bg-white/10 hover:text-white transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-rose-500 transition-colors disabled:opacity-50"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------------------ */
/* Main Applications View Component                                    */
/* ------------------------------------------------------------------ */

export function ApplicationsView({
  initialApplications,
}: {
  initialApplications: Applications[];
}) {
  const router = useRouter();

  // 1. Applications List State
  const [applications, setApplications] = useState<Applications[]>(
    initialApplications,
  );

  // 2. Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedJobType, setSelectedJobType] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  // 3. Sorting State: 'desc' (Newest first) or 'asc' (Oldest first)
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

  // 4. Pagination: initially show 15 applications
  const [visibleCount, setVisibleCount] = useState(15);

  // 5. Active Modals State
  const [selectedApp, setSelectedApp] = useState<Applications | null>(null);
  const [deletingApp, setDeletingApp] = useState<Applications | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Filter & Sort Logic
  const filteredAndSortedApplications = useMemo(() => {
    // A. Filter by search, job type, and status
    const result = applications.filter((app) => {
      // Search query matches company or position
      const matchesSearch =
        searchQuery.trim() === "" ||
        app.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.position.toLowerCase().includes(searchQuery.toLowerCase());

      // Job type filter
      const matchesJobType =
        selectedJobType === "all" ||
        app.jobType?.toLowerCase() === selectedJobType.toLowerCase();

      // Job status filter
      const matchesStatus =
        selectedStatus === "all" ||
        app.status?.toLowerCase() === selectedStatus.toLowerCase();

      return matchesSearch && matchesJobType && matchesStatus;
    });

    // B. Sort by applied date
    return result.sort((a, b) => {
      const timeA = new Date(a.dateApplied).getTime() || 0;
      const timeB = new Date(b.dateApplied).getTime() || 0;
      return sortOrder === "desc" ? timeB - timeA : timeA - timeB;
    });
  }, [applications, searchQuery, selectedJobType, selectedStatus, sortOrder]);

  // Sliced items for display (Pagination - 15 items initially)
  const displayedApplications = filteredAndSortedApplications.slice(
    0,
    visibleCount,
  );

  // Reset pagination when filter or sort changes
  useEffect(() => {
    setVisibleCount(15);
  }, [searchQuery, selectedJobType, selectedStatus, sortOrder]);

  // Handle Load More
  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 15);
  };

  // Handle Delete Application
  const handleDeleteConfirm = async () => {
    if (!deletingApp) return;
    setIsDeleting(true);

    try {
      const res = await deleteApplicationAction(deletingApp._id);
      if (res?.success) {
        successToast("Application deleted successfully");
        setApplications((prev) =>
          prev.filter((item) => item._id !== deletingApp._id),
        );
        setDeletingApp(null);
        router.refresh();
      } else {
        errorToast(res?.error || "Failed to delete application");
      }
    } catch (err) {
      console.error("Delete error:", err);
      errorToast("An unexpected error occurred");
    } finally {
      setIsDeleting(false);
    }
  };

  const isFiltered =
    searchQuery !== "" || selectedJobType !== "all" || selectedStatus !== "all";

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedJobType("all");
    setSelectedStatus("all");
  };

  return (
    <div className="space-y-6">
      {/* ------------------------------------------------------------------ */}
      {/* Filters & Sorting Bar                                              */}
      {/* ------------------------------------------------------------------ */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[220px]">
            <Magnifier className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search company or position..."
              className="w-full rounded-xl border border-white/10 bg-[#161616] pl-10 pr-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-white/30 focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500 hover:text-zinc-300"
              >
                ✕
              </button>
            )}
          </div>

          {/* Dropdown Filters & Sort Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Job Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#161616] px-3 py-2 text-xs font-medium text-zinc-200 capitalize focus:border-white/30 focus:outline-none transition-colors cursor-pointer"
            >
              <option value="all">All Statuses</option>
              {STATUS_OPTIONS.filter((s) => s !== "all").map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            {/* Job Type Filter */}
            <select
              value={selectedJobType}
              onChange={(e) => setSelectedJobType(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#161616] px-3 py-2 text-xs font-medium text-zinc-200 capitalize focus:border-white/30 focus:outline-none transition-colors cursor-pointer"
            >
              <option value="all">All Types</option>
              {JOB_TYPE_OPTIONS.filter((t) => t !== "all").map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>

            {/* Sort by Applied Date Toggle */}
            <button
              type="button"
              onClick={() =>
                setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"))
              }
              title={`Sort by Date (${sortOrder === "desc" ? "Newest" : "Oldest"})`}
              className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#161616] px-3 py-2 text-xs font-medium text-zinc-200 hover:border-white/20 hover:bg-white/5 transition-colors"
            >
              {sortOrder === "desc" ? (
                <>
                  <ArrowDown className="h-3.5 w-3.5 text-zinc-400" />
                  <span>Date: Newest</span>
                </>
              ) : (
                <>
                  <ArrowUp className="h-3.5 w-3.5 text-zinc-400" />
                  <span>Date: Oldest</span>
                </>
              )}
            </button>

            {/* Clear Filters Button */}
            {isFiltered && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Counter Info */}
        <div className="mt-3.5 flex items-center justify-between text-xs text-zinc-500 border-t border-white/5 pt-2.5">
          <span>
            Found{" "}
            <strong className="text-zinc-300 font-semibold">
              {filteredAndSortedApplications.length}
            </strong>{" "}
            application{filteredAndSortedApplications.length === 1 ? "" : "s"}
          </span>
          {visibleCount < filteredAndSortedApplications.length && (
            <span>
              Showing {displayedApplications.length} of{" "}
              {filteredAndSortedApplications.length}
            </span>
          )}
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Applications Table                                                 */}
      {/* ------------------------------------------------------------------ */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-zinc-300 border-collapse">
            {/* Table Header */}
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02] text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                <th scope="col" className="px-5 py-3.5">
                  Company & Role
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Status
                </th>
                <th scope="col" className="px-4 py-3.5 hidden sm:table-cell">
                  Type & Nature
                </th>
                <th scope="col" className="px-4 py-3.5 hidden md:table-cell">
                  Location
                </th>
                <th scope="col" className="px-4 py-3.5 hidden lg:table-cell">
                  Salary
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Date Applied
                </th>
                <th scope="col" className="px-5 py-3.5 text-right">
                  Actions
                </th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-white/5">
              {displayedApplications.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-zinc-500">
                    <p className="text-sm">No applications found.</p>
                    {isFiltered && (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="mt-2 text-xs text-blue-400 hover:underline"
                      >
                        Clear filters to see all applications
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                displayedApplications.map((app) => (
                  <tr
                    key={app._id}
                    className="hover:bg-white/[0.02] transition-colors group"
                  >
                    {/* Company & Role */}
                    <td className="px-5 py-3.5">
                      <div className="flex flex-col">
                        <span className="font-semibold text-white group-hover:text-blue-400 transition-colors">
                          {app.companyName}
                        </span>
                        <span className="text-xs text-zinc-400 mt-0.5">
                          {app.position}
                        </span>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${getStatusBadgeClass(
                          app.status,
                        )}`}
                      >
                        {app.status}
                      </span>
                    </td>

                    {/* Type & Nature */}
                    <td className="px-4 py-3.5 hidden sm:table-cell capitalize text-xs text-zinc-400">
                      {[app.jobType, app.jobNature].filter(Boolean).join(" • ") ||
                        "—"}
                    </td>

                    {/* Location */}
                    <td className="px-4 py-3.5 hidden md:table-cell text-xs text-zinc-400">
                      {app.location || "—"}
                    </td>

                    {/* Salary */}
                    <td className="px-4 py-3.5 hidden lg:table-cell text-xs text-zinc-400">
                      {formatSalary(app)}
                    </td>

                    {/* Date Applied */}
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs text-zinc-400">
                      {formatDate(app.dateApplied)}
                    </td>

                    {/* Actions: Details & Delete */}
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Details Icon Button */}
                        <button
                          type="button"
                          onClick={() => setSelectedApp(app)}
                          title="View Details"
                          aria-label={`View details for ${app.companyName}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
                        >
                          <Eye className="h-4 w-4" />
                        </button>

                        {/* Delete Icon Button */}
                        <button
                          type="button"
                          onClick={() => setDeletingApp(app)}
                          title="Delete Application"
                          aria-label={`Delete application for ${app.companyName}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-rose-500/10 hover:text-rose-400 transition-colors"
                        >
                          <TrashBin className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* Load More Button (Loads 15 more at the end of the table)           */}
        {/* ------------------------------------------------------------------ */}
        {visibleCount < filteredAndSortedApplications.length && (
          <div className="border-t border-white/5 p-4 text-center">
            <button
              type="button"
              onClick={handleLoadMore}
              className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-6 py-2.5 text-xs font-semibold text-zinc-200 hover:bg-white/10 hover:text-white transition-all active:scale-95"
            >
              Load More Applications (
              {filteredAndSortedApplications.length - visibleCount} remaining)
            </button>
          </div>
        )}

        {/* All Loaded Info */}
        {visibleCount >= filteredAndSortedApplications.length &&
          filteredAndSortedApplications.length > 15 && (
            <div className="border-t border-white/5 p-3 text-center text-xs text-zinc-500">
              All {filteredAndSortedApplications.length} applications loaded
            </div>
          )}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Details Modal                                                      */}
      {/* ------------------------------------------------------------------ */}
      {selectedApp && (
        <DetailsModal
          app={selectedApp}
          onClose={() => setSelectedApp(null)}
        />
      )}

      {/* ------------------------------------------------------------------ */}
      {/* Delete Confirmation Modal                                          */}
      {/* ------------------------------------------------------------------ */}
      {deletingApp && (
        <DeleteConfirmModal
          app={deletingApp}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeletingApp(null)}
          isDeleting={isDeleting}
        />
      )}
    </div>
  );
}
