"use client";

import { useId, useState } from "react";

import {
  ACCEPT_ATTRIBUTE,
  MAX_FILES,
  MAX_FILE_SIZE_BYTES,
  formatBytes,
} from "@/lib/files";

import { ImageIcon, UploadIcon } from "./icons";

type DropzoneProps = {
  onFiles: (files: File[]) => void;
  selectedCount: number;
  disabled?: boolean;
};

export function Dropzone({
  onFiles,
  selectedCount,
  disabled = false,
}: DropzoneProps) {
  const inputId = useId();
  const [isDragging, setIsDragging] = useState(false);

  const compact = selectedCount > 0;
  const atLimit = selectedCount >= MAX_FILES;
  const inactive = disabled || atLimit;

  function handleDrop(event: React.DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (inactive) return;

    const files = Array.from(event.dataTransfer.files);
    if (files.length) onFiles(files);
  }

  function handleDragEnter(event: React.DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    if (!inactive) setIsDragging(true);
  }

  function handleDragOver(event: React.DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    if (!inactive) event.dataTransfer.dropEffect = "copy";
  }

  function handleDragLeave(event: React.DragEvent<HTMLLabelElement>) {
    const nextTarget = event.relatedTarget as Node | null;
    if (!nextTarget || !event.currentTarget.contains(nextTarget)) {
      setIsDragging(false);
    }
  }

  return (
    <label
      htmlFor={inputId}
      aria-disabled={inactive}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={[
        "group relative flex w-full flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed px-6 text-center transition duration-300",
        compact ? "min-h-[150px] py-7" : "min-h-[270px] py-12",
        isDragging
          ? "border-emerald-500 bg-emerald-50/70 shadow-[0_0_0_4px_rgba(16,185,129,0.08)]"
          : "border-zinc-300 bg-stone-50/60 hover:border-emerald-400 hover:bg-emerald-50/30",
        inactive ? "cursor-not-allowed opacity-60" : "cursor-pointer",
      ].join(" ")}
    >
      <input
        id={inputId}
        type="file"
        multiple
        accept={ACCEPT_ATTRIBUTE}
        disabled={inactive}
        className="sr-only"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          if (files.length) onFiles(files);
        }}
      />

      <span
        className={[
          "grid place-items-center rounded-2xl bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200 transition duration-300 group-hover:scale-105",
          compact ? "size-12" : "size-16",
        ].join(" ")}
      >
        <UploadIcon className={compact ? "size-6" : "size-8"} />
      </span>

      <span
        className={[
          "mt-4 block font-semibold tracking-tight text-zinc-950",
          compact ? "text-base" : "text-lg sm:text-xl",
        ].join(" ")}
      >
        {disabled
          ? "Processing your images…"
          : atLimit
            ? "Image limit reached"
            : isDragging
              ? "Release to add images"
              : compact
                ? "Add more images"
                : "Drop your images here"}
      </span>

      <span className="mt-1.5 block text-sm text-zinc-500">
        {atLimit ? (
          <>You can process up to {MAX_FILES} images at a time.</>
        ) : (
          <>
            or{" "}
            <span className="font-semibold text-emerald-700 underline decoration-emerald-300 decoration-2 underline-offset-4">
              browse files
            </span>{" "}
            from your device
          </>
        )}
      </span>

      <span className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-medium text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <ImageIcon className="size-3.5" />
          JPG, PNG, WEBP
        </span>
        <span className="size-1 rounded-full bg-zinc-300" aria-hidden="true" />
        <span>{formatBytes(MAX_FILE_SIZE_BYTES)} max each</span>
        <span className="size-1 rounded-full bg-zinc-300" aria-hidden="true" />
        <span>{MAX_FILES} images max</span>
      </span>
    </label>
  );
}
