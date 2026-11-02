// File: src/app/(dash)/dashboard/settings/loading.tsx

function Skeleton({ className }: { className?: string }) {
    return (
        <div className={`animate-pulse rounded-lg bg-white/8 ${className ?? ""}`} />
    );
}

// Card wrapper — full-width, same as cardClass in ClaudeIntegration
function Card({ children }: { children: React.ReactNode }) {
    return (
        <section className="relative w-full overflow-hidden rounded-2xl border border-white/10 bg-white/3 p-6">
            {children}
        </section>
    );
}

// Header row: icon tile + title/desc + status chip
function CardHeaderSkeleton() {
    return (
        <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
                <Skeleton className="size-11 shrink-0 rounded-xl" />
                <div className="space-y-2 pt-1">
                    <Skeleton className="h-4 w-36 rounded-md" />
                    <Skeleton className="h-3 w-64 rounded-md" />
                </div>
            </div>
            <Skeleton className="h-6 w-28 rounded-full" />
        </div>
    );
}

// Numbered step row with connector line
function StepSkeleton({ isLast = false, children }: { isLast?: boolean; children: React.ReactNode }) {
    return (
        <li className="flex gap-3.5">
            <div className="flex flex-col items-center">
                <Skeleton className="size-6 shrink-0 rounded-full" />
                {!isLast && <div className="my-1 w-px flex-1 bg-white/10" />}
            </div>
            <div className={`min-w-0 flex-1 ${isLast ? "" : "pb-5"}`}>
                {children}
            </div>
        </li>
    );
}

// ── Claude card ──────────────────────────────────────────────────────────────
function ClaudeCardSkeleton() {
    return (
        <Card>
            <CardHeaderSkeleton />

            {/* 3 steps */}
            <ol className="mt-7">
                <StepSkeleton>
                    <Skeleton className="h-3.5 w-44 rounded-md" />
                    <Skeleton className="mt-2 h-3 w-56 rounded-md" />
                </StepSkeleton>
                <StepSkeleton>
                    <Skeleton className="h-3.5 w-36 rounded-md" />
                    <Skeleton className="mt-2 h-3 w-64 rounded-md" />
                </StepSkeleton>
                <StepSkeleton isLast>
                    <Skeleton className="h-3.5 w-32 rounded-md" />
                    <Skeleton className="mt-2 h-3 w-52 rounded-md" />
                </StepSkeleton>
            </ol>

            {/* Action buttons */}
            <div className="mt-6 flex gap-2.5 border-t border-white/10 pt-5">
                <Skeleton className="h-9 w-36 rounded-xl" />
            </div>
        </Card>
    );
}

// ── Google Sheet card ────────────────────────────────────────────────────────
function SheetCardSkeleton() {
    return (
        <Card>
            <CardHeaderSkeleton />

            {/* 3 steps */}
            <ol className="mt-7">
                {/* Step 1: share with robot email */}
                <StepSkeleton>
                    <Skeleton className="h-3.5 w-52 rounded-md" />
                    <Skeleton className="mt-2 h-3 w-60 rounded-md" />
                    {/* email copy row */}
                    <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-white/10 bg-[#0f0f0f] py-1.5 pl-3 pr-1.5">
                        <Skeleton className="h-3 flex-1 rounded-md" />
                        <Skeleton className="size-7 shrink-0 rounded-md" />
                    </div>
                </StepSkeleton>

                {/* Step 2: column order / pattern editor */}
                <StepSkeleton>
                    <Skeleton className="h-3.5 w-40 rounded-md" />
                    <Skeleton className="mt-2 h-3 w-60 rounded-md" />
                    {/* textarea placeholder */}
                    <Skeleton className="mt-3 h-16 w-full rounded-xl" />
                </StepSkeleton>

                {/* Step 3: sheet URL + tab + button */}
                <StepSkeleton isLast>
                    <Skeleton className="h-3.5 w-48 rounded-md" />
                    <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_9rem]">
                        <Skeleton className="h-10 rounded-xl" />
                        <Skeleton className="h-10 rounded-xl" />
                    </div>
                    <Skeleton className="mt-4 h-9 w-36 rounded-xl" />
                </StepSkeleton>
            </ol>
        </Card>
    );
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default function SettingsLoading() {
    return (
        <div className="px-4 pb-24 pt-6 sm:px-6 sm:pb-10 sm:pt-10 lg:px-8">
            {/* Page heading */}
            <div className="mb-6">
                <Skeleton className="h-7 w-24 rounded-md" />
                <Skeleton className="mt-2 h-4 w-72 rounded-md" />
            </div>

            {/* Full-width stacked cards — matches flex flex-col gap-10 */}
            <div className="flex flex-col items-start gap-10">
                <ClaudeCardSkeleton />
                <SheetCardSkeleton />
            </div>
        </div>
    );
}
