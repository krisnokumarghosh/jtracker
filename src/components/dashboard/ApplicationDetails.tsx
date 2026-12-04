"use client";

import { useId, useState } from "react";
import type React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Button,
  I18nProvider,
} from "@heroui/react";
import { ArrowLeft, ArrowUpRightFromSquare } from "@gravity-ui/icons";
import {
  getLocalTimeZone,
  parseDate,
  parseTime,
  today,
  type DateValue,
  type Time,
} from "@internationalized/date";
import { Applications } from "@/lib/dataInterfase/application";
import { updateApplicationAction } from "@/lib/actions/applications";
import DeleteAlert from "@/lib/utils/DeleteAlert";
import { Spinner } from "./Spinner";
import { StatusBadge } from "./StatusBadge";
import { pageTitleClass } from "./PageHeader";
import {
  CURRENCY_OPTIONS,
  JOB_NATURE_OPTIONS,
  JOB_TYPE_OPTIONS,
  SALLARY_TYPE_OPTIONS,
  STATUS_OPTIONS,
  isUnpaid,
} from "@/lib/constants/applicationOptions";
import { errorToast, successToast } from "@/lib/toasts";
import {
  TextInput,
  DropdownField,
  DateInput,
  TimeInput,
  TextAreaInput,
} from "@/lib/utils/ApplicationInputs";

/* ---------------- Styles ---------------- */

// NewApplicationModal-er moto same surface: ekta flat panel, ekta hairline border
const panelClass = "rounded-[28px] border border-white/10 bg-[#1C1C1C]";

// Header-er gol button (modal-er close button-er moto)
const roundButtonClass =
  "flex h-10 w-10 min-w-0 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/6 p-0 text-zinc-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40";

/* ---------------- Status timeline ---------------- */

const TIMELINE_STEPS = [
  "applied",
  "second-phase",
  "third-phase",
  "interview",
  "interview completed",
  "offered",
  "working",
];

/* ---------------- Helpers ---------------- */

function safeParseDate(value?: string | null): DateValue | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  try {
    return parseDate(value);
  } catch {
    return null;
  }
}

function safeParseTime(value?: string | null): Time | null {
  if (!value) return null;
  try {
    return parseTime(value);
  } catch {
    return null;
  }
}

function formatDate(date?: string | null) {
  if (!date) return "—";
  const m = date.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return "—";
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[+m[2] - 1]} ${+m[3]}, ${m[1]}`;
}

function formatSalary(min: string, max: string, currency: string | null, type: string | null) {
  if (!min && !max) return null;
  const cur = currency ? ` ${currency}` : "";
  const typ = type ? ` / ${type}` : "";
  if (min && max) return `${min} – ${max}${cur}${typ}`;
  if (min) return `From ${min}${cur}${typ}`;
  return `Up to ${max}${cur}${typ}`;
}

function toNumberOrNull(v: string) {
  if (v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/* ---------------- Values (change check-er jonno) ---------------- */

// Form-er shob field-er "clean" value. Duita jinish tulona kora hobe:
//   1) server-e ja save ache (serverValues)
//   2) ekhon form-e ja ache (getValues, component-er vitore)
// Duitar shape ekdom same, tai key dhore tulona kora jay.
type Values = Record<string, string | number | null>;

function getInitialDate(app: Applications): DateValue {
  return safeParseDate(app.dateApplied) ?? today(getLocalTimeZone());
}

function serverValues(app: Applications): Values {
  return {
    companyName: (app.companyName ?? "").trim(),
    position: (app.position ?? "").trim(),
    jobUrl: (app.jobUrl ?? "").trim(),
    engagementWay: (app.engagementWay ?? "").trim(),
    location: (app.location ?? "").trim(),
    additionalNote: (app.additionalNote ?? "").trim(),
    status: app.status || "applied",
    jobType: app.jobType ?? "",
    jobNature: app.jobNature ?? "",
    currency: app.currency ?? "",
    sallaryType: app.sallaryType ?? "",
    minSalary: app.minSalary ?? null,
    maxSalary: app.maxSalary ?? null,
    dateApplied: getInitialDate(app).toString(),
    additionalDate: safeParseDate(app.additionalDate)?.toString() ?? null,
    additionalTime: safeParseTime(app.additionalTime)?.toString() ?? null,
  };
}

/* ---------------- Layout & Icon Helpers ---------------- */

function SummaryRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 text-[13px] last:pb-0">
      <dt className="shrink-0 text-zinc-500">{label}</dt>
      <dd className="min-w-0 text-right font-medium wrap-break-word text-zinc-200">{children}</dd>
    </div>
  );
}

// Protita tab-er heading, ek line hint, tarpor field (modal-er Block-er moto)
function Block({
  title,
  hint,
  aside,
  children,
}: {
  title: string;
  hint: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight text-white">{title}</h2>
          <p className="mt-0.5 text-[13px] text-zinc-500">{hint}</p>
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

// Application koto dur egoise. Rejected/ghosted timeline-e nei, tai tokhon
// shob bar dim thake ar step-er bodole status-er nam dekhay.
function StatusProgress({ status }: { status: string }) {
  const current = TIMELINE_STEPS.indexOf(status === "re-applied" ? "applied" : status);

  return (
    <div className="@container mt-7 border-t border-white/6 pt-6">
      <div className="mb-3 flex items-center justify-between gap-3 text-[13px]">
        <span className="font-medium text-zinc-400">Progress</span>
        <span className={`text-zinc-500 ${current >= 0 ? "" : "capitalize"}`}>
          {current >= 0 ? `Step ${current + 1} of ${TIMELINE_STEPS.length}` : status}
        </span>
      </div>
      {/* Step-er nam shudhu tokhon dekhai jokhon panel-e jayga ache (512px+) */}
      <ol className="grid grid-cols-7 gap-1.5 @lg:gap-2">
        {TIMELINE_STEPS.map((step, i) => (
          <li key={step} aria-current={i === current ? "step" : undefined}>
            <span
              aria-hidden="true"
              className={`block h-1.5 rounded-full transition-colors duration-300 ${
                i <= current ? "bg-white" : "bg-white/15"
              }`}
            />
            <span
              className={`sr-only text-xs leading-tight capitalize @lg:not-sr-only @lg:mt-2 @lg:block ${
                i === current ? "font-medium text-white" : "text-zinc-500"
              }`}
            >
              {step.replace(/-/g, " ")}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function AlertIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      className="mt-0.5 h-4 w-4 shrink-0"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v4.5M12 16h.01" />
    </svg>
  );
}

/* ---------------- Tabs ---------------- */

type Tab = "details" | "status" | "salary" | "schedule" | "notes";

const TABS: { id: Tab; label: string }[] = [
  { id: "details", label: "Details" },
  { id: "status", label: "Status" },
  { id: "salary", label: "Pay" },
  { id: "schedule", label: "Schedule" },
  { id: "notes", label: "Notes" },
];

/* ---------------- Main component ---------------- */

export function ApplicationDetails({ app }: { app: Applications }) {
  const router = useRouter();
  const formId = useId();
  const [activeTab, setActiveTab] = useState<Tab>("details");

  /* ---- Form state (ager moto alada alada) ---- */
  const [companyName, setCompanyName] = useState(app.companyName ?? "");
  const [position, setPosition] = useState(app.position ?? "");
  const [jobUrl, setJobUrl] = useState(app.jobUrl ?? "");
  const [engagementWay, setEngagementWay] = useState(app.engagementWay ?? "");
  const [location, setLocation] = useState(app.location ?? "");
  const [minSalary, setMinSalary] = useState(app.minSalary?.toString() ?? "");
  const [maxSalary, setMaxSalary] = useState(app.maxSalary?.toString() ?? "");
  const [additionalNote, setAdditionalNote] = useState(app.additionalNote ?? "");
  const [status, setStatus] = useState<string | null>(app.status || "applied");
  const [jobNature, setJobNature] = useState<string | null>(app.jobNature || null);
  const [jobType, setJobType] = useState<string | null>(app.jobType || null);
  const [currency, setCurrency] = useState<string | null>(app.currency || null);
  const [sallaryType, setSallaryType] = useState<string | null>(app.sallaryType || null);
  const [dateApplied, setDateApplied] = useState<DateValue | null>(getInitialDate(app));
  const [additionalDate, setAdditionalDate] = useState<DateValue | null>(safeParseDate(app.additionalDate));
  const [additionalTime, setAdditionalTime] = useState<Time | null>(safeParseTime(app.additionalTime));

  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Server-e ekhon ja save ache. Save hole eta update kori.
  const [saved, setSaved] = useState<Values>(() => serverValues(app));

  // Ekhon form-e ja ache (shape ta serverValues er moto)
  function getValues(): Values {
    return {
      companyName: companyName.trim(),
      position: position.trim(),
      jobUrl: jobUrl.trim(),
      engagementWay: engagementWay.trim(),
      location: location.trim(),
      additionalNote: additionalNote.trim(),
      status: status ?? "",
      jobType: jobType ?? "",
      jobNature: jobNature ?? "",
      currency: currency ?? "",
      sallaryType: sallaryType ?? "",
      minSalary: toNumberOrNull(minSalary),
      maxSalary: toNumberOrNull(maxSalary),
      dateApplied: dateApplied ? dateApplied.toString() : "",
      additionalDate: additionalDate ? additionalDate.toString() : null,
      additionalTime: additionalTime ? additionalTime.toString() : null,
    };
  }

  // Kichu bodlale true — shudhu "Unsaved changes" lekha ar Discard-er jonno
  const dirty = JSON.stringify(getValues()) !== JSON.stringify(saved);

  async function handleSave(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving) return;

    if (!companyName.trim() || !jobUrl.trim() || !dateApplied) {
      setErrorMessage("Company, job URL and date applied are required.");
      return;
    }
    setErrorMessage("");

    // Ekhon-er value ar save-kora value tulona kore shudhu je gulo bodlece segulo nei
    const current = getValues();
    const changes: Values = {};
    for (const key of Object.keys(current)) {
      if (current[key] !== saved[key]) {
        changes[key] = current[key];
      }
    }

    // Kichui bodlay ni
    if (Object.keys(changes).length === 0) {
      errorToast("Nothing to change");
      return;
    }

    setSaving(true);
    try {
      // Shudhu bodlano field gulo pathai
      const result = await updateApplicationAction(app._id, changes);
      if (!result?.success) {
        errorToast(result?.error || "Failed to update application");
        return;
      }

      setSaved(current); // ekhon theke eta-i "save kora" value
      successToast("Application updated");
      router.refresh();
    } catch (err) {
      console.error("updateApplication error:", err);
      errorToast("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function handleDiscard() {
    if (saving || !dirty) return;
    setCompanyName(app.companyName ?? "");
    setPosition(app.position ?? "");
    setJobUrl(app.jobUrl ?? "");
    setEngagementWay(app.engagementWay ?? "");
    setLocation(app.location ?? "");
    setMinSalary(app.minSalary?.toString() ?? "");
    setMaxSalary(app.maxSalary?.toString() ?? "");
    setAdditionalNote(app.additionalNote ?? "");
    setStatus(app.status || "applied");
    setJobNature(app.jobNature || null);
    setJobType(app.jobType || null);
    setCurrency(app.currency || null);
    setSallaryType(app.sallaryType || null);
    setDateApplied(getInitialDate(app));
    setAdditionalDate(safeParseDate(app.additionalDate));
    setAdditionalTime(safeParseTime(app.additionalTime));
    setErrorMessage("");
  }

  /* ---- Screen-e dekhanor hishab ---- */
  const unpaid = isUnpaid(jobNature);
  const salaryDisplay = formatSalary(minSalary, maxSalary, currency, sallaryType);
  const activeIndex = TABS.findIndex((tab) => tab.id === activeTab);
  const followUp = additionalDate
    ? `${formatDate(additionalDate.toString())}${additionalTime ? ` at ${additionalTime.toString().slice(0, 5)}` : ""}`
    : null;

  return (
    <I18nProvider locale="en-US">
      <div className="space-y-5">
        <Link
          href="/dashboard/applications"
          className="group inline-flex items-center gap-1.5 rounded-full text-[13px] font-medium text-zinc-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
          Back to applications
        </Link>

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
          {/* ---------- Main panel: header, tabs, form, footer ---------- */}
          <div className={`min-w-0 text-white lg:col-span-2 ${panelClass}`}>
            {/* Header */}
            <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-5 sm:px-8 sm:pt-8">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <h1 className={`min-w-0 wrap-break-word ${pageTitleClass}`}>
                    {companyName.trim() || "Untitled company"}
                  </h1>
                  <StatusBadge status={status} withDot />
                </div>
                <p className={`mt-1 text-sm ${position.trim() ? "text-zinc-400" : "text-zinc-500"}`}>
                  {position.trim() || "No position added"}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {jobUrl.trim() && (
                  <a
                    href={jobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open job post"
                    title="Open job post"
                    className={`${roundButtonClass} hover:bg-white/10 hover:text-white`}
                  >
                    <ArrowUpRightFromSquare className="h-4 w-4" />
                  </a>
                )}
                <DeleteAlert
                  app={app}
                  className={`${roundButtonClass} hover:bg-rose-500/10 hover:text-rose-400`}
                  onSuccess={() => {
                    router.push("/dashboard/applications");
                    router.refresh();
                  }}
                />
              </div>
            </div>

            {/* Tabs: shob column soman, tai thumb shudhu translate korlei hoy */}
            <div className="px-5 sm:px-8">
              <div
                role="tablist"
                aria-label="Application sections"
                className="relative grid grid-cols-5 rounded-full bg-white/6 p-1"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-1 bottom-1 left-1 w-[calc(20%-0.1rem)] rounded-full bg-white shadow-sm transition-transform duration-300 ease-out-fluid"
                  style={{ transform: `translateX(${activeIndex * 100}%)` }}
                />
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative z-10 rounded-full py-1.5 text-[11px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 min-[400px]:text-xs sm:text-[13px] ${
                      activeTab === tab.id ? "text-[#141414]" : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {errorMessage && (
                <p
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                >
                  <AlertIcon />
                  <span>{errorMessage}</span>
                </p>
              )}
            </div>

            <form id={formId} onSubmit={handleSave}>
              {/* min-h: tab bodlale footer jate upor-niche na lafay */}
              <div key={activeTab} className="tab-panel-in px-5 py-7 sm:min-h-118 sm:px-8">
                {activeTab === "details" && (
                  <Block title="Job details" hint="The company, the role and where you found it.">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <TextInput label="Company" isRequired value={companyName} onChange={setCompanyName} placeholder="Google" />
                      <TextInput label="Position" value={position} onChange={setPosition} placeholder="Frontend Developer" />
                      <div className="sm:col-span-2">
                        <TextInput label="Job URL" isRequired type="url" value={jobUrl} onChange={setJobUrl} placeholder="https://company.com/careers/123" />
                      </div>
                      <TextInput label="Applied via" value={engagementWay} onChange={setEngagementWay} placeholder="LinkedIn, Wellfound, referral..." />
                      <TextInput label="Location" value={location} onChange={setLocation} placeholder="Dhaka, Bangladesh" />
                      <DropdownField label="Job nature" placeholder="Select nature" options={JOB_NATURE_OPTIONS} value={jobNature} onChange={setJobNature} />
                      <DropdownField label="Job type" placeholder="Select type" options={JOB_TYPE_OPTIONS} value={jobType} onChange={setJobType} />
                    </div>
                  </Block>
                )}

                {activeTab === "status" && (
                  <Block title="Status & progress" hint="Where this application stands right now.">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <DropdownField label="Status" placeholder="Select status" options={STATUS_OPTIONS} value={status} onChange={setStatus} />
                      <DateInput label="Date applied" isRequired value={dateApplied} onChange={setDateApplied} />
                    </div>
                    <StatusProgress status={(status ?? "").toLowerCase()} />
                  </Block>
                )}

                {activeTab === "salary" && (
                  <Block
                    title="Compensation"
                    hint={unpaid ? "Pay fields are off for unpaid roles." : "Leave blank if the posting doesn't say."}
                    aside={
                      unpaid ? (
                        <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-zinc-200">
                          Unpaid role
                        </span>
                      ) : null
                    }
                  >
                    <div
                      className={`grid grid-cols-2 gap-3 transition-opacity duration-200 sm:gap-4 ${
                        unpaid ? "opacity-50" : "opacity-100"
                      }`}
                    >
                      <TextInput label="Min salary" type="number" value={minSalary} isDisabled={unpaid} onChange={setMinSalary} placeholder="40000" />
                      <TextInput label="Max salary" type="number" value={maxSalary} isDisabled={unpaid} onChange={setMaxSalary} placeholder="60000" />
                      <DropdownField label="Currency" placeholder="Currency" isDisabled={unpaid} options={CURRENCY_OPTIONS} value={currency} onChange={setCurrency} />
                      <DropdownField label="Salary type" placeholder="Type" isDisabled={unpaid} options={SALLARY_TYPE_OPTIONS} value={sallaryType} onChange={setSallaryType} />
                    </div>
                  </Block>
                )}

                {activeTab === "schedule" && (
                  <Block
                    title="Schedule"
                    hint={followUp ? `Scheduled for ${followUp}.` : "Add a follow-up or interview date when you have one."}
                  >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <DateInput
                        label="Follow-up/Interview date"
                        value={additionalDate}
                        onChange={setAdditionalDate}
                        minValue={dateApplied ?? undefined}
                      />
                      <TimeInput label="Follow-up/Interview time" value={additionalTime} onChange={setAdditionalTime} />
                    </div>
                  </Block>
                )}

                {activeTab === "notes" && (
                  <Block title="Notes" hint="Recruiter contacts, prep notes, next steps.">
                    <TextAreaInput
                      label="Extra info / notes"
                      value={additionalNote}
                      onChange={setAdditionalNote}
                      placeholder="Referral, recruiter contact, interview prep..."
                      rows={12}
                    />
                  </Block>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between gap-4 border-t border-white/10 px-5 py-4 sm:px-8">
                <span className="hidden items-center gap-2 text-xs text-zinc-500 sm:flex" aria-live="polite">
                  {dirty && !saving && (
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#F7E78F]" />
                  )}
                  {dirty && !saving ? "Unsaved changes" : "All changes saved"}
                </span>

                <div className="flex flex-1 items-center justify-end gap-2.5 sm:flex-initial">
                  <Button
                    type="button"
                    onClick={handleDiscard}
                    isDisabled={!dirty || saving}
                    className="h-auto rounded-full bg-transparent px-4 py-2.5 text-sm font-medium text-zinc-400 transition-colors hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Discard
                  </Button>
                  {/* Save button shudhu saving-er somoy disabled — kichu na bodlale click korle
                      "Nothing to change" toast dekhabe */}
                  <Button
                    type="submit"
                    form={formId}
                    isDisabled={saving}
                    className="flex h-auto flex-1 items-center justify-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#141414] transition-[background-color,transform] hover:bg-zinc-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 sm:flex-initial"
                  >
                    {saving && <Spinner />}
                    {saving ? "Saving..." : "Save changes"}
                  </Button>
                </div>
              </div>
            </form>
          </div>

          {/* ---------- Overview ---------- */}
          {/* Company, position ar status header-ei ache, tai ekhane abar dekhai na */}
          <aside className={`min-w-0 p-5 sm:p-6 ${panelClass}`}>
            <h2 className="text-base font-semibold tracking-tight text-white">Overview</h2>
            <dl className="mt-2 divide-y divide-white/6">
              <SummaryRow label="Applied">{formatDate(dateApplied?.toString())}</SummaryRow>
              <SummaryRow label="Follow-up">{followUp ?? "—"}</SummaryRow>
              <SummaryRow label="Location">{location.trim() || "—"}</SummaryRow>
              <SummaryRow label="Applied via">{engagementWay.trim() || "—"}</SummaryRow>
              <SummaryRow label="Job nature">{jobNature ? <span className="capitalize">{jobNature}</span> : "—"}</SummaryRow>
              <SummaryRow label="Job type">{jobType ? <span className="capitalize">{jobType}</span> : "—"}</SummaryRow>
              <SummaryRow label="Compensation">{unpaid ? "Unpaid" : salaryDisplay || "—"}</SummaryRow>
            </dl>
          </aside>
        </div>
      </div>
    </I18nProvider>
  );
}
