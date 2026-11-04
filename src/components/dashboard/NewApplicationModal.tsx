"use client";

import { useEffect, useId, useRef, useState } from "react";
import type React from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Calendar,
  DateField,
  DatePicker,
  FieldError,
  Input,
  Label,
  ListBox,
  Select,
  TextArea,
  TextField,
  TimeField,
  type Key,
} from "@heroui/react";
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
import {successToast } from "@/lib/toasts";

/* ------------------------------------------------------------------ */
/* Dropdown option lists                                               */
/* ------------------------------------------------------------------ */

const STATUS_OPTIONS = [
  "applied",
  "re-applied",
  "second-phase",
  "third-phase",
  "interview",
  "interview completed",
  "offered",
  "working",
  "rejected",
  "ghosted",
];

const JOB_NATURE_OPTIONS = [
  "full-time",
  "part-time",
  "internship",
  "intern & flexible",
  "intern & Unpaid",
  "intern & Full-time",
  "unpaid",
  "contractual",
];
const JOB_TYPE_OPTIONS = ["remote", "on-site", "hybrid"];
const CURRENCY_OPTIONS = ["BDT", "USD", "EUR", "GBP", "INR"];
const SALLARY_TYPE_OPTIONS = ["Annual", "Monthly", "Hourly", "Project-Based", "Unpaid"]

/* ------------------------------------------------------------------ */
/* Shared dark-theme styling (matches sidebar / login page: #141414)   */
/* ------------------------------------------------------------------ */

const labelClass = "text-xs font-medium text-zinc-400";
const inputClass =
  "rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none focus:ring-white";
const triggerClass =
  "flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none focus:ring-none";
const popoverClass =
  "rounded-xl border border-white/10 bg-[#1c1c1c] p-1 text-sm text-white shadow-2xl";
const itemClass =
  "cursor-pointer rounded-lg px-3 py-2 capitalize text-zinc-300 hover:bg-white hover:text-black";
const errorClass = "text-xs text-red-400";

/* ------------------------------------------------------------------ */
/* Small pieces so the form JSX below stays readable. Ekekta shudhu    */
/* ekta field draw kore, kono state/logic nijer moddhe rakhe na.       */
/* ------------------------------------------------------------------ */

function TextInput({
  label,
  isRequired,
  isDisabled,
  type = "text",
  value,
  onChange,
  className,
  placeholder,
}: {
  label: string;
  isRequired?: boolean;
  isDisabled? : boolean;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  className?: string;
  placeholder?: string;
}) {
  return (
    <TextField
      isRequired={isRequired}
      value={value}
      onChange={onChange}
      className={` ${className} flex flex-col gap-1.5`}
      isDisabled={isDisabled}
    >
      <Label className={labelClass}>
        {label} {isRequired && <span className="text-red-400">*</span>}
      </Label>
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
  options: string[];
  value: string | null;
  onChange: (v: string | null) => void;
}) {
  return (
    <Select
      placeholder={placeholder}
      value={value}
      onChange={(v: Key | Key[] | null) => onChange((v as string) ?? null)}
      className="flex flex-col gap-1.5"
      isDisabled={isDisabled}
    >
      <Label className={labelClass}>{label}</Label>
      <Select.Trigger className={triggerClass}>
        <Select.Value className="capitalize" />
        <Select.Indicator className="text-zinc-400" />
      </Select.Trigger>
      <Select.Popover className={popoverClass}>
        <ListBox>
          {options.map((opt) => (
            <ListBox.Item key={opt} id={opt} className={itemClass}>
              {opt}
               <ListBox.ItemIndicator className="text-zinc-300 hover:text-black"/>
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}

function DateInput({
  label,
  isRequired,
  value,
  onChange,
  minValue,
}: {
  label: string;
  isRequired?: boolean;
  value: DateValue | null;
  onChange: (v: DateValue | null) => void;
  minValue?: DateValue;
}) {
  return (
    <DatePicker
      value={value}
      onChange={onChange}
      isRequired={isRequired}
      minValue={minValue}
    >
      <div className="flex flex-col gap-1.5">
        <Label className={labelClass}>
          {label} {isRequired && <span className="text-red-400">*</span>}
        </Label>
        <DateField.Group className={`${triggerClass} justify-start gap-1`}>
          <DateField.Input>
            {(segment) => <DateField.Segment className="focus:text-white focus:bg-white/15" segment={segment} />}
          </DateField.Input>
          <DateField.Suffix className="ml-auto">
            <DatePicker.Trigger className="text-zinc-400">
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
              className="rounded-lg p-1 hover:bg-white/10"
            />
            <Calendar.YearPickerTrigger className="flex items-center gap-1 text-sm font-medium">
              <Calendar.YearPickerTriggerHeading />
              <Calendar.YearPickerTriggerIndicator />
            </Calendar.YearPickerTrigger>
            <Calendar.NavButton
              slot="next"
              className="rounded-lg p-1 hover:bg-white/10"
            />
          </Calendar.Header>
          <Calendar.Grid>
            <Calendar.GridHeader>
              {(day) => (
                <Calendar.HeaderCell className="text-xs text-zinc-500">
                  {day}
                </Calendar.HeaderCell>
              )}
            </Calendar.GridHeader>
            <Calendar.GridBody>
              {(date) => (
                <Calendar.Cell
                  date={date}
                  className="rounded-lg text-sm data-[selected=true]:bg-white data-[selected=true]:text-[#141414] data-[hovered=true]:bg-white/10"
                />
              )}
            </Calendar.GridBody>
          </Calendar.Grid>
        </Calendar>
      </DatePicker.Popover>
    </DatePicker>
  );
}

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

export function NewApplicationModal() {
  const router = useRouter();
  const formId = useId();
  const { data: session } = authClient.useSession();

  // Modal open/close — isMounted keeps the portal in the DOM during the
  // close animation so it can play out before React removes the node.
  const [isOpen, setIsOpen]       = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const CLOSE_DURATION = 220; // ms — must match the longest is-close animation

  // Form field-gulo — ekta ekta plain state, kono object/curry nai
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

  // Body scroll lock
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  // Escape key
  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeModal();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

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
    setDateApplied(today(getLocalTimeZone()));
    setAdditionalDate(null);
    setAdditionalTime(null);
    setSubmitted(false);
    setErrorMessage("");
  }

  function openModal() {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setIsMounted(true);
    // Small rAF delay so the browser paints the element before the
    // is-open class fires — guarantees the animation always runs.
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

    // Required field: companyName, jobUrl, dateApplied
    if (!companyName.trim() || !jobUrl.trim() || !dateApplied) {
      return;
    }

    if (!session?.user) {
      setErrorMessage("You must be logged in to add an application.");
      return;
    }

    setSaving(true);

    try {
      // number("") === 0 hoye jai, tai khali string hole null pathai
      const toNumber = (value: string) =>
        value.trim() === "" ? null : Number(value);

      const payload: AddApplicationPayload = {
        userId: session?.user?.id,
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
        setErrorMessage(result?.error || "Something went wrong. Please try again.");
        return;
      }
      successToast("Application Saved");
      closeModal();
      router.refresh();
    } catch (error) {
      console.error("3. CATCH error:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Unexpected error happened.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      {/* Trigger button: sidebar-e ei button-e click korle modal khole */}
        <Button
          type="button"
          onClick={openModal}
          className="w-full mt-3 md:mt-6 flex h-10 items-center justify-center gap-2 rounded-xl bg-white text-sm font-semibold text-[#141414] transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414]"
        >
          <PlusIcon />
          <span>New application</span>
        </Button>

      {isMounted &&
        createPortal(
          <div className="fixed inset-0 z-1000">
            {/* backdrop */}
            <div
              aria-hidden="true"
              onClick={closeModal}
              className={`app-modal-backdrop absolute inset-0 bg-black/60 backdrop-blur-sm ${
                isClosing ? "is-close" : "is-open"
              }`}
            />

            {/* mobile: niche theke sheet, desktop: center-e card */}
            <div className="relative flex h-full items-end justify-center sm:items-center sm:p-4">
              <div
                role="dialog"
                aria-modal="true"
                aria-label="New application"
                className={`app-modal-sheet flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#141414] text-white shadow-2xl sm:max-h-[85vh] sm:max-w-2xl sm:rounded-2xl ${
                  isClosing ? "is-close" : "is-open"
                }`}
              >
                {/* header */}
                <div className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
                  <div>
                    <h2 className="text-lg font-semibold">New application</h2>
                    <p className="mt-0.5 text-sm text-zinc-400">
                      Track a job you have applied to.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={closeModal}
                    aria-label="Close"
                    className="shrink-0 rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                  >
                    <CloseIcon />
                  </button>
                </div>

                {/* body: shudhu ei part scroll hoy */}
                <div className="app-modal-scroll flex-1 overflow-y-auto px-5 py-4 sm:px-6">
                  {errorMessage && (
                    <p className="mb-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">
                      {errorMessage}
                    </p>
                  )}
                  <form
                    id={formId}
                    onSubmit={handleSubmit}
                    className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                  >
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

                    <div className="sm:col-span-2">
                      <TextInput
                        label="Applied via"
                        value={engagementWay}
                        onChange={setEngagementWay}
                        placeholder="LinkedIn, Wellfound, referral..."
                      />
                    </div>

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

                    <div className="sm:col-span-2">
                      <TextInput
                        label="Location"
                        value={location}
                        onChange={setLocation}
                        placeholder="Dhaka, Bangladesh"
                      />
                    </div>

                    <TextInput
                      label="Min salary"
                      type="number"
                      value={minSalary}
                      isDisabled={jobNature === "unpaid" || jobNature === "intern & unpaid"}
                      onChange={setMinSalary}
                      placeholder="40000"
                    />

                    <TextInput
                      label="Max salary"
                      type="number"
                      value={maxSalary}
                      isDisabled={jobNature === "unpaid" || jobNature === "intern & unpaid"}
                      onChange={setMaxSalary}
                      placeholder="60000"
                    />

                    <DropdownField
                      label="Currency"
                      placeholder="Select currency"
                      isDisabled={jobNature === "unpaid" || jobNature === "intern & unpaid"}
                      options={CURRENCY_OPTIONS}
                      value={currency}
                      onChange={setCurrency}
                    />

                    <DropdownField
                      label="Sallary Type"
                      placeholder="Select Type"
                      options={SALLARY_TYPE_OPTIONS}
                      value={sallaryType}
                      isDisabled={jobNature === "unpaid" || jobNature === "intern & unpaid"}
                      onChange={setSallarytype}
                    />

                    <div className="sm:col-span-2 flex flex-col gap-3 sm:flex-row sm:items-end">
                      <div className="flex-1">
                        <DateInput
                          label="Follow-up/Interview date"
                          isRequired={status === "interview"}
                          value={additionalDate}
                          onChange={setAdditionalDate}
                          minValue={dateApplied ?? undefined}
                        />
                      </div>

                      <TimeField
                        value={additionalTime}
                        onChange={setAdditionalTime}
                        className="flex flex-col gap-1.5 "
                      >
                        <Label className={labelClass}>Follow-up/Interview time</Label>
                        <TimeField.Group
                          className={`${triggerClass} justify-start gap-1 `}
                        >
                          <TimeField.Input >
                            {(segment) => (
                              <TimeField.Segment
                                segment={segment}
                                className="rounded px-0.5 focus:text-white outline-none focus:bg-white/15 "
                              />
                            )}
                          </TimeField.Input>
                        </TimeField.Group>
                      </TimeField>
                    </div>

                    <div className="sm:col-span-2">
                      <TextField
                        value={additionalNote}
                        onChange={setAdditionalNote}
                        className="flex flex-col gap-1.5"
                      >
                        <Label className={labelClass}>Extra info / notes</Label>
                        <TextArea
                          rows={3}
                          placeholder="Referral, recruiter contact, interview prep..."
                          className={inputClass}
                        />
                      </TextField>
                    </div>
                  </form>
                </div>

                {/* footer */}
                <div className="flex shrink-0 justify-end gap-2 border-t border-white/10 px-5 py-4 sm:px-6">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-xl px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-white/5"
                  >
                    Cancel
                  </button>
                  <Button
                    type="submit"
                    form={formId}
                    isDisabled={saving}
                    className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-[#141414] hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {saving && <Spinner />}
                    {saving ? "Saving..." : "Save application"}
                  </Button>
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
/* Tiny icons (no extra package needed)                                */
/* ------------------------------------------------------------------ */

function PlusIcon() {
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
