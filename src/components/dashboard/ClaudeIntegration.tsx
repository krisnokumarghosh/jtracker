// File: src/components/dashboard/ClaudeIntegration.tsx
"use client";

import { useState } from "react";
import { Button, Chip } from "@heroui/react";
import {
    generateMcpUrl,
    revokeMcpUrl,
    connectSheet,
    disconnectSheet,
} from "@/lib/actions/mcp";
import { errorToast, successToast } from "@/lib/toasts";
import { BsClaude } from "react-icons/bs";

type SheetInfo = { sheetId: string; sheetTab: string };

// Sheet-er prothom row-e ei heading gulo thakte hobe (A theke K), ei order-e

/* ------------------------------------------------------------------ */
/* Shared styles                                                       */
/* ------------------------------------------------------------------ */

const cardClass =
    "relative overflow-hidden rounded-2xl border border-white/10 bg-white/3 p-6";
const labelClass = "text-xs font-medium text-zinc-400";
const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#161616] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors focus:border-white/30";

// Tomar app-er primary button-er moto (shada background, kalo text)
const primaryBtn =
    "rounded-xl bg-white px-4 font-semibold text-[#141414] hover:bg-zinc-200";
// Halka secondary button
const softBtn =
    "rounded-xl border border-white/10 bg-white/5 px-4 font-medium text-zinc-200 hover:bg-white/10";

/* ------------------------------------------------------------------ */
/* Tiny icons (extra package lage na)                                  */
/* ------------------------------------------------------------------ */

function Icon({ children }: { children: React.ReactNode }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4 shrink-0"
            aria-hidden="true"
        >
            {children}
        </svg>
    );
}

const CopyIcon = () => (
    <Icon>
        <rect x="9" y="9" width="11" height="11" rx="2" />
        <path d="M5 15V6a2 2 0 0 1 2-2h9" />
    </Icon>
);

const CheckIcon = () => (
    <Icon>
        <path d="M5 12.5l4.5 4.5L19 7.5" />
    </Icon>
);

const InfoIcon = () => (
    <Icon>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5M12 8h.01" />
    </Icon>
);

const PlugIcon = () => (
    <Icon>
        <path d="M9 7V3M15 7V3M7 7h10v4a5 5 0 0 1-10 0V7zM12 16v5" />
    </Icon>
);

const SparkIcon = () => (
    <Icon>
        <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18" />
    </Icon>
);

const SheetIcon = () => (
    <Icon>
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M4 9h16M4 15h16M10 9v12" />
    </Icon>
);

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

// "Connected" / "Not connected" badge, HeroUI Chip diye
function StatusChip({ connected }: { connected: boolean }) {
    return (
        <Chip size="sm" className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${connected ? "bg-white/20 text-white border-white/40" : "bg-white/5 text-zinc-400 border-white/10"}`}>
            <span className="size-1.5 rounded-full bg-current" />
            {connected ? "Connected" : "Not connected"}
        </Chip>
    );
}

// Card-er upor-er ongsho: icon, title, description, status
function CardHeader({
    icon,
    tileClass,
    title,
    description,
    connected,
    badge,
}: {
    icon: React.ReactNode;
    tileClass: string;
    title: string;
    description: string;
    connected: boolean;
    badge?: string;
}) {
    return (
        <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
                <div
                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl border ${tileClass}`}
                >
                    <span className="[&>svg]:size-5">{icon}</span>
                </div>
                <div>
                    <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                        {title}
                        {badge && (
                            <Chip size="sm" variant="tertiary" className="text-zinc-400">
                                {badge}
                            </Chip>
                        )}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                        {description}
                    </p>
                </div>
            </div>
            <StatusChip connected={connected} />
        </div>
    );
}

// Numbered step, majhkhane line diye jora
function Step({
    n,
    title,
    isLast = false,
    children,
}: {
    n: number;
    title: string;
    isLast?: boolean;
    children?: React.ReactNode;
}) {
    return (
        <li className="flex gap-3.5">
            <div className="flex flex-col items-center">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[11px] font-semibold text-zinc-200">
                    {n}
                </span>
                {!isLast && <span className="my-1 w-px flex-1 bg-white/10" />}
            </div>
            <div className={`min-w-0 flex-1 ${isLast ? "" : "pb-5"}`}>
                <p className="text-sm font-medium text-zinc-100">{title}</p>
                <div className="mt-1 text-xs leading-relaxed text-zinc-400">
                    {children}
                </div>
            </div>
        </li>
    );
}


/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

export function ClaudeIntegration({
    initialHasToken,
    initialSheet,
    serviceAccountEmail,
}: {
    initialHasToken: boolean;
    initialSheet: SheetInfo | null;
    serviceAccountEmail: string;
}) {
    // Claude connection state
    const [hasToken, setHasToken] = useState(initialHasToken);
    const [url, setUrl] = useState<string | null>(null); // shudhu notun banale-i dekha jay
    const [isWorking, setIsWorking] = useState(false);
    const [copied, setCopied] = useState(false);

    // Google Sheet state
    const [sheet, setSheet] = useState<SheetInfo | null>(initialSheet);
    const [sheetInput, setSheetInput] = useState("");
    const [tabInput, setTabInput] = useState("Sheet1");
    const [isSheetWorking, setIsSheetWorking] = useState(false);

    // Clipboard-e copy kore, 2 second por "Copied" abar "Copy" kore dey
    async function copyText(text: string, setFlag: (v: boolean) => void) {
        try {
            await navigator.clipboard.writeText(text);
            setFlag(true);
            setTimeout(() => setFlag(false), 2000);
        } catch {
            errorToast("Could not copy. Please copy it manually.");
        }
    }

    /* ---------------------------------------------------------- */
    /* Claude connection                                           */
    /* ---------------------------------------------------------- */
    async function handleGenerate() {
        // Notun URL banale purono ta kaj korbe na, tai age jiggesh kori
        if (hasToken && !window.confirm("Your old URL will stop working. Continue?")) {
            return;
        }

        setIsWorking(true);
        try {
            const res = await generateMcpUrl();
            if (res.success) {
                setUrl(res.url);
                setHasToken(true);
                setCopied(false);
            } else {
                errorToast(res.error);
            }
        } catch {
            errorToast("Something went wrong. Please try again.");
        } finally {
            setIsWorking(false); // error holeo button jeno atke na thake
        }
    }

    async function handleRevoke() {
        if (!window.confirm("Disconnect Claude? The URL will stop working.")) return;

        setIsWorking(true);
        try {
            const res = await revokeMcpUrl();
            if (res.success) {
                setUrl(null);
                setHasToken(false);
                successToast("Claude disconnected");
            } else {
                errorToast(res.error);
            }
        } catch {
            errorToast("Something went wrong. Please try again.");
        } finally {
            setIsWorking(false);
        }
    }

    /* ---------------------------------------------------------- */
    /* Google Sheet (optional)                                     */
    /* ---------------------------------------------------------- */
    async function handleConnectSheet() {
        setIsSheetWorking(true);
        try {
            const res = await connectSheet(sheetInput, tabInput);
            if (res.success) {
                setSheet({ sheetId: res.sheetId, sheetTab: res.sheetTab });
                setSheetInput("");
                successToast("Google Sheet connected");
            } else {
                errorToast(res.error);
            }
        } catch {
            errorToast("Something went wrong. Please try again.");
        } finally {
            setIsSheetWorking(false);
        }
    }

    async function handleDisconnectSheet() {
        setIsSheetWorking(true);
        try {
            const res = await disconnectSheet();
            if (res.success) {
                setSheet(null);
                successToast("Google Sheet disconnected");
            } else {
                errorToast(res.error);
            }
        } catch {
            errorToast("Something went wrong. Please try again.");
        } finally {
            setIsSheetWorking(false);
        }
    }

    return (
        <div className="grid items-start gap-6 lg:grid-cols-2">
            {/* ================= Claude connection ================= */}
            <section className={cardClass}>

                <div className="relative">
                    <CardHeader
                        icon={<BsClaude />}
                        tileClass="border-[#D97757]/40 bg-[#D97757]/15 text-[#D97757]"
                        title="Claude connection"
                        description="Share a job link in Claude and it saves the job to your tracker automatically."
                        connected={hasToken}
                    />

                    {/* Steps */}
                    <ol className="mt-7">
                        <Step n={1} title="Create your private URL">
                            Click <span className="text-zinc-200">Connect Claude</span> below.
                            The URL is unique to you and is shown only once.
                        </Step>
                        <Step n={2} title="Add it to Claude">
                            In Claude, open{" "}
                            <span className="text-zinc-200">
                                Customize → Connectors → Add custom connector
                            </span>{" "}
                            and paste the URL.
                        </Step>
                        <Step n={3} title="Send a job link" isLast>
                            Turn the connector on in a chat and share any job link. Claude
                            reads the job and adds it for you.
                        </Step>
                    </ol>

                    {/* Notun banano URL (ekbar-i dekha jay) */}
                    {url && (
                        <div className="mt-6 rounded-xl border border-[#D97757]/30 bg-[#D97757]/8 p-4">
                            <div className="flex items-center gap-2 text-xs font-medium text-[#D97757]">
                                <InfoIcon />
                                Copy this URL now. For your safety, it will not be shown again.
                            </div>
                            <div className="mt-3 flex items-stretch gap-2">
                                <input
                                    readOnly
                                    value={url}
                                    onFocus={(e) => e.currentTarget.select()}
                                    aria-label="Your private Claude connection URL"
                                    className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#0f0f0f] px-3.5 py-2.5 font-mono text-xs text-zinc-200 outline-none"
                                />
                                <Button
                                    variant="primary"
                                    onPress={() => url && copyText(url, setCopied)}
                                    className={primaryBtn}
                                >
                                    {copied ? <CheckIcon /> : <CopyIcon />}
                                    {copied ? "Copied" : "Copy"}
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Buttons */}
                    <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-5">
                        <Button
                            variant="primary"
                            onPress={handleGenerate}
                            isPending={isWorking}
                            className={primaryBtn}
                        >
                            <PlugIcon />
                            {hasToken ? "Generate new URL" : "Connect Claude"}
                        </Button>
                        {hasToken && (
                            <Button
                                variant="tertiary"
                                onPress={handleRevoke}
                                isDisabled={isWorking}
                                className={`${softBtn} hover:border-rose-400/30 hover:bg-rose-400/10 hover:text-rose-300`}
                            >
                                Disconnect
                            </Button>
                        )}
                    </div>
                </div>
            </section>

            {/* ================= Google Sheet (optional) ================= */}
            {serviceAccountEmail && (
                <section className={cardClass}>

                    <div className="relative">
                        <CardHeader
                            icon={<SheetIcon />}
                            tileClass="border-[#F7E78F]/30 bg-[#F7E78F]/10 text-[#F7E78F]"
                            title="Google Sheet"
                            badge="(Optional)"
                            description="Also add every saved job as a new row in your own Google Sheet."
                            connected={!!sheet}
                        />

                        {sheet ? (
                            /* ---------- Connected ---------- */
                            <div className="mt-7 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#161616] p-4">
                                <div className="flex min-w-0 items-center gap-3">
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-zinc-300">
                                        <SheetIcon />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-zinc-100">
                                            New jobs are added to your sheet
                                        </p>
                                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                            <Chip size="sm" variant="tertiary">
                                                Tab: {sheet.sheetTab}
                                            </Chip>
                                            <span className="truncate font-mono text-[11px] text-zinc-500">
                                                {sheet.sheetId.slice(0, 10)}…
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <Button
                                    size="sm"
                                    variant="tertiary"
                                    onPress={handleDisconnectSheet}
                                    isPending={isSheetWorking}
                                    className={`${softBtn} shrink-0 hover:border-rose-400/30 hover:bg-rose-400/10 hover:text-rose-300`}
                                >
                                    Disconnect
                                </Button>
                            </div>
                        ) : (
                            /* ---------- Not connected: 3 step ---------- */
                            <ol className="mt-7">




                                <Step n={1} title="Paste your sheet link and connect" isLast>
                                    <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_9rem]">
                                        <div className="space-y-1.5">
                                            <label className={labelClass} htmlFor="sheet-url">
                                                Sheet URL or ID
                                            </label>
                                            <input
                                                id="sheet-url"
                                                value={sheetInput}
                                                onChange={(e) => setSheetInput(e.target.value)}
                                                placeholder="https://docs.google.com/spreadsheets/d/..."
                                                className={inputClass}
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className={labelClass} htmlFor="sheet-tab">
                                                Tab name
                                            </label>
                                            <input
                                                id="sheet-tab"
                                                value={tabInput}
                                                onChange={(e) => setTabInput(e.target.value)}
                                                placeholder="Sheet1"
                                                className={inputClass}
                                            />
                                        </div>
                                    </div>

                                    <Button
                                        variant="primary"
                                        onPress={handleConnectSheet}
                                        isPending={isSheetWorking}
                                        isDisabled={!sheetInput.trim()}
                                        className={`${primaryBtn} mt-4`}
                                    >
                                        {isSheetWorking ? "Checking sheet..." : "Connect sheet"}
                                    </Button>
                                </Step>
                            </ol>
                        )}
                    </div>
                </section>
            )}
        </div>
    );
}