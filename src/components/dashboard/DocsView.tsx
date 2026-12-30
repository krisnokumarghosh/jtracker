// File: src/components/dashboard/DocsView.tsx
"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  CloudArrowUpIn,
  FileArrowDown,
  FileText,
  Picture,
  FolderOpen,
  Magnifier,
  TrashBin,
  Xmark,
} from "@gravity-ui/icons";
import type {
  DocumentFilters,
  DocumentItem,
  DocumentPage,
  DocumentTypeFilter,
} from "@/lib/dataInterfase/document";
import {
  DOCUMENT_ACCEPT,
  MAX_DOCUMENT_SIZE,
  MAX_DOCUMENT_SIZE_LABEL,
} from "@/lib/constants/documents";
import {
  deleteDocumentAction,
  getDocumentsAction,
} from "@/lib/actions/documents";
import { errorToast, successToast } from "@/lib/toasts";
import { uploadWithProgress } from "@/lib/utils/uploadDocument";
import { formatDate } from "@/lib/utils/formatters";
import { ConfirmModal } from "./ConfirmModal";
import { PageHeader } from "./PageHeader";
import { Spinner } from "./Spinner";

/* ------------------------------------------------------------------ */
/* Styles                                                              */
/* ------------------------------------------------------------------ */

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40";

const primaryButton = `inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-[#141414] transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;

const searchClass =
  "h-11 w-full rounded-full border border-white/[0.08] bg-white/[0.04] py-0 pr-4 pl-10 text-base text-white @lg:text-sm outline-none transition-[border-color,background-color,box-shadow] duration-150 placeholder:text-zinc-600 hover:bg-white/[0.06] focus-visible:border-white/40 focus-visible:bg-white/[0.06] focus-visible:ring-4 focus-visible:ring-white/10";

// Choto jaygay card ta ek line-er row: bame icon, majhe nam, dane button.
// @lg theke boro card (upore preview, niche nam).
// content-visibility: screen-er bairer card browser paint kore na, tai scroll halka thake.
const cardClass =
  "grid grid-cols-[3.5rem_minmax(0,1fr)_auto] content-start items-center gap-x-3 overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.03] p-2 [contain-intrinsic-size:auto_4.625rem] [content-visibility:auto] hover:border-white/[0.13] hover:bg-white/[0.04] @lg:grid-cols-[minmax(0,1fr)_auto] @lg:gap-x-2 @lg:p-1.5 @lg:[contain-intrinsic-size:auto_12rem]";

const iconButton = `inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-white/10 hover:text-white @lg:size-9 ${focusRing}`;

// Card gulo ar upload row er grid. Container width dhore column: boro screen-e 4 ta.
const gridClass = "grid gap-3 @lg:grid-cols-2 @3xl:grid-cols-3 @5xl:grid-cols-4";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;

  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;

  return `${(kb / 1024).toFixed(1)} MB`;
}

function fileKind(contentType: string): "pdf" | "image" | "other" {
  if (contentType === "application/pdf") return "pdf";
  if (contentType.startsWith("image/")) return "image";
  return "other";
}

const KINDS = {
  pdf: { label: "PDF", icon: FileText, tone: "text-rose-300" },
  image: { label: "Image", icon: Picture, tone: "text-[#8EC5F7]" },
  other: { label: "File", icon: FileText, tone: "text-zinc-300" },
} as const;

type UploadTask = {
  key: string;
  name: string;
  size: number;
  progress: number;
  error?: string;
};

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

export function DocsView({ initialPage }: { initialPage: DocumentPage }) {
  // Database theke asha data: document list, mot shonkha, tab-er shonkha
  const [page, setPage] = useState(initialPage);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<DocumentTypeFilter>("all");
  const [isLoading, setIsLoading] = useState(false);

  const [tasks, setTasks] = useState<UploadTask[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<DocumentItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  // Ekhon ki search/filter cholche. Upload shesh hote deri holeo thik ta pawa jay.
  const filtersRef = useRef<DocumentFilters>({ search: "", type: "all" });
  const searchTimer = useRef<number | undefined>(undefined);
  const latestRequest = useRef(0);
  // Screen e ekhon je list ta ache seta kon search/filter er
  const shownFiltersRef = useRef<DocumentFilters>({ search: "", type: "all" });

  const { documents, total, counts } = page;
  const hasMore = documents.length < total;
  const isUploading = tasks.some((task) => !task.error);

  /* ------------------------- loading from DB ------------------------- */

  // skip = 0 hole notun list. skip > 0 hole ager list-er niche jog hoy (Load more).
  // keepLoaded: upload-er por. Notun file upore ashe, Load more diye anagulo-o thake.
  async function loadDocuments(skip = 0, keepLoaded = false) {
    window.clearTimeout(searchTimer.current);
    const requestNumber = ++latestRequest.current;
    setIsLoading(true);
    const filters = { ...filtersRef.current };

    try {
      const next = await getDocumentsAction(filters, skip);

      // Ei fakey notun request gele purono uttor ta fele dei
      if (requestNumber !== latestRequest.current) return;

      // Majhe search/filter bodlale purono card rakha jabe na
      const sameList =
        filters.search === shownFiltersRef.current.search &&
        filters.type === shownFiltersRef.current.type;
      shownFiltersRef.current = filters;

      setPage((previous) => {
        if (skip > 0) {
          return { ...next, documents: [...previous.documents, ...next.documents] };
        }
        if (!keepLoaded || !sameList) return next;

        // Prothom page notun kore, tar niche age load kora baki gulo
        const freshIds = new Set(next.documents.map((item) => item.id));
        const older = previous.documents.filter((item) => !freshIds.has(item.id));
        return { ...next, documents: [...next.documents, ...older] };
      });
    } catch {
      if (requestNumber === latestRequest.current) {
        errorToast("Could not load documents");
      }
    } finally {
      if (requestNumber === latestRequest.current) setIsLoading(false);
    }
  }

  // Protita okkhor-e database-e na giye, type kora thamle 300ms por khuji
  function handleSearch(value: string) {
    setSearch(value);
    filtersRef.current.search = value.trim();
    latestRequest.current += 1; // purono search-er uttor r lagbe na
    setIsLoading(true);

    window.clearTimeout(searchTimer.current);
    searchTimer.current = window.setTimeout(() => void loadDocuments(), 300);
  }

  function handleTypeFilter(type: DocumentTypeFilter) {
    setTypeFilter(type);
    filtersRef.current.type = type;
    void loadDocuments();
  }

  /* ---------------------------- uploading ---------------------------- */

  function updateTask(key: string, patch: Partial<UploadTask>) {
    setTasks((previous) =>
      previous.map((task) => (task.key === key ? { ...task, ...patch } : task)),
    );
  }

  async function handleFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    if (isUploading) {
      errorToast("Please wait for the current upload to finish");
      return;
    }

    for (const file of files) {
      if (file.size > MAX_DOCUMENT_SIZE) {
        errorToast(`${file.name} is larger than ${MAX_DOCUMENT_SIZE_LABEL}`);
        continue;
      }

      if (file.size === 0) {
        errorToast(`${file.name} is empty`);
        continue;
      }

      const key = crypto.randomUUID();
      setTasks((previous) => [
        ...previous,
        { key, name: file.name, size: file.size, progress: 0 },
      ]);

      try {
        const document = await uploadWithProgress(file, (percent) =>
          updateTask(key, { progress: percent }),
        );

        // Notun file ta list-e dekhate database theke abar ani
        await loadDocuments(0, true);
        setTasks((previous) => previous.filter((task) => task.key !== key));
        successToast(`${document.fileName} uploaded`);
      } catch (error) {
        updateTask(key, {
          error: error instanceof Error ? error.message : "Upload failed",
        });
      }
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    setIsDeleting(true);

    try {
      const result = await deleteDocumentAction(deleteTarget.id);

      // "not found" mane age-i delete hoye geche
      if (!result.success && result.error !== "Document not found") {
        throw new Error("Delete failed");
      }

      // Screen theke soriye shonkha gulo ek komai
      const kind = fileKind(deleteTarget.contentType);
      const remaining = documents.filter((item) => item.id !== deleteTarget.id);

      setPage((previous) => ({
        documents: previous.documents.filter((item) => item.id !== deleteTarget.id),
        total: previous.total - 1,
        counts: {
          ...previous.counts,
          all: previous.counts.all - 1,
          [kind]: previous.counts[kind] - 1,
        },
      }));

      // Screen khali kintu database-e aro ache, tahole abar ani
      if (remaining.length === 0 && total > 1) void loadDocuments();
      setDeleteTarget(null);
      successToast("Document deleted");
    } catch {
      errorToast("Could not delete the document");
    } finally {
      setIsDeleting(false);
    }
  }

  /* ------------------------------ render ------------------------------ */

  const filterTabs: { key: DocumentTypeFilter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "pdf", label: "PDFs" },
    { key: "image", label: "Images" },
    { key: "other", label: "Other" },
  ];

  return (
    <div
      className="relative flex min-h-0 flex-1 flex-col"
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(event) => {
        // Child element theke berole overlay off hoye jay, tai check kori
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
        setIsDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        void handleFiles(event.dataTransfer.files);
      }}
    >
      <PageHeader title="Docs">
        <div className="flex w-full items-center gap-2 @2xl:w-auto">
          <div className="relative min-w-0 flex-1 @2xl:w-60 @2xl:flex-none">
            <Magnifier className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
              placeholder="Search files"
              aria-label="Search documents"
              className={searchClass}
            />
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className={`${primaryButton} shrink-0`}
          >
            {isUploading ? (
              <Spinner />
            ) : (
              <CloudArrowUpIn className="h-4.5 w-4.5" />
            )}
            Upload
          </button>
        </div>
      </PageHeader>

      {/* Filter bar */}
      <div className="flex items-center justify-between gap-3 border-t border-white/6 px-4 py-3 sm:px-6">
        <div
          role="group"
          aria-label="Filter by file type"
          className="flex w-full gap-1 overflow-x-auto rounded-full border border-white/[0.08] bg-[#141414] p-1 [scrollbar-width:none] @lg:w-auto"
        >
          {filterTabs.map((tab) => {
            const active = typeFilter === tab.key;

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleTypeFilter(tab.key)}
                aria-pressed={active}
                className={`relative flex h-10 flex-1 cursor-pointer items-center justify-center rounded-full px-2 text-[13px] font-medium transition-colors @lg:h-9 @lg:flex-none @lg:px-4 ${focusRing} ${
                  active ? "text-[#141414]" : "text-zinc-400 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="docs-filter-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    className="absolute inset-0 rounded-full bg-white"
                  />
                )}
                <span className="relative flex items-center gap-1.5">
                  {tab.label}
                  <span
                    className={`text-[11px] tabular-nums ${active ? "text-black/45" : "text-zinc-600"}`}
                  >
                    {counts[tab.key]}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <span className="hidden shrink-0 text-[11px] text-zinc-600 @2xl:block">
          Max {MAX_DOCUMENT_SIZE_LABEL} per file
        </span>
      </div>

      {/* File list */}
      <div className="min-h-0 flex-1 bg-[#1C1C1C] px-4 pt-4 pb-6 sm:px-6 md:[@media(min-height:40rem)]:overflow-y-auto [scrollbar-color:rgb(255_255_255/0.15)_transparent] [scrollbar-width:thin]">
        {tasks.length > 0 && (
          <ul className="mb-4 flex flex-col gap-2" aria-label="Uploads in progress">
            {tasks.map((task) => (
              <li
                key={task.key}
                className="flex items-center gap-3.5 rounded-2xl border border-white/8 bg-white/3 p-3 pr-4"
              >
                <span
                  className={`grid size-11 shrink-0 place-items-center rounded-xl bg-white/6 ${task.error ? "text-rose-300" : "text-white"}`}
                >
                  <CloudArrowUpIn className="h-5 w-5" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="truncate text-[13px] font-medium text-white">
                      {task.name}
                    </span>
                    {!task.error && (
                      <span className="text-[13px] font-semibold tabular-nums text-white">
                        {task.progress}%
                      </span>
                    )}
                  </div>

                  {task.error ? (
                    <p className="mt-1 text-xs text-rose-300">{task.error}</p>
                  ) : (
                    <>
                      <div
                        role="progressbar"
                        aria-label={`Uploading ${task.name}`}
                        aria-valuenow={task.progress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="mt-2 h-2 overflow-hidden rounded-full bg-white/8"
                      >
                        <div
                          className="relative h-full overflow-hidden rounded-full bg-linear-to-r from-white/45 to-white transition-[width] duration-300 ease-out"
                          style={{ width: `${task.progress}%` }}
                        >
                          <motion.span
                            aria-hidden="true"
                            className="absolute inset-y-0 w-16 bg-linear-to-r from-transparent via-white to-transparent"
                            initial={{ left: "-4rem" }}
                            animate={{ left: "100%" }}
                            transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
                          />
                        </div>
                      </div>
                      <p className="mt-1.5 text-[11px] tabular-nums text-zinc-500">
                        {task.progress < 100
                          ? `${formatSize((task.size * task.progress) / 100)} of ${formatSize(task.size)}`
                          : "Saving…"}
                      </p>
                    </>
                  )}
                </div>

                {task.error && (
                  <button
                    type="button"
                    onClick={() =>
                      setTasks((previous) =>
                        previous.filter((item) => item.key !== task.key),
                      )
                    }
                    aria-label={`Dismiss ${task.name}`}
                    className={iconButton}
                  >
                    <Xmark className="h-4 w-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}

        {documents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-white/6 text-zinc-500">
              <FolderOpen className="h-7 w-7" />
            </span>
            <p className="mt-4 text-sm font-medium text-white">
              {isLoading
                ? "Loading…"
                : counts.all === 0
                  ? "No documents yet"
                  : "No documents match your search"}
            </p>
            <p className="mt-1 max-w-sm text-sm text-pretty text-zinc-500">
              {counts.all === 0
                ? `Upload your important files here. Only you can open them. Files up to ${MAX_DOCUMENT_SIZE_LABEL}.`
                : "Try a different name or filter."}
            </p>
            {counts.all === 0 && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className={`${primaryButton} mt-5`}
              >
                <CloudArrowUpIn className="h-4.5 w-4.5" />
                Upload your first document
              </button>
            )}
          </div>
        ) : (
          <>
          <ul
            aria-busy={isLoading}
            className={`${gridClass} transition-opacity ${isLoading ? "opacity-60" : ""}`}
          >
            {documents.map((document) => {
              const kind = KINDS[fileKind(document.contentType)];
              const Icon = kind.icon;

              return (
                <li key={document.id} className={cardClass}>
                  {/* Preview area: puro ta click korle file khule */}
                  <a
                    href={`/api/docs/${document.id}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${document.fileName}`}
                    className={`relative row-span-2 flex size-14 items-center justify-center overflow-hidden rounded-[18px] bg-[#141414] @lg:col-span-2 @lg:row-span-1 @lg:h-28 @lg:w-auto @lg:items-end ${focusRing}`}
                  >
                    <Icon className={`h-5 w-5 @lg:hidden ${kind.tone}`} />
                    {/* Kagojer pata, niche theke uki dey */}
                    <span className="hidden h-[88px] w-[72px] translate-y-2 flex-col gap-1.5 rounded-t-xl border border-b-0 border-white/10 bg-[#232323] p-2.5 @lg:flex">
                      <Icon className={`h-5 w-5 ${kind.tone}`} />
                      <span className="mt-1 h-1 w-full rounded-full bg-white/10" />
                      <span className="h-1 w-4/5 rounded-full bg-white/10" />
                      <span className="h-1 w-3/5 rounded-full bg-white/10" />
                    </span>
                    <span
                      className={`absolute top-2.5 left-2.5 hidden rounded-full bg-white/6 px-2 py-0.5 text-[10px] font-semibold @lg:block ${kind.tone}`}
                    >
                      {kind.label}
                    </span>
                  </a>

                  <a
                    href={`/api/docs/${document.id}`}
                    target="_blank"
                    rel="noreferrer"
                    title={document.fileName}
                    className={`line-clamp-2 min-w-0 self-end wrap-anywhere text-sm font-medium text-white @lg:line-clamp-1 @lg:col-span-2 @lg:mt-3 @lg:px-2.5 ${focusRing}`}
                  >
                    {document.fileName}
                  </a>

                  <p className="min-w-0 self-start truncate text-xs text-zinc-500 @lg:self-center @lg:pl-2.5">
                    {formatSize(document.size)} · {formatDate(document.uploadedAt)}
                  </p>

                  <div className="col-start-3 row-span-2 row-start-1 flex @lg:col-start-2 @lg:row-span-1 @lg:row-start-3">
                    <a
                      href={`/api/docs/${document.id}?download=1`}
                      aria-label={`Download ${document.fileName}`}
                      title="Download"
                      className={iconButton}
                    >
                      <FileArrowDown className="h-4 w-4" />
                    </a>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(document)}
                      aria-label={`Delete ${document.fileName}`}
                      title="Delete"
                      className={`${iconButton} hover:bg-rose-400/15 hover:text-rose-300`}
                    >
                      <TrashBin className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* 16 tar beshi document thakle Load more dekhay */}
          {hasMore && (
            <div className="mt-5 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => void loadDocuments(documents.length)}
                disabled={isLoading}
                className={`inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-6 @lg:h-10 @lg:w-auto text-[13px] font-semibold text-[#141414] transition-colors hover:bg-zinc-200 disabled:cursor-wait disabled:opacity-60 ${focusRing}`}
              >
                {isLoading && <Spinner />}
                Load more
              </button>
              <p className="text-[11px] tabular-nums text-zinc-600">
                Showing {documents.length} of {total}
              </p>
            </div>
          )}
          </>
        )}
      </div>

      {/* Drag & drop overlay */}
      {isDragging && (
        <div className="pointer-events-none absolute inset-2 z-30 flex items-center justify-center rounded-[22px] border-2 border-dashed border-white/25 bg-[#141414]/85 backdrop-blur-sm">
          <div className="text-center">
            <CloudArrowUpIn className="mx-auto h-8 w-8 text-white" />
            <p className="mt-2 text-sm font-medium text-white">
              Drop to upload
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Max {MAX_DOCUMENT_SIZE_LABEL} per file
            </p>
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={DOCUMENT_ACCEPT}
        className="sr-only"
        onChange={(event) => {
          const files = event.currentTarget.files;
          if (files) void handleFiles(files);
          event.currentTarget.value = "";
        }}
      />

      <ConfirmModal
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        isPending={isDeleting}
        danger
        title="Delete document?"
        description={
          deleteTarget
            ? `"${deleteTarget.fileName}" will be permanently deleted. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
      />
    </div>
  );
}
