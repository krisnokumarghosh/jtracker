// File: src/lib/utils/ApplicationInputs.tsx
"use client";

import {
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
import type { DateValue, Time } from "@internationalized/date";

/* ------------------------------------------------------------------ */
/* Shared Styles / Design Tokens                                       */
/* ------------------------------------------------------------------ */

// Pill fields share one surface: soft fill, hairline border, calm focus ring.
const fieldSurface =
  "h-11 w-full rounded-full border border-white/[0.08] bg-white/[0.04] px-4 text-sm text-white outline-none transition-[border-color,background-color,box-shadow] duration-150 hover:bg-white/[0.06]";
const fieldFocus =
  "focus-visible:border-white/40 focus-visible:bg-white/[0.06] focus-visible:ring-4 focus-visible:ring-white/10 focus-within:border-white/40 focus-within:bg-white/[0.06] focus-within:ring-4 focus-within:ring-white/10";

export const labelClass = "mb-2 pl-4 text-[13px] font-medium text-zinc-400";
export const inputClass = `${fieldSurface} ${fieldFocus} placeholder:text-zinc-600 disabled:cursor-not-allowed`;
export const triggerClass = `flex items-center justify-between ${fieldSurface} ${fieldFocus}`;
// A multi-line box can't be fully round (it turns into an oval), so it gets a large radius instead.
export const textareaClass =
  "w-full resize-none rounded-3xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm leading-relaxed text-white outline-none transition-[border-color,background-color,box-shadow] duration-150 placeholder:text-zinc-600 hover:bg-white/[0.06] focus-visible:border-white/40 focus-visible:bg-white/[0.06] focus-visible:ring-4 focus-visible:ring-white/10";
export const popoverClass =
  "rounded-2xl border border-white/10 bg-[#1c1c1c] p-1.5 text-sm text-white shadow-2xl";
export const itemClass =
  "cursor-pointer rounded-xl px-3.5 py-2 capitalize text-zinc-300 transition-colors hover:bg-white/10 hover:text-white data-[selected=true]:bg-white/15 data-[selected=true]:text-white";
export const errorClass = "mt-1.5 pl-4 text-xs text-red-400";

const segmentClass =
  "rounded-md px-0.5 outline-none focus:bg-white/15 focus:text-white";

// Required fields: HeroUI's Label draws the "*" itself, so don't add one by hand.
// DateInput passes isRequired to its Label because a wrapper div sits in between.

/* ------------------------------------------------------------------ */
/* 1. TextInput                                                        */
/* ------------------------------------------------------------------ */

export function TextInput({
  label,
  isRequired,
  isDisabled,
  type = "text",
  value,
  onChange,
  className,
  inputClassName,
  placeholder,
}: {
  label: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  className?: string;
  inputClassName?: string;
  placeholder?: string;
}) {
  return (
    <TextField
      isRequired={isRequired}
      value={value}
      onChange={onChange}
      className={`flex flex-col ${className ?? ""}`}
      isDisabled={isDisabled}
    >
      <Label className={labelClass}>{label}</Label>
      <Input
        type={type}
        placeholder={placeholder}
        className={inputClassName ? `${inputClass} ${inputClassName}` : inputClass}
      />
      <FieldError className={errorClass} />
    </TextField>
  );
}

/* ------------------------------------------------------------------ */
/* 2. DropdownField                                                    */
/* ------------------------------------------------------------------ */

export function DropdownField({
  label,
  placeholder,
  isDisabled,
  isRequired,
  options,
  value,
  onChange,
  className,
}: {
  label: string;
  placeholder: string;
  isDisabled?: boolean;
  isRequired?: boolean;
  options: readonly string[] | string[];
  value: string | null;
  onChange: (v: string | null) => void;
  className?: string;
}) {
  return (
    <Select
      placeholder={placeholder}
      value={value}
      onChange={(v: Key | Key[] | null) => onChange((v as string) ?? null)}
      className={`flex flex-col ${className ?? ""}`}
      isDisabled={isDisabled}
      isRequired={isRequired}
    >
      <Label className={labelClass}>{label}</Label>
      <Select.Trigger className={`${triggerClass} cursor-pointer`}>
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

/* ------------------------------------------------------------------ */
/* 3. DateInput                                                        */
/* ------------------------------------------------------------------ */

export function DateInput({
  label,
  isRequired,
  value,
  onChange,
  minValue,
  className,
}: {
  label: string;
  isRequired?: boolean;
  value: DateValue | null;
  onChange: (v: DateValue | null) => void;
  minValue?: DateValue;
  className?: string;
}) {
  return (
    <DatePicker
      value={value}
      onChange={onChange}
      minValue={minValue}
      isRequired={isRequired}
      className={`flex w-full ${className ?? ""}`}
    >
      <div className="flex flex-col gap-1">
        <Label isRequired={isRequired} className={labelClass}>
          {label}
        </Label>
        <DateField.Group className={`${triggerClass} justify-start gap-1`}>
          <DateField.Input>
            {(segment) => (
              <DateField.Segment segment={segment} className={segmentClass} />
            )}
          </DateField.Input>
          <DateField.Suffix className="ml-auto">
            <DatePicker.Trigger className="rounded-full p-1 text-zinc-500 transition-colors hover:text-zinc-200">
              <DatePicker.TriggerIndicator />
            </DatePicker.Trigger>
          </DateField.Suffix>
        </DateField.Group>
      </div>
      <DatePicker.Popover className={`${popoverClass} p-3`}>
        <Calendar aria-label={label}>
          <Calendar.Header className="mb-2 flex items-center justify-between px-1">
            <Calendar.NavButton
              slot="previous"
              className="rounded-full p-1.5 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
            />
            <Calendar.YearPickerTrigger className="flex items-center gap-1 text-sm font-medium text-zinc-200 transition-colors hover:text-white">
              <Calendar.YearPickerTriggerHeading />
              <Calendar.YearPickerTriggerIndicator />
            </Calendar.YearPickerTrigger>
            <Calendar.NavButton
              slot="next"
              className="rounded-full p-1.5 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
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
                  className="rounded-full text-sm text-zinc-300 transition-colors hover:bg-white/10 hover:text-white data-[selected=true]:bg-white data-[selected=true]:text-[#141414]"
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
/* 4. TimeInput                                                        */
/* ------------------------------------------------------------------ */

export function TimeInput({
  label,
  value,
  onChange,
  className,
  isDisabled,
}: {
  label: string;
  value: Time | null;
  onChange: (v: Time | null) => void;
  className?: string;
  isDisabled?: boolean;
}) {
  return (
    <TimeField
      value={value}
      onChange={onChange}
      className={`flex flex-col ${className ?? ""}`}
      isDisabled={isDisabled}
    >
      <Label className={labelClass}>{label}</Label>
      <TimeField.Group className={`${triggerClass} justify-start gap-1`}>
        <TimeField.Input>
          {(segment) => (
            <TimeField.Segment segment={segment} className={segmentClass} />
          )}
        </TimeField.Input>
      </TimeField.Group>
    </TimeField>
  );
}

/* ------------------------------------------------------------------ */
/* 5. TextAreaInput                                                    */
/* ------------------------------------------------------------------ */

export function TextAreaInput({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
  className,
  isDisabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  className?: string;
  isDisabled?: boolean;
}) {
  return (
    <TextField
      value={value}
      onChange={onChange}
      className={`flex flex-col ${className ?? ""}`}
      isDisabled={isDisabled}
    >
      <Label className={labelClass}>{label}</Label>
      <TextArea
        rows={rows}
        placeholder={placeholder}
        className={textareaClass}
      />
    </TextField>
  );
}