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

export const labelClass = "text-xs font-medium text-zinc-400 mb-1.5";
export const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-zinc-500 outline-none transition-colors  focus:ring-white/70";
export const triggerClass =
  "flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none transition-colors focus:border-white/30";
export const popoverClass =
  "rounded-xl border border-white/10 bg-[#1c1c1c] p-1.5 text-sm text-white shadow-2xl";
export const itemClass =
  "cursor-pointer rounded-lg px-3 py-2 capitalize text-zinc-300 transition-colors hover:bg-white/10 hover:text-white data-[selected=true]:bg-white/15 data-[selected=true]:text-white";
export const errorClass = "mt-1 text-xs text-red-400";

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
      <Label className={labelClass}>
        {label} {isRequired && <span className="text-red-400">*</span>}
      </Label>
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
      <Label className={labelClass}>
        {label} {isRequired && <span className="text-red-400">*</span>}
      </Label>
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
      className={className}
    >
      <div className="flex flex-col">
        <Label className={labelClass}>
          {label} {isRequired && <span className="text-red-400">*</span>}
        </Label>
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
            <TimeField.Segment
              segment={segment}
              className="rounded px-0.5 outline-none focus:bg-white/15 focus:text-white"
            />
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
        className={`${inputClass} resize-none`}
      />
    </TextField>
  );
}
