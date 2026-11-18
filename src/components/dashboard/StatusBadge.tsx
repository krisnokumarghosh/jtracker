// File: src/components/dashboard/StatusBadge.tsx
// Reusable status badge component with consistent status colors and optional dot indicator.

import { getStatusColors } from "@/lib/utils/formatters";

type StatusBadgeProps = {
  status?: string | null;
  withDot?: boolean;
  className?: string;
};

export function StatusBadge({
  status,
  withDot = false,
  className = "",
}: StatusBadgeProps) {
  const displayStatus = status || "applied";
  const { dot, badge } = getStatusColors(displayStatus);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${badge} ${className}`}
    >
      {withDot && <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />}
      {displayStatus}
    </span>
  );
}

export default StatusBadge;

