// File: src/lib/constants/applicationOptions.ts
// Dropdown option gulo ekhane EKBAR likha thakbe.
// Form (NewApplicationModal), ApplicationsView ar MCP, tinta-i ekhan theke import korbe.
// Tahole kono option bodlale shob jaygay ekshathe bodlay, MCP purono thake na.
//
// `as const` mane list ta fixed. Eta zod-er enum-er jonno dorkar.

export const STATUS_OPTIONS = [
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
] as const;

// NOTE: Boro/choto hater akkhor (Unpaid, Full-time) hubohu form-er moto rakhlam,
// karon database-e ei text-i save hoy. Lowercase korle form, ei file, ar
// purono data, tinta-i milate hobe.
export const JOB_NATURE_OPTIONS = [
  "full-time",
  "part-time",
  "internship",
  "intern & flexible",
  "intern & Unpaid",
  "intern & Full-time",
  "unpaid",
  "contractual",
] as const;

export const JOB_TYPE_OPTIONS = ["remote", "on-site", "hybrid"] as const;

export const CURRENCY_OPTIONS = ["BDT", "USD", "EUR", "GBP", "INR"] as const;

export const SALLARY_TYPE_OPTIONS = [
  "Annual",
  "Monthly",
  "Hourly",
  "Project-Based",
  "Unpaid",
] as const;

// Job nature "unpaid" ba "intern & Unpaid" hole true.
// Boro/choto hater akkhor-er upor nirbhor kore na, tai "intern & Unpaid" o dhora porbe.
export function isUnpaid(jobNature?: string | null) {
  return !!jobNature && jobNature.toLowerCase().includes("unpaid");
}
