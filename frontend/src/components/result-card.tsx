import { formatBytes } from "@/lib/files";
import type { ProcessedImage } from "@/lib/types";

import { Button } from "./button";
import { DownloadIcon } from "./icons";

type ResultCardProps = {
  result: ProcessedImage;
  onDownload: (result: ProcessedImage) => void;
};

export function ResultCard({ result, onDownload }: ResultCardProps) {
  return (
    <article className="animate-fade-in group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_18px_40px_-24px_rgba(24,24,27,0.35)]">
      <div className="flex items-start justify-between gap-3 border-b border-zinc-100 px-4 py-3.5">
        <div className="min-w-0">
          <p
            className="truncate text-sm font-semibold text-zinc-900"
            title={result.originalName}
          >
            {result.originalName}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500">
            {formatBytes(result.blob.size)} · PNG
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-700 ring-1 ring-emerald-200">
          PNG
        </span>
      </div>

      <div className="grid grid-cols-2 gap-px bg-zinc-100">
        <div className="bg-stone-50 p-2.5">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
            Original
          </p>
          <div className="aspect-square overflow-hidden rounded-xl bg-stone-100 ring-1 ring-zinc-200/70">
            <img
              src={result.originalUrl}
              alt={`Original ${result.originalName}`}
              className="size-full object-contain"
              draggable={false}
            />
          </div>
        </div>

        <div className="bg-white p-2.5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Transparent
            </p>
            <span
              className="size-1.5 rounded-full bg-emerald-500"
              aria-hidden="true"
            />
          </div>
          <div className="checkerboard aspect-square overflow-hidden rounded-xl ring-1 ring-zinc-200/70">
            <img
              src={result.resultUrl}
              alt={`Background removed version of ${result.originalName}`}
              className="size-full object-contain"
              draggable={false}
            />
          </div>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-zinc-100 px-4 py-3">
        <span className="text-[11px] font-medium text-zinc-500">
          Ready to use
        </span>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onDownload(result)}
        >
          <DownloadIcon className="size-3.5" />
          Download PNG
        </Button>
      </div>
    </article>
  );
}
