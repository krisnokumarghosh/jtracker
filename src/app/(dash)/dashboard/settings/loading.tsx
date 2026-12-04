// File: src/app/(dash)/dashboard/settings/loading.tsx
// Layout ta settings/page.tsx ar ClaudeIntegration-er sathe mile (same panel, same
// @container breakpoint), tai data ashle page lafay na.
import { PageHeaderSkeleton } from "@/components/dashboard/PageHeader";

// tone alada prop, karon className-e ar ekta bg dile bg-white/8-i jite jay
function Bar({ className, tone = "bg-white/8" }: { className: string; tone?: string }) {
    return <div className={`rounded-full ${tone} ${className}`} />;
}

// Ekta gol field-er jayga
function Field({ className = "" }: { className?: string }) {
    return <div className={`h-11 rounded-full border border-white/8 bg-white/4 ${className}`} />;
}

function Section({ className = "", children }: { className?: string; children: React.ReactNode }) {
    return (
        <section className={`min-w-0 px-4 py-6 sm:px-6 ${className}`}>
            <div className="flex items-start gap-3.5">
                <Bar className="size-11 shrink-0" />
                <div className="min-w-0 flex-1">
                    <div className="flex h-6 items-center justify-between gap-3">
                        <Bar className="h-4 w-36" />
                        <Bar className="h-5.5 w-28" />
                    </div>
                    <div className="mt-0.5 flex h-5 items-center">
                        <Bar tone="bg-white/5" className="h-3 w-64 max-w-full" />
                    </div>
                </div>
            </div>
            {children}
        </section>
    );
}

function Step({ title, children }: { title: string; children?: React.ReactNode }) {
    return (
        <li className="flex gap-3.5">
            <Bar className="size-6 shrink-0" />
            <div className="min-w-0 flex-1">
                <div className="flex h-6 items-center">
                    <Bar className={`h-3.5 ${title}`} />
                </div>
                <div className="mt-0.5 flex h-5 items-center">
                    <Bar tone="bg-white/5" className="h-3 w-60 max-w-full" />
                </div>
                {children}
            </div>
        </li>
    );
}

export default function SettingsLoading() {
    return (
        <div
            className="animate-pulse px-4 pt-6 pb-24 sm:px-6 md:py-3 lg:px-8"
            aria-busy="true"
            aria-label="Loading settings"
        >
            <div className="@container flex flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#1C1C1C] md:[@media(min-height:40rem)]:h-[calc(100dvh-1.5rem)]">
                <PageHeaderSkeleton />

                <div className="min-h-0 flex-1 overflow-hidden border-t border-white/6 @4xl:grid @4xl:grid-cols-2">
                    {/* Claude connection */}
                    <Section>
                        <ol className="mt-6 space-y-5">
                            <Step title="w-44" />
                            <Step title="w-32" />
                            <Step title="w-28" />
                        </ol>
                        <Bar className="mt-6 h-10 w-40" />
                    </Section>

                    {/* Google Sheet */}
                    <Section className="border-t border-white/6 @4xl:border-t-0 @4xl:border-l">
                        <ol className="mt-6 space-y-5">
                            <Step title="w-52">
                                <Field className="mt-3" />
                            </Step>
                            <Step title="w-40">
                                <div className="mt-3 h-18 rounded-3xl border border-white/8 bg-white/4" />
                            </Step>
                            <Step title="w-28">
                                <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_9rem]">
                                    <Field />
                                    <Field />
                                </div>
                            </Step>
                        </ol>
                        <Bar className="mt-6 h-10 w-36" />
                    </Section>
                </div>
            </div>
        </div>
    );
}
