// File: src/components/dashboard/ClaudeIntegration.tsx
"use client";

import { useState } from "react";
import { Button } from "@heroui/react";
import {
    generateMcpUrl,
    revokeMcpUrl,
    connectSheet,
    changeSheetPattern,
    disconnectSheet,
} from "@/lib/actions/mcp";
import {
    FIELD_LABELS,
    DEFAULT_PATTERN_TEXT,
    isPatternValid,
    parsePattern,
    patternToText,
    SheetColumn,
} from "@/lib/constants/sheetColumns";
import { errorToast, successToast } from "@/lib/toasts";
import { TextInput, inputClass, textareaClass } from "@/lib/utils/ApplicationInputs";
import { BsClaude } from "react-icons/bs";
import { ConfirmModal } from "./ConfirmModal";
import { Spinner } from "./Spinner";

type SheetInfo = {
    sheetId: string;
    sheetTab: string;
    sheetPattern: SheetColumn[];
};

/* ------------------------------------------------------------------ */
/* Shared styles                                                       */
/* ------------------------------------------------------------------ */

// Field gulo ApplicationInputs theke ashe, ar button gulo Applications page-er moto,
// tai puro dashboard-e ekoi rong.
const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40";
const primaryBtn =
    "h-10 rounded-full bg-white px-5 text-sm font-semibold text-[#141414] hover:bg-zinc-200";
const softBtn =
    "h-10 rounded-full bg-white/6 px-5 text-sm font-medium text-zinc-200 hover:bg-white/10 hover:text-white";
// Cancel-er moto kom joruri button
const quietBtn =
    "h-10 rounded-full bg-transparent px-4 text-sm font-medium text-zinc-400 hover:bg-white/5 hover:text-white";
const disconnectBtn =
    "h-10 rounded-full bg-transparent px-4 text-sm font-medium text-zinc-400 hover:bg-rose-500/10 hover:text-rose-400";

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

function SheetIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <rect x="4" y="3" width="16" height="18" rx="2" />
            <path d="M4 9h16M4 15h16M10 9v12" />
        </svg>
    );
}

// StatusBadge-er moto shape. Connected-er shobuj ta "working" status-er rong.
function ConnectionBadge({ connected }: { connected: boolean }) {
    return (
        <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                connected
                    ? "border-[#86E3A0]/30 bg-[#86E3A0]/10 text-[#86E3A0]"
                    : "border-white/10 bg-white/5 text-zinc-400"
            }`}
        >
            <span className="size-1.5 rounded-full bg-current" />
            {connected ? "Connected" : "Not connected"}
        </span>
    );
}

// Panel-er ekta ongsho: icon, title, status, tarpor content
function Section({
    icon,
    iconColor,
    title,
    description,
    connected,
    className = "",
    children,
}: {
    icon: React.ReactNode;
    iconColor: string;
    title: string;
    description: string;
    connected: boolean;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <section className={`min-w-0 px-4 py-6 sm:px-6 ${className}`}>
            <div className="flex items-start gap-3.5">
                <span
                    className={`flex size-11 shrink-0 items-center justify-center rounded-full bg-white/6 [&>svg]:size-5 ${iconColor}`}
                >
                    {icon}
                </span>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                        <h2 className="text-base font-semibold tracking-tight text-white">{title}</h2>
                        <ConnectionBadge connected={connected} />
                    </div>
                    <p className="mt-0.5 text-[13px] text-pretty text-zinc-500">{description}</p>
                </div>
            </div>
            {children}
        </section>
    );
}

function Step({
    n,
    title,
    children,
}: {
    n: number;
    title: string;
    children?: React.ReactNode;
}) {
    return (
        <li className="flex gap-3.5">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/8 text-xs font-medium text-zinc-300">
                {n}
            </span>
            <div className="min-w-0 flex-1">
                <p className="text-sm leading-6 font-medium text-white">{title}</p>
                <div className="mt-0.5 text-[13px] leading-relaxed text-zinc-400">{children}</div>
            </div>
        </li>
    );
}

// Shudhu copy korar field, button ta vitore (Applications-er search-er moto)
function CopyField({
    label,
    value,
    highlight = false,
}: {
    label: string;
    value: string;
    highlight?: boolean;
}) {
    const [copied, setCopied] = useState(false);

    // Clipboard-e copy kore, 2 second por "Copied" abar "Copy" kore dey
    async function handleCopy() {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            errorToast("Could not copy. Please copy it manually.");
        }
    }

    return (
        <div className="relative">
            <input
                readOnly
                value={value}
                onFocus={(e) => e.currentTarget.select()}
                aria-label={label}
                className={`${inputClass} truncate pr-24`}
            />
            <button
                type="button"
                onClick={handleCopy}
                aria-label={copied ? "Copied" : `Copy ${label}`}
                className={`absolute top-1 right-1 h-9 rounded-full px-4 text-[13px] transition-colors ${focusRing} ${
                    highlight
                        ? "bg-white font-semibold text-[#141414] hover:bg-zinc-200"
                        : "bg-white/10 font-medium text-zinc-200 hover:bg-white/15 hover:text-white"
                }`}
            >
                {copied ? "Copied" : "Copy"}
            </button>
        </div>
    );
}

// Sheet-er ekta column: A Date, B Company name ...
function ColumnChip({
    index,
    label,
    isError = false,
}: {
    index: number;
    label: string;
    isError?: boolean;
}) {
    return (
        <li
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs ${
                isError ? "bg-rose-400/10 text-rose-300" : "bg-white/6 text-zinc-200"
            }`}
        >
            <span className={isError ? "text-rose-300/70" : "text-zinc-500"}>
                {String.fromCharCode(65 + index)}
            </span>
            {label}
        </li>
    );
}

function columnLabel(column: SheetColumn) {
    return column === "skip" ? "Blank" : FIELD_LABELS[column];
}

// User-er likha column order-er input + live preview
function PatternEditor({
    value,
    onChange,
}: {
    value: string;
    onChange: (v: string) => void;
}) {
    const parsed = parsePattern(value);

    return (
        <div className="mt-3 space-y-3">
            <textarea
                aria-label="Column order, left to right, separated by commas"
                rows={2}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="Date, Company name, Job link, Where you found the job, Status, Position"
                className={`${textareaClass} field-sizing-content min-h-18`}
            />

            {/* Live preview: Claude ei order-e likhbe */}
            {parsed.items.length > 0 && (
                <ul aria-label="Column preview" className="flex flex-wrap gap-1.5">
                    {parsed.items.map((item, i) => (
                        <ColumnChip
                            key={`${i}-${item.token}`}
                            index={i}
                            label={item.column && !item.duplicate ? columnLabel(item.column) : item.token}
                            isError={!item.column || item.duplicate}
                        />
                    ))}
                </ul>
            )}

            {parsed.unknown.length > 0 && (
                <p className="text-rose-300">
                    Could not understand: {parsed.unknown.join(", ")}. Use words like Date,
                    Company, Link, Status, Position.
                </p>
            )}
            {parsed.duplicates.length > 0 && (
                <p className="text-rose-300">
                    Each column can be used once. Repeated: {parsed.duplicates.join(", ")}.
                </p>
            )}
        </div>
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

    // Google Sheet state
    const [sheet, setSheet] = useState<SheetInfo | null>(initialSheet);
    const [sheetInput, setSheetInput] = useState("");
    const [tabInput, setTabInput] = useState("Sheet1");
    const [patternInput, setPatternInput] = useState(DEFAULT_PATTERN_TEXT);
    const [isSheetWorking, setIsSheetWorking] = useState(false);

    // Connect kora sheet-er column order bodlanor state
    const [isEditingPattern, setIsEditingPattern] = useState(false);
    const [editPatternInput, setEditPatternInput] = useState("");

    // Kon kaj-er confirm popup khola
    const [confirming, setConfirming] = useState<"newUrl" | "claude" | "sheet" | null>(null);
    const closeConfirm = () => setConfirming(null);

    const connectPatternValid = isPatternValid(parsePattern(patternInput));
    const editPatternValid = isPatternValid(parsePattern(editPatternInput));

    /* ---------------------------------------------------------- */
    /* Claude connection                                           */
    /* ---------------------------------------------------------- */
    async function handleGenerate() {
        setIsWorking(true);
        try {
            const res = await generateMcpUrl();
            if (res.success) {
                setUrl(res.url);
                setHasToken(true);
                closeConfirm();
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
        setIsWorking(true);
        try {
            const res = await revokeMcpUrl();
            if (res.success) {
                setUrl(null);
                setHasToken(false);
                closeConfirm();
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
            const res = await connectSheet(sheetInput, tabInput, patternInput);
            if (res.success) {
                setSheet({
                    sheetId: res.sheetId,
                    sheetTab: res.sheetTab,
                    sheetPattern: res.sheetPattern,
                });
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

    function startEditPattern() {
        if (!sheet) return;
        setEditPatternInput(patternToText(sheet.sheetPattern));
        setIsEditingPattern(true);
    }

    async function handleSavePattern() {
        if (!sheet) return;

        setIsSheetWorking(true);
        try {
            const res = await changeSheetPattern(editPatternInput);
            if (res.success) {
                setSheet({ ...sheet, sheetPattern: res.sheetPattern });
                setIsEditingPattern(false);
                successToast("Column order saved");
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
                setIsEditingPattern(false);
                closeConfirm();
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

    // Panel ta settings/page.tsx dey. Boro jaygay duita ongsho pasha pashi, choto jaygay
    // upore niche. Layout bodlale settings/loading.tsx-eo bodlate hobe.
    return (
        <div
            className={`min-h-0 flex-1 overflow-y-auto border-t border-white/6 [scrollbar-color:rgb(255_255_255/0.15)_transparent] [scrollbar-width:thin] ${
                serviceAccountEmail ? "@4xl:grid @4xl:grid-cols-2" : ""
            }`}
        >
            {/* ================= Claude connection ================= */}
            <Section
                icon={<BsClaude aria-hidden="true" />}
                iconColor="text-[#D97757]"
                title="Claude"
                description="Share a job link in Claude and it is saved to your tracker."
                connected={hasToken}
            >
                {/* Notun banano URL (ekbar-i dekha jay) */}
                {url && (
                    <div className="mt-6">
                        <p className="mb-2.5 text-[13px] text-zinc-300">
                            Copy this URL now. For your safety, it will not be shown again.
                        </p>
                        <CopyField key={url} label="Private Claude URL" value={url} highlight />
                    </div>
                )}

                {hasToken && !url ? (
                    // Age thekei connected: setup-er step ar lage na
                    <p className="mt-6 text-[13px] leading-relaxed text-pretty text-zinc-400">
                        Turn the connector on in a Claude chat and share any job link. If you lost
                        your URL, generate a new one and add it to Claude again.
                    </p>
                ) : (
                    <ol className="mt-6 space-y-5">
                        {!url && (
                            <Step n={1} title="Create your private URL">
                                It is unique to you and is shown only once.
                            </Step>
                        )}
                        <Step n={url ? 1 : 2} title="Add it to Claude">
                            Open{" "}
                            <span className="text-zinc-200">
                                Customize → Connectors → Add custom connector
                            </span>{" "}
                            and paste the URL.
                        </Step>
                        <Step n={url ? 2 : 3} title="Send a job link">
                            Turn the connector on in a chat and share any job link.
                        </Step>
                    </ol>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-2">
                    <Button
                        variant={hasToken ? "tertiary" : "primary"}
                        // Notun URL banale purono ta kaj korbe na, tai age jiggesh kori
                        onPress={hasToken ? () => setConfirming("newUrl") : handleGenerate}
                        isPending={isWorking}
                        className={hasToken ? softBtn : primaryBtn}
                    >
                        {isWorking && <Spinner />}
                        {hasToken ? "Generate new URL" : "Connect Claude"}
                    </Button>
                    {hasToken && (
                        <Button
                            variant="tertiary"
                            onPress={() => setConfirming("claude")}
                            isDisabled={isWorking}
                            className={disconnectBtn}
                        >
                            Disconnect
                        </Button>
                    )}
                </div>
            </Section>

            {/* ================= Google Sheet (optional) ================= */}
            {serviceAccountEmail && (
                <Section
                    icon={<SheetIcon />}
                    iconColor="text-[#86E3A0]"
                    title="Google Sheet"
                    description="Optional. Adds every saved job as a new row in your own sheet."
                    connected={!!sheet}
                    className="border-t border-white/6 @4xl:border-t-0 @4xl:border-l"
                >
                    {sheet ? (
                        /* ---------- Connected ---------- */
                        <>
                            <dl className="mt-6 divide-y divide-white/6 border-y border-white/6 text-[13px]">
                                <div className="flex items-center justify-between gap-4 py-3">
                                    <dt className="shrink-0 text-zinc-500">Tab</dt>
                                    <dd className="min-w-0 truncate font-medium text-zinc-200">
                                        {sheet.sheetTab}
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between gap-4 py-3">
                                    <dt className="shrink-0 text-zinc-500">Sheet ID</dt>
                                    <dd className="min-w-0 truncate font-medium text-zinc-200">
                                        {sheet.sheetId.slice(0, 10)}…
                                    </dd>
                                </div>
                            </dl>

                            <h3 className="mt-6 text-sm font-medium text-white">Column order</h3>

                            {isEditingPattern ? (
                                <div className="text-[13px] leading-relaxed">
                                    <PatternEditor
                                        value={editPatternInput}
                                        onChange={setEditPatternInput}
                                    />
                                    <div className="mt-6 flex flex-wrap gap-2">
                                        <Button
                                            variant="primary"
                                            onPress={handleSavePattern}
                                            isPending={isSheetWorking}
                                            isDisabled={!editPatternValid}
                                            className={primaryBtn}
                                        >
                                            {isSheetWorking && <Spinner />}
                                            Save order
                                        </Button>
                                        <Button
                                            variant="tertiary"
                                            onPress={() => setIsEditingPattern(false)}
                                            isDisabled={isSheetWorking}
                                            className={quietBtn}
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <ul className="mt-3 flex flex-wrap gap-1.5">
                                        {sheet.sheetPattern.map((column, i) => (
                                            <ColumnChip
                                                key={`${i}-${column}`}
                                                index={i}
                                                label={columnLabel(column)}
                                            />
                                        ))}
                                    </ul>
                                    <div className="mt-6 flex flex-wrap gap-2">
                                        <Button
                                            variant="tertiary"
                                            onPress={startEditPattern}
                                            isDisabled={isSheetWorking}
                                            className={softBtn}
                                        >
                                            Edit order
                                        </Button>
                                        <Button
                                            variant="tertiary"
                                            onPress={() => setConfirming("sheet")}
                                            isPending={isSheetWorking}
                                            className={disconnectBtn}
                                        >
                                            {isSheetWorking && <Spinner />}
                                            Disconnect
                                        </Button>
                                    </div>
                                </>
                            )}
                        </>
                    ) : (
                        /* ---------- Not connected: 3 step ---------- */
                        <>
                            <ol className="mt-6 space-y-5">
                                <Step n={1} title="Share your sheet with this email">
                                    In Google Sheets, click <span className="text-zinc-200">Share</span>{" "}
                                    and add it as an <span className="text-zinc-200">Editor</span>.
                                    <div className="mt-3">
                                        <CopyField label="Robot account email" value={serviceAccountEmail} />
                                    </div>
                                </Step>

                                <Step n={2} title="Write your column order">
                                    List your columns from left to right, separated by commas.
                                    <PatternEditor value={patternInput} onChange={setPatternInput} />
                                </Step>

                                <Step n={3} title="Add your sheet">
                                    Paste its link and the name of the tab to fill.
                                    <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_9rem]">
                                        <TextInput
                                            label="Sheet URL or ID"
                                            value={sheetInput}
                                            onChange={setSheetInput}
                                            placeholder="https://docs.google.com/spreadsheets/d/..."
                                        />
                                        <TextInput
                                            label="Tab name"
                                            value={tabInput}
                                            onChange={setTabInput}
                                            placeholder="Sheet1"
                                        />
                                    </div>
                                </Step>
                            </ol>

                            <Button
                                variant="primary"
                                onPress={handleConnectSheet}
                                isPending={isSheetWorking}
                                isDisabled={!sheetInput.trim() || !connectPatternValid}
                                className={`${primaryBtn} mt-6`}
                            >
                                {isSheetWorking && <Spinner />}
                                {isSheetWorking ? "Checking sheet..." : "Connect sheet"}
                            </Button>
                        </>
                    )}
                </Section>
            )}

            {/* ================= Confirm popups ================= */}
            <ConfirmModal
                isOpen={confirming === "newUrl"}
                onClose={closeConfirm}
                onConfirm={handleGenerate}
                isPending={isWorking}
                title="Generate a new URL?"
                description="Your current URL will stop working. You will need to add the new one to Claude."
                confirmLabel="Generate"
            />
            <ConfirmModal
                isOpen={confirming === "claude"}
                onClose={closeConfirm}
                onConfirm={handleRevoke}
                isPending={isWorking}
                title="Disconnect Claude?"
                description="Your private URL will stop working and Claude can no longer save jobs here. The jobs you already saved will stay."
                confirmLabel="Disconnect"
                danger
            />
            <ConfirmModal
                isOpen={confirming === "sheet"}
                onClose={closeConfirm}
                onConfirm={handleDisconnectSheet}
                isPending={isSheetWorking}
                title="Disconnect Google Sheet?"
                description="New jobs will no longer be added to your sheet, and your column order here will be removed. The sheet itself will not change."
                confirmLabel="Disconnect"
                danger
            />
        </div>
    );
}
