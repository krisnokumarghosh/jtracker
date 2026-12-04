// Applications table-er ekta faka row. Duita jaygay lage: applications/loading.tsx ar
// "Load more" chaple table-er niche. Column gulo ApplicationsView-er row-er sathe mile.
// animate-pulse ta je use kore she dey.

import type { Ref } from "react";

// tone alada prop, karon className-e ar ekta bg dile bg-white/8-i jite jay
function Bar({ className, tone = "bg-white/8" }: { className: string; tone?: string }) {
  return <div className={`max-w-full rounded-full ${tone} ${className}`} />;
}

// index: bar gulor width ektu kom-beshi hoy, jate shob row ek rokom na lage.
// keepColumns: table-e asol row thakle true. Tokhon faka row column-er width bodlay na,
// na hole load-er somoy column gulo dane bame nore.
export function ApplicationRowSkeleton({
  index,
  keepColumns = false,
  className = "",
  ref,
}: {
  index: number;
  keepColumns?: boolean;
  className?: string;
  ref?: Ref<HTMLTableRowElement>;
}) {
  const wide = [0, 2, 5, 7].includes(index % 8);

  return (
    <tr
      ref={ref}
      aria-hidden="true"
      className={`${keepColumns ? "[&>td>div]:[contain:inline-size]" : ""} ${className}`}
    >
      {/* Company + position; choto jaygay status ar date-o ekhanei */}
      <td className="py-4 pr-3 pl-4 sm:pl-6">
        <div className="flex h-5 items-center">
          <Bar className={`h-3.5 ${wide ? "w-40" : "w-28"}`} />
        </div>
        <div className="mt-0.5 flex h-5 items-center">
          <Bar tone="bg-white/5" className={`h-3 ${wide ? "w-28" : "w-36"}`} />
        </div>
        <div className="mt-2.5 flex items-center gap-2.5 @xl:hidden">
          <Bar className="h-5.5 w-20" />
          <Bar tone="bg-white/5" className="h-3 w-20" />
        </div>
      </td>

      {/* Status */}
      <td className="hidden px-3 py-4 @xl:table-cell">
        <div>
          <Bar className="h-5.5 w-20" />
        </div>
      </td>

      {/* Type */}
      <td className="hidden px-3 py-4 @2xl:table-cell">
        <div>
          <Bar className="h-3 w-16" />
        </div>
      </td>

      {/* Location */}
      <td className="hidden px-3 py-4 @4xl:table-cell">
        <div>
          <Bar className={`h-3 ${wide ? "w-28" : "w-20"}`} />
        </div>
      </td>

      {/* Salary */}
      <td className="hidden px-3 py-4 @5xl:table-cell">
        <div>
          <Bar className="h-3 w-28" />
        </div>
      </td>

      {/* Applied */}
      <td className="hidden px-3 py-4 @xl:table-cell">
        <div>
          <Bar className="h-3 w-20" />
        </div>
      </td>

      {/* Actions */}
      <td className="w-px pt-2 pr-2 pl-1 align-top sm:pr-4 @xl:py-4 @xl:align-middle">
        <div className="flex justify-end">
          <div className="flex h-9 w-9 items-center justify-center">
            <Bar className="h-4 w-4" />
          </div>
          <div className="flex h-9 w-9 items-center justify-center">
            <Bar className="h-4 w-4" />
          </div>
        </div>
      </td>
    </tr>
  );
}
