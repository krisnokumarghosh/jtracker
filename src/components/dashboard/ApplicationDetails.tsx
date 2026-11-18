"use client";

import { useId, useLayoutEffect, useEffect, useRef, useState } from "react";
import type React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Button,
  Calendar,
  DateField,
  DatePicker,
  FieldError,
  Input,
  I18nProvider,
  Label,
  ListBox,
  Select,
  TextArea,
  TextField,
  TimeField,
  type Key,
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
import {
  CURRENCY_OPTIONS,
  JOB_NATURE_OPTIONS,
  JOB_TYPE_OPTIONS,
  SALLARY_TYPE_OPTIONS,
  STATUS_OPTIONS,
  isUnpaid,
} from "@/lib/constants/applicationOptions";
import { errorToast, successToast } from "@/lib/toasts";

/* ---------------- Styles ---------------- */

const cardClass = "rounded-2xl border border-white/10 bg-white/3";
const labelClass = "text-xs font-medium text-zinc-400 mb-1.5";
const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-zinc-600 outline-none transition-colors focus:border-white/30 focus:bg-white/[0.07]";
const triggerClass =
  "flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition-colors focus:border-white/30";
const popoverClass =
  "rounded-xl border border-white/10 bg-[#1c1c1c] p-1.5 text-sm text-white shadow-2xl";
const itemClass =
  "cursor-pointer rounded-lg px-3 py-2 capitalize text-zinc-300 transition-colors hover:bg-white/10 hover:text-white data-[selected=true]:bg-white/15 data-[selected=true]:text-white";
const errorClass = "mt-1 text-xs text-red-400";

/* ---------------- Status colors ---------------- */

const STATUS_STYLES: Record<string, { dot: string; badge: string; glow: string }> = {
  applied: { dot: "bg-zinc-300", badge: "bg-white/10 text-zinc-200 border-white/20", glow: "rgba(255, 255, 255, 0.06)" },
  "re-applied": { dot: "bg-[#F7B98F]", badge: "bg-[#F7B98F]/10 text-[#F7B98F] border-[#F7B98F]/30", glow: "rgba(247, 185, 143, 0.10)" },
  "second-phase": { dot: "bg-[#8EC5F7]", badge: "bg-[#8EC5F7]/10 text-[#8EC5F7] border-[#8EC5F7]/30", glow: "rgba(142, 197, 247, 0.10)" },
  "third-phase": { dot: "bg-[#6FD3C2]", badge: "bg-[#6FD3C2]/10 text-[#6FD3C2] border-[#6FD3C2]/30", glow: "rgba(111, 211, 194, 0.10)" },
  interview: { dot: "bg-[#F7E78F]", badge: "bg-[#F7E78F]/10 text-[#F7E78F] border-[#F7E78F]/30", glow: "rgba(247, 231, 143, 0.10)" },
  "interview completed": { dot: "bg-[#B9A0F3]", badge: "bg-[#B9A0F3]/10 text-[#B9A0F3] border-[#B9A0F3]/30", glow: "rgba(185, 160, 243, 0.10)" },
  offered: { dot: "bg-white", badge: "bg-white/20 text-white border-white/40", glow: "rgba(255, 255, 255, 0.12)" },
  working: { dot: "bg-[#86E3A0]", badge: "bg-[#86E3A0]/10 text-[#86E3A0] border-[#86E3A0]/30", glow: "rgba(134, 227, 160, 0.10)" },
  rejected: { dot: "bg-rose-400", badge: "bg-rose-400/10 text-rose-300 border-rose-400/25", glow: "rgba(251, 113, 133, 0.10)" },
  ghosted: { dot: "bg-zinc-500", badge: "border-dashed border-zinc-600 text-zinc-500 bg-transparent", glow: "rgba(113, 113, 122, 0.08)" },
};

const DEFAULT_STATUS_STYLE = {
  dot: "bg-zinc-500",
  badge: "bg-white/5 text-zinc-400 border-white/10",
  glow: "rgba(255, 255, 255, 0.06)",
};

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

/* ---------------- Small field components ---------------- */

function TextInput({
  label,
  value,
  onChange,
  type = "text",
  isDisabled,
  placeholder,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  isDisabled?: boolean;
  placeholder?: string;
}) {
  return (
    <TextField value={value} onChange={onChange} className="flex flex-col" isDisabled={isDisabled}>
      <Label className={labelClass}>{label}</Label>
      <Input type={type} placeholder={placeholder} className={inputClass} />
      <FieldError className={errorClass} />
    </TextField>
  );
}

function DropdownField({
  label,
  placeholder,
  isDisabled,
  options,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  isDisabled?: boolean;
  options: readonly string[];
  value: string | null;
  onChange: (v: string | null) => void;
}) {
  return (
    <Select
      placeholder={placeholder}
      value={value}
      onChange={(v: Key | Key[] | null) => onChange((v as string) ?? null)}
      className="flex flex-col"
      isDisabled={isDisabled}
    >
      <Label className={labelClass}>{label}</Label>
      <Select.Trigger className={triggerClass}>
        <Select.Value className="text-sm capitalize" />
        <Select.Indicator className="text-zinc-500" />
      </Select.Trigger>
      <Select.Popover className={popoverClass}>
        <ListBox>
          {options.map((opt) => (
            <ListBox.Item key={opt} id={opt} className={itemClass}>
              {opt}
              <ListBox.ItemIndicator className="text-zinc-400" />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}

function DateInput({
  label,
  value,
  onChange,
  minValue,
}: {
  label: string;
  value: DateValue | null;
  onChange: (v: DateValue | null) => void;
  minValue?: DateValue;
}) {
  return (
    <DatePicker value={value} onChange={onChange} minValue={minValue}>
      <div className="flex flex-col">
        <Label className={labelClass}>{label}</Label>
        <DateField.Group className={`${triggerClass} justify-start gap-1`}>
          <DateField.Input>
            {(segment) => (
              <DateField.Segment
                segment={segment}
                className="rounded px-0.5 outline-none focus:bg-white/15 focus:text-white"
              />
            )}
          </DateField.Input>
          <DateField.Suffix className="ml-auto">
            <DatePicker.Trigger className="text-zinc-500 hover:text-zinc-300 transition-colors">
              <DatePicker.TriggerIndicator />
            </DatePicker.Trigger>
          </DateField.Suffix>
        </DateField.Group>
      </div>
      <DatePicker.Popover className={`${popoverClass} p-2`}>
        <Calendar aria-label={label}>
          <Calendar.Header className="mb-2 flex items-center justify-between px-1">
            <Calendar.NavButton
              slot="previous"
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
            />
            <Calendar.YearPickerTrigger className="flex items-center gap-1 text-sm font-medium text-zinc-200 hover:text-white transition-colors">
              <Calendar.YearPickerTriggerHeading />
              <Calendar.YearPickerTriggerIndicator />
            </Calendar.YearPickerTrigger>
            <Calendar.NavButton
              slot="next"
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
            />
          </Calendar.Header>
          <Calendar.Grid>
            <Calendar.GridHeader>
              {(day) => <Calendar.HeaderCell className="text-xs text-zinc-500">{day}</Calendar.HeaderCell>}
            </Calendar.GridHeader>
            <Calendar.GridBody>
              {(date) => (
                <Calendar.Cell
                  date={date}
                  className="rounded-lg text-sm text-zinc-300 hover:bg-white/10 hover:text-white data-[selected=true]:bg-white data-[selected=true]:text-[#141414] transition-colors"
                />
              )}
            </Calendar.GridBody>
          </Calendar.Grid>
        </Calendar>
      </DatePicker.Popover>
    </DatePicker>
  );
}

function SummaryRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 py-3 first:pt-0">
      <span className="shrink-0 text-xs text-zinc-500">{label}</span>
      <span className="text-right text-xs font-medium text-zinc-200">{children}</span>
    </div>
  );
}

function WarnIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M8 2l6.5 11H1.5L8 2z" />
      <path d="M8 7v3M8 11.5v.5" />
    </svg>
  );
}

function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/* ---------------- Tabs ---------------- */

type Tab = "details" | "status" | "salary" | "schedule" | "notes";

const TABS: { id: Tab; label: string; short: string }[] = [
  { id: "details", label: "Job Details", short: "Details" },
  { id: "status", label: "Status", short: "Status" },
  { id: "salary", label: "Compensation", short: "Salary" },
  { id: "schedule", label: "Schedule", short: "Schedule" },
  { id: "notes", label: "Notes", short: "Notes" },
];

/* ---------------- Main component ---------------- */

export function ApplicationDetails({ app }: { app: Applications }) {
  const router = useRouter();
  const formId = useId();
  const [activeTab, setActiveTab] = useState<Tab>("details");

  /* ---- Sliding tab thumb ---- */
  // Sada pill ta button-er upor theke alada ekta element. Active tab bodlale
  // sheta purano button theke notun button-e slide kore jay (jump kore na).
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [thumb, setThumb] = useState<{ left: number; width: number } | null>(null);

  // Tab bodlale notun active button-er position measure kore thumb boshai.
  // useLayoutEffect paint-er age chole, tai flash dekha jay na.
  useLayoutEffect(() => {
    const btn = tabRefs.current[activeTab];
    if (btn) setThumb({ left: btn.offsetLeft, width: btn.offsetWidth });
  }, [activeTab]);

  // Screen resize hole (mobile <-> desktop label change) abar measure
  useEffect(() => {
    const onResize = () => {
      const btn = tabRefs.current[activeTab];
      if (btn) setThumb({ left: btn.offsetLeft, width: btn.offsetWidth });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [activeTab]);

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
  const statusStyle = STATUS_STYLES[(status ?? "").toLowerCase()] ?? DEFAULT_STATUS_STYLE;
  const salaryDisplay = formatSalary(minSalary, maxSalary, currency, sallaryType);

  const statusLower = (status ?? "").toLowerCase();
  const timelineIdx = TIMELINE_STEPS.indexOf(statusLower === "re-applied" ? "applied" : statusLower);

  // Hero-te px-2.5, sidebar-e px-2 — ager moto. Tai padding ta parameter hishebe nei.
  const renderStatusBadge = (paddingX: string) => (
    <span className={`inline-flex items-center gap-1.5 rounded-full border ${paddingX} py-0.5 text-xs font-medium capitalize ${statusStyle.badge}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
      {status || "applied"}
    </span>
  );

  return (
    <I18nProvider locale="en-US">
      <div className="space-y-6">
        {/* ---------- Navigation bar ---------- */}
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard/applications"
            className="group inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            Back to applications
          </Link>

          <div className="flex items-center gap-2">
            {jobUrl.trim() && (
              <a
                href={jobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <ArrowUpRightFromSquare className="h-3 w-3" />
                <span>Job post</span>
              </a>
            )}
            <DeleteAlert
              app={app}
              showText
              onSuccess={() => {
                router.push("/dashboard/applications");
                router.refresh();
              }}
            />
          </div>
        </div>

        {/* ---------- Hero card ---------- */}
        <div className={`${cardClass} relative overflow-hidden p-5 sm:p-6`}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-10 h-48 w-48 rounded-full blur-3xl"
            style={{ background: statusStyle.glow }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-linear-to-br from-white/5 via-transparent to-transparent"
          />

          <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-linear-to-br from-white/15 via-white/10 to-white/5 text-lg font-bold text-white shadow-inner sm:h-14 sm:w-14 sm:text-xl"
              >
                {(companyName.trim()[0] ?? "?").toUpperCase()}
              </span>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                    {companyName.trim() || "Untitled company"}
                  </h1>
                  {renderStatusBadge("px-2.5")}
                </div>
                <p className="mt-1 text-sm text-zinc-400">
                  {position.trim() || <span className="italic text-zinc-600">No position added</span>}
                </p>
              </div>
            </div>

            {jobUrl.trim() && (
              <a
                href={jobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/10 hover:text-white sm:inline-flex"
              >
                <span>Open Job Posting</span>
                <ArrowUpRightFromSquare className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* ---------- Main grid ---------- */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* ---- Left: form card ---- */}
          <div className={`lg:col-span-2 ${cardClass} p-4 sm:p-6`}>
            <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-semibold text-white">Application Information</h2>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Update role specifications, timeline, and interview schedules.
                </p>
              </div>

              <div className="relative grid w-full grid-cols-5 rounded-xl border border-white/10 bg-white/5 p-1 sm:inline-flex sm:w-auto">
                {/* Sliding sada thumb. Prothom render-e thumb null (opacity-0),
                    measure hoye gele dekha jay. */}
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-1 rounded-lg bg-white shadow-sm transition-[left,width] duration-300 ease-out ${
                    thumb ? "opacity-100" : "opacity-0"
                  }`}
                  style={thumb ? { left: thumb.left, width: thumb.width } : undefined}
                />
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[tab.id] = el;
                    }}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative z-10 flex items-center justify-center rounded-lg px-1 py-1.5 text-[11px] sm:px-3 sm:text-xs font-medium transition-colors whitespace-nowrap ${
                      activeTab === tab.id
                        ? "text-[#141414] font-semibold"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    <span className="sm:hidden">{tab.short}</span>
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {errorMessage && (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3">
                <span className="mt-0.5 h-4 w-4 shrink-0 text-red-400">
                  <WarnIcon />
                </span>
                <p className="text-sm text-red-400">{errorMessage}</p>
              </div>
            )}

            <form id={formId} onSubmit={handleSave} className="mt-6">
              <div key={activeTab} className="tab-panel-in">
                {/* TAB: Details */}
                {activeTab === "details" && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <TextInput label="Company *" value={companyName} onChange={setCompanyName} placeholder="Google" />
                    <TextInput label="Position" value={position} onChange={setPosition} placeholder="Frontend Developer" />
                    <div className="sm:col-span-2">
                      <TextInput label="Job URL *" type="url" value={jobUrl} onChange={setJobUrl} placeholder="https://company.com/careers/123" />
                    </div>
                    <TextInput label="Applied via" value={engagementWay} onChange={setEngagementWay} placeholder="LinkedIn, Referral, Wellfound..." />
                    <TextInput label="Location" value={location} onChange={setLocation} placeholder="Dhaka, Bangladesh" />
                    <DropdownField label="Job type" placeholder="Select type" options={JOB_TYPE_OPTIONS} value={jobType} onChange={setJobType} />
                    <DropdownField label="Job nature" placeholder="Select nature" options={JOB_NATURE_OPTIONS} value={jobNature} onChange={setJobNature} />
                  </div>
                )}

                {/* TAB: Status */}
                {activeTab === "status" && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <DropdownField label="Application status" placeholder="Select status" options={STATUS_OPTIONS} value={status} onChange={setStatus} />
                    <DateInput label="Date applied *" value={dateApplied} onChange={setDateApplied} />

                    <div className="mt-4 rounded-xl border border-white/5 bg-white/2 p-4 sm:col-span-2">
                      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">Timeline Progress</p>

                      {/* Mobile: vertical list */}
                      <div className="flex flex-col gap-2.5 sm:hidden">
                        {TIMELINE_STEPS.map((step, i) => (
                          <div key={step} className="flex items-center gap-2.5">
                            <span
                              className={`h-2 w-2 shrink-0 rounded-full ${
                                i < timelineIdx ? "bg-white" : i === timelineIdx ? "bg-white ring-4 ring-white/20" : "bg-white/15"
                              }`}
                            />
                            <span className={`text-xs capitalize ${i <= timelineIdx ? "font-medium text-zinc-200" : "text-zinc-500"}`}>
                              {step.replace(/-/g, " ")}
                            </span>
                            {i === timelineIdx && (
                              <span className="ml-auto text-[10px] uppercase tracking-wider text-zinc-500">current</span>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Desktop: horizontal timeline */}
                      <div className="hidden items-center gap-1 sm:flex">
                        {TIMELINE_STEPS.map((step, i) => (
                          <div key={step} className="flex flex-1 flex-col items-center gap-1.5">
                            <div className="flex w-full flex-1 items-center">
                              <div
                                className={`mx-auto h-2.5 w-2.5 shrink-0 rounded-full transition-all ${
                                  i < timelineIdx ? "bg-white" : i === timelineIdx ? "scale-125 bg-white ring-4 ring-white/20" : "bg-white/15"
                                }`}
                              />
                              {i < TIMELINE_STEPS.length - 1 && (
                                <div className={`h-0.5 flex-1 ${i < timelineIdx ? "bg-white/40" : "bg-white/10"}`} />
                              )}
                            </div>
                            <span className={`text-center text-[10px] capitalize leading-tight ${i <= timelineIdx ? "font-medium text-zinc-200" : "text-zinc-600"}`}>
                              {step.replace(/-/g, " ")}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB: Salary */}
                {activeTab === "salary" && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {unpaid && (
                      <div className="flex items-center gap-2 rounded-xl border border-amber-400/20 bg-amber-500/10 px-4 py-3 sm:col-span-2">
                        <span className="text-amber-400">
                          <WarnIcon />
                        </span>
                        <p className="text-sm text-amber-300">Salary fields are disabled — this is an unpaid position.</p>
                      </div>
                    )}
                    <TextInput label="Min salary" type="number" value={minSalary} isDisabled={unpaid} onChange={setMinSalary} placeholder="40000" />
                    <TextInput label="Max salary" type="number" value={maxSalary} isDisabled={unpaid} onChange={setMaxSalary} placeholder="60000" />
                    <DropdownField label="Currency" placeholder="Select currency" isDisabled={unpaid} options={CURRENCY_OPTIONS} value={currency} onChange={setCurrency} />
                    <DropdownField label="Pay period" placeholder="Select period" isDisabled={unpaid} options={SALLARY_TYPE_OPTIONS} value={sallaryType} onChange={setSallaryType} />
                  </div>
                )}

                {/* TAB: Schedule */}
                {activeTab === "schedule" && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <DateInput
                      label="Follow-up / Interview date"
                      value={additionalDate}
                      onChange={setAdditionalDate}
                      minValue={dateApplied ?? undefined}
                    />
                    <TimeField value={additionalTime} onChange={setAdditionalTime} className="flex flex-col">
                      <Label className={labelClass}>Follow-up / Interview time</Label>
                      <TimeField.Group className={`${triggerClass} justify-start gap-1`}>
                        <TimeField.Input>
                          {(segment) => (
                            <TimeField.Segment
                              segment={segment}
                              className="rounded px-0.5 outline-none focus:bg-white/15 focus:text-white"
                            />
                          )}
                        </TimeField.Input>
                      </TimeField.Group>
                    </TimeField>

                    {additionalDate && (
                      <div className="rounded-xl border border-white/10 bg-white/5 p-4 sm:col-span-2">
                        <p className="text-xs text-zinc-400">Scheduled Event</p>
                        <p className="mt-1 text-sm font-medium text-white">
                          {formatDate(additionalDate.toString())}
                          {additionalTime && ` at ${additionalTime.toString().slice(0, 5)}`}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB: Notes */}
                {activeTab === "notes" && (
                  <TextField value={additionalNote} onChange={setAdditionalNote} className="flex flex-col gap-1.5">
                    <Label className={labelClass}>Extra info / Notes</Label>
                    <TextArea
                      rows={6}
                      placeholder="Referral contact, recruiter details, interview prep notes, next steps..."
                      className={`${inputClass} resize-none`}
                    />
                  </TextField>
                )}
              </div>

              {/* Footer */}
              <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
                {dirty && !saving ? (
                  <span className="inline-flex items-center gap-2 text-xs text-[#F7E78F]">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#F7E78F]" />
                    Unsaved changes
                  </span>
                ) : (
                  <span className="text-xs text-zinc-500">All changes saved</span>
                )}

                <div className="flex items-center gap-2.5">
                  <Button
                    type="button"
                    onClick={handleDiscard}
                    isDisabled={!dirty || saving}
                    className="rounded-xl border border-white/10 bg-transparent px-3 py-1.5 text-xs font-medium text-zinc-400 transition-colors hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:px-4 sm:py-2 sm:text-sm"
                  >
                    Discard
                  </Button>
                  {/* Save button ekhon shudhu saving-er somoy disabled — kichu na bodlale click korle
                      "Nothing to change" toast dekhabe */}
                  <Button
                    type="submit"
                    form={formId}
                    isDisabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-1.5 text-xs font-semibold text-[#141414] transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                  >
                    {saving && <Spinner />}
                    {saving ? "Saving..." : "Save changes"}
                  </Button>
                </div>
              </div>
            </form>
          </div>

          {/* ---- Right: overview sidebar ---- */}
          <div className="space-y-5">
            <div className={`${cardClass} p-5`}>
              <h2 className="text-base font-semibold text-white">Application Overview</h2>
              <p className="mt-0.5 text-xs text-zinc-400">At-a-glance status and properties</p>

              <div className="mt-5 divide-y divide-white/5">
                <SummaryRow label="Company">{companyName.trim() || "—"}</SummaryRow>
                <SummaryRow label="Position">{position.trim() || "—"}</SummaryRow>
                <SummaryRow label="Status">{renderStatusBadge("px-2")}</SummaryRow>
                <SummaryRow label="Applied">{formatDate(dateApplied?.toString())}</SummaryRow>
                <SummaryRow label="Location">{location.trim() || "—"}</SummaryRow>
                <SummaryRow label="Via">{engagementWay.trim() || "—"}</SummaryRow>
                <SummaryRow label="Job Type">{jobType ? <span className="capitalize">{jobType}</span> : "—"}</SummaryRow>
                <SummaryRow label="Job Nature">{jobNature ? <span className="capitalize">{jobNature}</span> : "—"}</SummaryRow>
                <SummaryRow label="Compensation">{unpaid ? "Unpaid" : salaryDisplay || "—"}</SummaryRow>
                {additionalDate && (
                  <SummaryRow label="Follow-up">
                    {formatDate(additionalDate.toString())}
                    {additionalTime && ` (${additionalTime.toString().slice(0, 5)})`}
                  </SummaryRow>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </I18nProvider>
  );
}