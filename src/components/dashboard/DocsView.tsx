// File: src/components/dashboard/DocsView.tsx
"use client";

import { useMemo, useRef, useState } from "react";
import {
  CloudArrowUpIn,
  Eye,
  FileArrowDown,
  FileText,
  FolderOpen,
  Magnifier,
  TrashBin,
  Xmark,
} from "@gravity-ui/icons";
import type {
  DocumentItem,
  UploadDocumentResponse,
} from "@/lib/dataInterfase/document";
import {
  DOCUMENT_ACCEPT,
  MAX_DOCUMENT_SIZE,
  MAX_DOCUMENT_SIZE_LABEL,
} from "@/lib/constants/documents";
import { errorToast, successToast } from "@/lib/toasts";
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
  "h-11 w-full rounded-full border border-white/[0.08] bg-white/[0.04] py-0 pr-4 pl-10 text-sm text-white outline-none transition-[border-color,background-color,box-shadow] duration-150 placeholder:text-zinc-600 hover:bg-white/[0.06] focus-visible:border-white/40 focus-visible:bg-white/[0.06] focus-visible:ring-4 focus-visible:ring-white/10";

const cardClass =
  "flex flex-col rounded-3xl border border-white/[0.08] bg-white/[0.03] p-4 transition-colors hover:border-white/15 hover:bg-white/[0.05]";

const iconButton = `inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/6 text-zinc-300 transition-colors hover:bg-white/12 hover:text-white ${focusRing}`;

const openButton = `inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-white/8 px-3 text-[13px] font-medium text-white transition-colors hover:bg-white/14 ${focusRing}`;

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

const KIND_BADGE = {
  pdf: {
    label: "PDF",
    className: "border-rose-400/25 bg-rose-400/10 text-rose-300",
  },
  image: {
    label: "IMG",
    className: "border-[#8EC5F7]/25 bg-[#8EC5F7]/10 text-[#8EC5F7]",
  },
  other: {
    label: "FILE",
    className: "border-white/15 bg-white/8 text-zinc-300",
  },
} as const;

// XMLHttpRequest use kori, karon fetch diye upload progress (koto % holo) paoa jay na.
function uploadWithProgress(
  file: File,
  onProgress: (percent: number) => void,
): Promise<DocumentItem> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/docs");

    xhr.upload.addEventListener("progress", (event) => {
      if (!event.lengthComputable) return;
      onProgress(Math.round((event.loaded / event.total) * 100));
    });

    xhr.addEventListener("load", () => {
      let data: UploadDocumentResponse | null = null;
      try {
        data = JSON.parse(xhr.responseText) as UploadDocumentResponse;
      } catch {
        // API 500 hole JSON na-o thakte pare
      }

      if (xhr.status >= 200 && xhr.status < 300 && data?.document) {
        resolve(data.document);
        return;
      }

      if (xhr.status === 401) {
        reject(new Error("Session expired. Please log in again."));
        return;
      }

      reject(new Error(data?.error ?? "Upload failed"));
    });

    xhr.addEventListener("error", () =>
      reject(new Error("Network error. Please try again.")),
    );
    xhr.addEventListener("abort", () => reject(new Error("Upload cancelled")));

    const form = new FormData();
    form.append("file", file);
    xhr.send(form);
  });
}

type UploadTask = {
  key: string;
  name: string;
  progress: number;
  error?: string;
};

type TypeFilter = "all" | "pdf" | "image" | "other";

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

export function DocsView({
  initialDocuments,
}: {
  initialDocuments: DocumentItem[];
}) {
  const [documents, setDocuments] = useState(initialDocuments);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");

  const [tasks, setTasks] = useState<UploadTask[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<DocumentItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const isUploading = tasks.some((task) => !task.error);

  /* ---------------------------- filtering ---------------------------- */

  const filteredDocuments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return documents.filter((document) => {
      const matchesQuery =
        !query || document.fileName.toLowerCase().includes(query);
      const matchesType =
        typeFilter === "all" || fileKind(document.contentType) === typeFilter;

      return matchesQuery && matchesType;
    });
  }, [documents, search, typeFilter]);

  const counts = useMemo(() => {
    const base = { all: documents.length, pdf: 0, image: 0, other: 0 };

    for (const document of documents) {
      base[fileKind(document.contentType)] += 1;
    }

    return base;
  }, [documents]);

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

      const key = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      setTasks((previous) => [
        ...previous,
        { key, name: file.name, progress: 0 },
      ]);

      try {
        const document = await uploadWithProgress(file, (percent) =>
          updateTask(key, { progress: percent }),
        );

        setDocuments((previous) => [document, ...previous]);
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
      const response = await fetch(`/api/docs/${deleteTarget.id}`, {
        method: "DELETE",
      });

      if (!response.ok && response.status !== 404) {
        throw new Error("Delete failed");
      }

      setDocuments((previous) =>
        previous.filter((document) => document.id !== deleteTarget.id),
      );
      setDeleteTarget(null);
      successToast("Document deleted");
    } catch {
      errorToast("Could not delete the document");
    } finally {
      setIsDeleting(false);
    }
  }

  /* ------------------------------ render ------------------------------ */

  const filterTabs: { key: TypeFilter; label: string }[] = [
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
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search documents"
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
      <div className="flex flex-wrap items-center gap-1.5 border-t border-white/6 px-4 py-3 sm:px-6">
        {filterTabs.map((tab) => {
          const active = typeFilter === tab.key;

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setTypeFilter(tab.key)}
              aria-pressed={active}
              className={`h-8 cursor-pointer rounded-full px-3 text-xs font-medium transition-colors ${focusRing} ${
                active
                  ? "bg-white/12 text-white"
                  : "text-zinc-500 hover:bg-white/6 hover:text-zinc-200"
              }`}
            >
              {tab.label}
              <span className="ml-1.5 text-[11px] text-zinc-500">
                {counts[tab.key]}
              </span>
            </button>
          );
        })}

        <span className="ml-auto hidden text-[11px] text-zinc-600 sm:block">
          Max {MAX_DOCUMENT_SIZE_LABEL} per file
        </span>
      </div>

      {/* File list */}
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-6 sm:px-6 [scrollbar-color:rgb(255_255_255/0.15)_transparent] [scrollbar-width:thin]">
        {tasks.length > 0 && (
          <ul className="mb-4 flex flex-col gap-2" aria-label="Uploads in progress">
            {tasks.map((task) => (
              <li
                key={task.key}
                className="rounded-2xl border border-white/8 bg-white/3 px-3.5 py-2.5"
              >
                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 shrink-0 text-zinc-500" />
                  <span className="min-w-0 flex-1 truncate text-xs text-zinc-300">
                    {task.name}
                  </span>

                  {task.error ? (
                    <button
                      type="button"
                      onClick={() =>
                        setTasks((previous) =>
                          previous.filter((item) => item.key !== task.key),
                        )
                      }
                      aria-label={`Dismiss ${task.name}`}
                      className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-zinc-500 hover:bg-white/10 hover:text-white"
                    >
                      <Xmark className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <span className="text-[11px] tabular-nums text-zinc-500">
                      {task.progress}%
                    </span>
                  )}
                </div>

                {task.error ? (
                  <p className="mt-1 pl-7 text-[11px] text-rose-300">{task.error}</p>
                ) : (
                  <div className="mt-2 ml-7 h-1 overflow-hidden rounded-full bg-white/8">
                    <div
                      className="h-full rounded-full bg-white transition-[width] duration-200"
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}

        {filteredDocuments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-white/6 text-zinc-500">
              <FolderOpen className="h-7 w-7" />
            </span>
            <p className="mt-4 text-sm font-medium text-white">
              {documents.length === 0
                ? "No documents yet"
                : "No documents match your search"}
            </p>
            <p className="mt-1 max-w-sm text-sm text-pretty text-zinc-500">
              {documents.length === 0
                ? `Upload your important files here. Only you can open them. Files up to ${MAX_DOCUMENT_SIZE_LABEL}.`
                : "Try a different name or filter."}
            </p>
            {documents.length === 0 && (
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
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filteredDocuments.map((document) => {
              const kind = fileKind(document.contentType);
              const badge = KIND_BADGE[kind];

              return (
                <li key={document.id} className={cardClass}>
                  <div className="flex items-start gap-3">
                    <span
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-[10px] font-semibold tracking-wide ${badge.className}`}
                    >
                      {badge.label}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p
                        title={document.fileName}
                        className="truncate text-sm font-medium text-white"
                      >
                        {document.fileName}
                      </p>
                      <p className="mt-1 truncate text-xs text-zinc-500">
                        {formatSize(document.size)} ·{" "}
                        {formatDate(document.uploadedAt)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <a
                      href={`/api/docs/${document.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className={openButton}
                    >
                      <Eye className="h-4 w-4" />
                      Open
                    </a>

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
