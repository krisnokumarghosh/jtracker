"use client";

import { useEffect, useId, useRef, useState } from "react";
import type React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@heroui/react";
import {
  getLocalTimeZone,
  today,
  type DateValue,
  type Time,
} from "@internationalized/date";
import { authClient } from "@/lib/auth-client";
import { AddApplicationPayload } from "@/lib/dataInterfase/application";
import { createApplication } from "@/lib/actions/applications";
import { createPortal } from "react-dom";
import { successToast } from "@/lib/toasts";
import {
  STATUS_OPTIONS,
  JOB_NATURE_OPTIONS,
  JOB_TYPE_OPTIONS,
  CURRENCY_OPTIONS,
  SALLARY_TYPE_OPTIONS,
  isUnpaid,
} from "@/lib/constants/applicationOptions";
import {
  TextInput,
  DropdownField,
  DateInput,
  TimeInput,
  TextAreaInput,
  errorClass,
} from "@/lib/utils/ApplicationInputs";

const SECTION_TABS = ["Core", "Role", "Pay", "Notes"] as const;
const TAB_OFFSET = 64; // px — height of the sticky tab bar
const CLOSE_DURATION = 220; // ms — must match the longest is-close animation

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

export function NewApplicationModal() {
  const router = useRouter();
  const formId = useId();
  const formRef = useRef<HTMLFormElement | null>(null);
  const { data: session } = authClient.useSession();

  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Form fields
  const [companyName, setCompanyName] = useState("");
  const [position, setPosition] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [engagementWay, setEngagementWay] = useState("");
  const [location, setLocation] = useState("");
  const [minSalary, setMinSalary] = useState("");
  const [maxSalary, setMaxSalary] = useState("");
  const [additionalNote, setAdditionalNote] = useState("");

  const [status, setStatus] = useState<string | null>("applied");
  const [jobNature, setJobNature] = useState<string | null>(null);
  const [jobType, setJobType] = useState<string | null>(null);
  const [currency, setCurrency] = useState<string | null>("");
  const [sallaryType, setSallarytype] = useState<string | null>("");
  const [dateApplied, setDateApplied] = useState<DateValue | null>(
    today(getLocalTimeZone()),
  );
  const [additionalDate, setAdditionalDate] = useState<DateValue | null>(null);
  const [additionalTime, setAdditionalTime] = useState<Time | null>(null);

  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // UI-only state
  const [activeSection, setActiveSection] = useState(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const scrollLockRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);

  // Clear pending timers on unmount
  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      if (scrollLockRef.current) clearTimeout(scrollLockRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Body scroll lock
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Escape closes, Ctrl/Cmd + Enter saves
  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeModal();
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        formRef.current?.requestSubmit();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, saving]);

  function resetForm() {
    setCompanyName("");
    setPosition("");
    setJobUrl("");
    setEngagementWay("");
    setLocation("");
    setMinSalary("");
    setMaxSalary("");
    setAdditionalNote("");
    setStatus("applied");
    setJobNature(null);
    setJobType(null);
    setCurrency("BDT");
    setSallarytype("");
    setDateApplied(today(getLocalTimeZone()));
    setAdditionalDate(null);
    setAdditionalTime(null);
    setSubmitted(false);
    setErrorMessage("");
    setActiveSection(0);
  }

  function openModal() {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setIsMounted(true);
    // Double rAF so the browser paints before is-open fires
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setIsOpen(true));
    });
    setIsClosing(false);
  }

  function closeModal() {
    if (saving) return;
    setIsOpen(false);
    setIsClosing(true);
    closeTimerRef.current = setTimeout(() => {
      setIsMounted(false);
      setIsClosing(false);
      resetForm();
    }, CLOSE_DURATION);
  }

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    setErrorMessage("");

    // Required: companyName, jobUrl, dateApplied
    if (!companyName.trim() || !jobUrl.trim() || !dateApplied) {
      goToSection(0); // bring the missing required fields into view
      return;
    }

    if (!session?.user) {
      setErrorMessage("You must be logged in to add an application.");
      return;
    }

    setSaving(true);

    try {
      // Number("") === 0, so send null for empty strings
      const toNumber = (value: string) =>
        value.trim() === "" ? null : Number(value);

      const payload: AddApplicationPayload = {
        companyName: companyName.trim(),
        position: position.trim(),
        dateApplied: dateApplied.toString(), // "YYYY-MM-DD"
        additionalDate: additionalDate ? additionalDate.toString() : null,
        additionalTime: additionalTime ? additionalTime.toString() : null,
        jobUrl: jobUrl.trim(),
        engagementWay: engagementWay.trim(),
        status: status ?? "applied",
        jobType: jobType ?? "",
        jobNature: jobNature ?? "",
        location: location.trim(),
        minSalary: toNumber(minSalary),
        maxSalary: toNumber(maxSalary),
        currency: currency ?? "",
        sallaryType: sallaryType ?? "",
        additionalNote: additionalNote.trim(),
      };

      const result = await createApplication(payload);

      if (!result?.acknowledged) {
        setErrorMessage(
          result?.error || "Something went wrong. Please try again.",
        );
        return;
      }
      successToast("Application saved");
      closeModal();
      router.refresh();
    } catch (error) {
      console.error("createApplication failed:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Unexpected error happened.",
      );
    } finally {
      setSaving(false);
    }
  }

  // ---- UI-only helpers ----
  const unpaid = isUnpaid(jobNature);

  const requiredDone = [companyName.trim(), jobUrl.trim(), dateApplied].filter(
    Boolean,
  ).length;
  const requiredTotal = 3;
  const allDone = requiredDone === requiredTotal;

  function handleScroll() {
    if (scrollLockRef.current || rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      updateActiveSection();
    });
  }

  function updateActiveSection() {
    const el = scrollRef.current;
    if (!el) return;
    const probe = el.scrollTop + TAB_OFFSET + 24;
    let idx = 0;
    sectionRefs.current.forEach((section, i) => {
      if (section && section.offsetTop <= probe) idx = i;
    });
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4) {
      idx = SECTION_TABS.length - 1;
    }
    setActiveSection(idx);
  }

  function goToSection(i: number) {
    const el = scrollRef.current;
    const target = sectionRefs.current[i];
    if (!el || !target) return;
    setActiveSection(i);
    if (scrollLockRef.current) clearTimeout(scrollLockRef.current);
    scrollLockRef.current = setTimeout(() => {
      scrollLockRef.current = null;
    }, 600);
    el.scrollTo({
      top: Math.max(0, target.offsetTop - TAB_OFFSET),
      behavior: "smooth",
    });
  }

  return (
    <>
      {/* Trigger */}
      <Button
        type="button"
        onClick={openModal}
        className="group mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-white text-sm font-semibold text-[#141414] transition-[background-color,transform] hover:bg-zinc-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414] md:mt-6"
      >
        <PlusIcon className="transition-transform duration-200 group-hover:rotate-90" />
        <span>New application</span>
      </Button>

      {isMounted &&
        createPortal(
          <div className="fixed inset-0 z-1000">
            {/* backdrop */}
            <div
              aria-hidden="true"
              onClick={closeModal}
              className={`app-modal-backdrop absolute inset-0 bg-black/80 sm:bg-black/70 sm:backdrop-blur-md ${
                isClosing ? "is-close" : "is-open"
              }`}
            />

            {/* mobile: bottom sheet, desktop: centered dialog */}
            <div className="pointer-events-none relative flex h-full w-full items-stretch justify-center sm:items-center sm:p-6">
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={`${formId}-title`}
                className={`app-modal-sheet pointer-events-auto flex h-dvh w-full transform-gpu flex-col overflow-hidden bg-[#161616] text-white sm:h-auto sm:max-h-[90dvh] sm:max-w-2xl sm:rounded-[28px] sm:border sm:border-white/10 sm:shadow-[0_32px_80px_-12px_rgba(0,0,0,0.8)] ${
                  isClosing ? "is-close" : "is-open"
                }`}
              >
                {/* header */}
                <div className="flex shrink-0 items-start justify-between gap-4 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-2 sm:px-8 sm:pt-8 sm:pb-3">
                  <div className="min-w-0">
                    <h2
                      id={`${formId}-title`}
                      className="text-2xl font-semibold tracking-tight sm:text-[26px]"
                    >
                      New application
                    </h2>
                    <p className="mt-1 text-sm text-zinc-500">
                      Track a job you have applied to.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={closeModal}
                    aria-label="Close"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/6 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                  >
                    <CloseIcon />
                  </button>
                </div>

                {/* body */}
                <div
                  ref={scrollRef}
                  onScroll={handleScroll}
                  className="app-modal-scroll relative flex-1 overflow-y-auto overscroll-contain px-5 [-webkit-overflow-scrolling:touch] sm:px-8"
                >
                  {/* sticky segmented tabs with a sliding thumb */}
                  <div className="sticky top-0 z-10 -mx-5 bg-[#161616] px-5 py-3 sm:-mx-8 sm:px-8">
                    <div
                      role="tablist"
                      aria-label="Form sections"
                      className="relative grid grid-cols-4 rounded-full bg-white/6 p-1"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute top-1 bottom-1 left-1 w-[calc(25%-0.125rem)] rounded-full bg-white shadow-sm transition-transform duration-300 ease-out-fluid"
                        style={{
                          transform: `translateX(${activeSection * 100}%)`,
                        }}
                      />
                      {SECTION_TABS.map((label, i) => (
                        <button
                          key={label}
                          type="button"
                          role="tab"
                          aria-selected={activeSection === i}
                          onClick={() => goToSection(i)}
                          className={`relative z-10 rounded-full py-1.5 text-[13px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                            activeSection === i
                              ? "text-[#141414]"
                              : "text-zinc-400 hover:text-white"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {errorMessage && (
                    <p
                      role="alert"
                      className="mt-2 flex items-start gap-2.5 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                    >
                      <AlertIcon />
                      <span>{errorMessage}</span>
                    </p>
                  )}

                  <form
                    ref={formRef}
                    id={formId}
                    onSubmit={handleSubmit}
                    className="pb-8"
                  >
                    {/* Section 1: Core */}
                    <Block
                      title="Core details"
                      hint="The basics you need to find this application later."
                      innerRef={(el) => {
                        sectionRefs.current[0] = el;
                      }}
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <TextInput
                          label="Company"
                          isRequired
                          value={companyName}
                          onChange={setCompanyName}
                          placeholder="Google"
                        />

                        <TextInput
                          label="Position"
                          value={position}
                          onChange={setPosition}
                          placeholder="Frontend Developer"
                        />

                        <div>
                          <DateInput
                            label="Date applied"
                            isRequired
                            value={dateApplied}
                            onChange={setDateApplied}
                          />
                          {submitted && !dateApplied && (
                            <p className={`${errorClass} mt-1`}>
                              Date applied is required
                            </p>
                          )}
                        </div>

                        <DropdownField
                          label="Status"
                          placeholder="Select status"
                          options={STATUS_OPTIONS}
                          value={status}
                          onChange={setStatus}
                        />

                        <div className="sm:col-span-2">
                          <TextInput
                            label="Job URL"
                            isRequired
                            type="url"
                            value={jobUrl}
                            onChange={setJobUrl}
                            placeholder="https://company.com/careers/123"
                          />
                        </div>
                      </div>
                    </Block>

                    {/* Section 2: Role & source */}
                    <Block
                      title="Role & source"
                      hint="Where you found it and what kind of job it is."
                      innerRef={(el) => {
                        sectionRefs.current[1] = el;
                      }}
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <TextInput
                          label="Applied via"
                          value={engagementWay}
                          onChange={setEngagementWay}
                          placeholder="LinkedIn, Wellfound, referral..."
                        />

                        <TextInput
                          label="Location"
                          value={location}
                          onChange={setLocation}
                          placeholder="Dhaka, Bangladesh"
                        />

                        <DropdownField
                          label="Job nature"
                          placeholder="Select nature"
                          options={JOB_NATURE_OPTIONS}
                          value={jobNature}
                          onChange={setJobNature}
                        />

                        <DropdownField
                          label="Job type"
                          placeholder="Select type"
                          options={JOB_TYPE_OPTIONS}
                          value={jobType}
                          onChange={setJobType}
                        />
                      </div>
                    </Block>

                    {/* Section 3: Compensation */}
                    <Block
                      title="Compensation"
                      hint={
                        unpaid
                          ? "Pay fields are off for unpaid roles."
                          : "Leave blank if the posting doesn't say."
                      }
                      innerRef={(el) => {
                        sectionRefs.current[2] = el;
                      }}
                      aside={
                        unpaid ? (
                          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-zinc-200">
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
                        <TextInput
                          label="Min salary"
                          type="number"
                          value={minSalary}
                          isDisabled={unpaid}
                          onChange={setMinSalary}
                          placeholder="40000"
                        />

                        <TextInput
                          label="Max salary"
                          type="number"
                          value={maxSalary}
                          isDisabled={unpaid}
                          onChange={setMaxSalary}
                          placeholder="60000"
                        />

                        <DropdownField
                          label="Currency"
                          placeholder="Currency"
                          isDisabled={unpaid}
                          options={CURRENCY_OPTIONS}
                          value={currency}
                          onChange={setCurrency}
                        />

                        <DropdownField
                          label="Salary type"
                          placeholder="Type"
                          options={SALLARY_TYPE_OPTIONS}
                          value={sallaryType}
                          isDisabled={unpaid}
                          onChange={setSallarytype}
                        />
                      </div>
                    </Block>

                    {/* Section 4: Follow-up & notes */}
                    <Block
                      title="Follow-up & notes"
                      hint="Interview dates, recruiter contacts, prep notes."
                      innerRef={(el) => {
                        sectionRefs.current[3] = el;
                      }}
                      last
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <DateInput
                          label="Follow-up/Interview date"
                          isRequired={status === "interview"}
                          value={additionalDate}
                          onChange={setAdditionalDate}
                          minValue={dateApplied ?? undefined}
                        />

                        <TimeInput
                          label="Follow-up/Interview time"
                          value={additionalTime}
                          onChange={setAdditionalTime}
                        />

                        <div className="sm:col-span-2">
                          <TextAreaInput
                            label="Extra info / notes"
                            value={additionalNote}
                            onChange={setAdditionalNote}
                            placeholder="Referral, recruiter contact, interview prep..."
                            rows={3}
                          />
                        </div>
                      </div>
                    </Block>
                  </form>
                </div>

                {/* footer */}
                <div className="flex shrink-0 items-center justify-between gap-4 border-t border-white/10 bg-[#161616] px-5 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-4">
                  <div className="hidden items-center gap-2.5 text-xs text-zinc-500 sm:flex">
                    <span className="flex items-center gap-1.5" aria-live="polite">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          aria-hidden="true"
                          className={`h-1.5 w-5 rounded-full transition-colors duration-300 ${
                            i < requiredDone ? "bg-white" : "bg-white/15"
                          }`}
                        />
                      ))}
                    </span>
                    <span>
                      {allDone
                        ? "Ready to save"
                        : `${requiredDone} of ${requiredTotal} required`}
                    </span>
                  </div>

                  <div className="flex flex-1 items-center justify-end gap-2.5 sm:flex-initial">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="hidden rounded-full px-4 py-2.5 text-sm font-medium text-zinc-400 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 sm:block"
                    >
                      Cancel
                    </button>
                    <Button
                      type="submit"
                      form={formId}
                      isDisabled={saving}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#141414] transition-[background-color,transform] hover:bg-zinc-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 sm:flex-initial sm:py-2.5"
                    >
                      {saving && <Spinner />}
                      {saving ? "Saving..." : "Save application"}
                      {!saving && (
                        <kbd className="hidden rounded-md bg-black/10 px-1.5 py-0.5 font-sans text-[11px] font-medium text-[#141414]/60 md:inline">
                          Ctrl ↵
                        </kbd>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Form block: heading, one-line hint, fields, hairline divider        */
/* ------------------------------------------------------------------ */

function Block({
  title,
  hint,
  aside,
  innerRef,
  last,
  children,
}: {
  title: string;
  hint?: string;
  aside?: React.ReactNode;
  innerRef?: (el: HTMLElement | null) => void;
  last?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      ref={innerRef}
      className={`pt-7 pb-7 ${last ? "" : "border-b border-white/6"}`}
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold tracking-tight text-white">
            {title}
          </h3>
          {hint && <p className="mt-0.5 text-[13px] text-zinc-500">{hint}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Tiny icons                                                          */
/* ------------------------------------------------------------------ */

function PlusIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      className={`h-4.5 w-4.5 ${className}`}
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      className="h-4.5 w-4.5"
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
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

function Spinner() {
  return (
    <svg
      className="h-4 w-4 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="3"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}