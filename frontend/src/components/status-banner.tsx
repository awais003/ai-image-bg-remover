import type { StatusMessage } from "@/lib/types";

import { AlertIcon, CheckIcon, SparklesIcon, XIcon } from "./icons";

const toneStyles = {
  success: {
    container: "border-emerald-200 bg-emerald-50/80",
    icon: "bg-white text-emerald-600 ring-1 ring-emerald-200",
    title: "text-emerald-950",
    message: "text-emerald-800/80",
    dismiss: "text-emerald-700/60 hover:bg-emerald-100 hover:text-emerald-900",
  },
  error: {
    container: "border-red-200 bg-red-50/80",
    icon: "bg-white text-red-600 ring-1 ring-red-200",
    title: "text-red-950",
    message: "text-red-800/80",
    dismiss: "text-red-700/60 hover:bg-red-100 hover:text-red-900",
  },
  info: {
    container: "border-zinc-200 bg-white/90",
    icon: "bg-stone-100 text-zinc-600 ring-1 ring-zinc-200",
    title: "text-zinc-950",
    message: "text-zinc-600",
    dismiss: "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900",
  },
} as const;

export function StatusBanner({
  status,
  onDismiss,
}: {
  status: StatusMessage;
  onDismiss: () => void;
}) {
  const styles = toneStyles[status.tone];

  return (
    <div
      role={status.tone === "error" ? "alert" : "status"}
      aria-live={status.tone === "error" ? "assertive" : "polite"}
      className={`animate-fade-in flex items-start gap-3 rounded-2xl border p-4 shadow-sm ${styles.container}`}
    >
      <span
        className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-full ${styles.icon}`}
      >
        {status.tone === "error" ? (
          <AlertIcon className="size-4" />
        ) : status.tone === "success" ? (
          <CheckIcon className="size-4" />
        ) : (
          <SparklesIcon className="size-4" />
        )}
      </span>

      <div className="min-w-0 flex-1">
        <p className={`text-sm font-semibold ${styles.title}`}>{status.title}</p>
        <p className={`mt-0.5 text-sm leading-6 ${styles.message}`}>
          {status.message}
        </p>
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss message"
        className={`grid size-8 shrink-0 place-items-center rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 ${styles.dismiss}`}
      >
        <XIcon className="size-4" />
      </button>
    </div>
  );
}
