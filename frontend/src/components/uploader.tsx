"use client";

import { useEffect, useRef, useState } from "react";
import JSZip from "jszip";

import {
  removeBatchBackground,
  removeSingleBackground,
  toUserMessage,
} from "@/lib/api";
import {
  MAX_FILES,
  MAX_FILE_SIZE_BYTES,
  downloadBlob,
  fileKey,
  formatBytes,
  isSupportedImage,
} from "@/lib/files";
import type {
  ProcessedImage,
  SelectedImage,
  StatusMessage,
} from "@/lib/types";

import { Button } from "./button";
import { Dropzone } from "./dropzone";
import {
  DownloadIcon,
  ImageIcon,
  LoaderIcon,
  RefreshIcon,
  SparklesIcon,
} from "./icons";
import { ResultCard } from "./result-card";
import { SelectedImageCard } from "./selected-image-card";
import { StatusBanner } from "./status-banner";

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function ProcessingStrip({ count }: { count: number }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mt-5 overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50/70"
    >
      <div className="flex items-center gap-3 p-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-emerald-600 shadow-sm ring-1 ring-emerald-200">
          <LoaderIcon className="size-5 animate-spin" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-emerald-950">
            Removing backgrounds…
          </p>
          <p className="mt-0.5 text-xs leading-5 text-emerald-800/80">
            Processing {count} {count === 1 ? "image" : "images"} locally. This
            can take a few seconds per image.
          </p>
        </div>
      </div>
      <div className="h-1 overflow-hidden bg-emerald-100">
        <div className="processing-bar h-full rounded-full bg-emerald-500" />
      </div>
    </div>
  );
}

export function Uploader() {
  const [selected, setSelected] = useState<SelectedImage[]>([]);
  const [results, setResults] = useState<ProcessedImage[]>([]);
  const [batchZip, setBatchZip] = useState<Blob | null>(null);
  const [status, setStatus] = useState<StatusMessage | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDownloadingAll, setIsDownloadingAll] = useState(false);

  const objectUrls = useRef<Set<string>>(new Set());

  function createObjectUrl(blob: Blob): string {
    const url = URL.createObjectURL(blob);
    objectUrls.current.add(url);
    return url;
  }

  function revokeObjectUrl(url: string): void {
    URL.revokeObjectURL(url);
    objectUrls.current.delete(url);
  }

  useEffect(() => {
    const urls = objectUrls.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  useEffect(() => {
    const preventBrowserDrop = (event: DragEvent) => event.preventDefault();
    window.addEventListener("dragover", preventBrowserDrop);
    window.addEventListener("drop", preventBrowserDrop);

    return () => {
      window.removeEventListener("dragover", preventBrowserDrop);
      window.removeEventListener("drop", preventBrowserDrop);
    };
  }, []);

  function addFiles(files: File[]) {
    if (isProcessing) return;

    setStatus(null);
    const issues: string[] = [];
    const accepted: SelectedImage[] = [];
    const existingKeys = new Set(selected.map((item) => item.key));
    let nextCount = selected.length;

    for (const file of files) {
      if (!isSupportedImage(file)) {
        issues.push(`${file.name} is not a JPG, PNG, or WEBP image.`);
        continue;
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        issues.push(
          `${file.name} is larger than ${formatBytes(MAX_FILE_SIZE_BYTES)}.`,
        );
        continue;
      }

      if (nextCount >= MAX_FILES) {
        issues.push(`Only ${MAX_FILES} images can be processed at once.`);
        break;
      }

      const key = fileKey(file);
      if (existingKeys.has(key)) {
        issues.push(`${file.name} is already in the selection.`);
        continue;
      }

      existingKeys.add(key);
      accepted.push({
        id: createId(),
        key,
        file,
        previewUrl: createObjectUrl(file),
      });
      nextCount += 1;
    }

    if (accepted.length) {
      setSelected((current) => [...current, ...accepted]);
    }

    if (issues.length) {
      const extra =
        issues.length > 3
          ? ` Plus ${issues.length - 3} more issue${
              issues.length - 3 === 1 ? "" : "s"
            }.`
          : "";

      setStatus({
        tone: "error",
        title: accepted.length ? "Some files were skipped" : "No images added",
        message: `${issues.slice(0, 3).join(" ")}${extra}`,
      });
    }
  }

  function removeSelected(id: string) {
    if (isProcessing) return;

    const item = selected.find((entry) => entry.id === id);
    if (!item) return;

    revokeObjectUrl(item.previewUrl);
    setSelected((current) => current.filter((entry) => entry.id !== id));
    setStatus(null);
  }

  function clearSelection() {
    if (isProcessing) return;

    selected.forEach((item) => revokeObjectUrl(item.previewUrl));
    setSelected([]);
    setStatus(null);
  }

  function resetWorkspace() {
    if (isProcessing) return;

    selected.forEach((item) => revokeObjectUrl(item.previewUrl));
    results.forEach((result) => {
      revokeObjectUrl(result.resultUrl);
      revokeObjectUrl(result.originalUrl);
    });

    setSelected([]);
    setResults([]);
    setBatchZip(null);
    setStatus(null);
  }

  async function handleProcess() {
    if (!selected.length || isProcessing) return;

    setStatus(null);
    setIsProcessing(true);
    const createdResultUrls: string[] = [];

    try {
      let newResults: ProcessedImage[];
      let newZip: Blob | null = null;

      if (selected.length === 1) {
        const item = selected[0];
        const single = await removeSingleBackground(item.file);
        const resultUrl = createObjectUrl(single.blob);
        createdResultUrls.push(resultUrl);

        newResults = [
          {
            id: item.id,
            originalName: item.file.name,
            originalUrl: item.previewUrl,
            outputName: single.filename,
            resultUrl,
            blob: single.blob,
          },
        ];
      } else {
        const batch = await removeBatchBackground(
          selected.map((item) => item.file),
        );

        newResults = selected.map((item, index) => {
          const output = batch.files[index];
          const resultUrl = createObjectUrl(output.blob);
          createdResultUrls.push(resultUrl);

          return {
            id: item.id,
            originalName: item.file.name,
            originalUrl: item.previewUrl,
            outputName: output.name,
            resultUrl,
            blob: output.blob,
          };
        });

        newZip = batch.zip;
      }

      const reusedOriginalUrls = new Set(
        newResults.map((result) => result.originalUrl),
      );

      results.forEach((oldResult) => {
        revokeObjectUrl(oldResult.resultUrl);
        if (!reusedOriginalUrls.has(oldResult.originalUrl)) {
          revokeObjectUrl(oldResult.originalUrl);
        }
      });

      setResults(newResults);
      setBatchZip(newZip);
      setSelected([]);
      setStatus({
        tone: "success",
        title:
          selected.length === 1
            ? "Background removed"
            : `${selected.length} backgrounds removed`,
        message:
          selected.length === 1
            ? "Your transparent PNG is ready. Download it whenever you like."
            : "Your transparent PNGs are ready. Download them individually or grab the full set.",
      });
    } catch (error) {
      createdResultUrls.forEach(revokeObjectUrl);
      setStatus({
        tone: "error",
        title: "Couldn't process your images",
        message: toUserMessage(error),
      });
    } finally {
      setIsProcessing(false);
    }
  }

  function handleDownload(result: ProcessedImage) {
    downloadBlob(result.blob, result.outputName);
  }

  async function handleDownloadAll() {
    if (isDownloadingAll || isProcessing || results.length < 2) return;

    setStatus(null);
    setIsDownloadingAll(true);

    try {
      let zip = batchZip;

      if (!zip) {
        const archive = new JSZip();
        results.forEach((result) => {
          archive.file(result.outputName, result.blob);
        });
        zip = await archive.generateAsync({ type: "blob" });
      }

      downloadBlob(zip, "background-removed-images.zip");
    } catch (error) {
      setStatus({
        tone: "error",
        title: "Couldn't create the ZIP",
        message: toUserMessage(error),
      });
    } finally {
      setIsDownloadingAll(false);
    }
  }

  const canProcess = selected.length > 0 && !isProcessing;
  const totalSelectedSize = selected.reduce(
    (total, item) => total + item.file.size,
    0,
  );

  return (
    <div className="mx-auto w-full max-w-5xl">
      {status ? (
        <div className="mb-5">
          <StatusBanner status={status} onDismiss={() => setStatus(null)} />
        </div>
      ) : null}

      <div
        aria-busy={isProcessing}
        className="overflow-hidden rounded-[2rem] border border-zinc-200/80 bg-white/90 p-4 shadow-[0_24px_80px_-40px_rgba(24,24,27,0.28)] backdrop-blur sm:p-6 lg:p-8"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-700">
              Image workspace
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950">
              Upload. Remove. Download.
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-1 font-medium text-zinc-600">
              <ImageIcon className="size-3.5" />
              {selected.length}/{MAX_FILES}
            </span>
            <span>
              {selected.length
                ? `${formatBytes(totalSelectedSize)} selected`
                : "No images selected"}
            </span>
          </div>
        </div>

        {isProcessing ? <ProcessingStrip count={selected.length} /> : null}

        <div className="mt-5">
          <Dropzone
            onFiles={addFiles}
            selectedCount={selected.length}
            disabled={isProcessing}
          />
        </div>

        {selected.length > 0 ? (
          <div className="mt-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-zinc-900">
                  Selected images
                </h3>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                  {selected.length}
                </span>
              </div>
              <button
                type="button"
                onClick={clearSelection}
                disabled={isProcessing}
                className="text-xs font-semibold text-zinc-500 transition hover:text-zinc-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Clear selection
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {selected.map((image) => (
                <SelectedImageCard
                  key={image.id}
                  image={image}
                  onRemove={removeSelected}
                  disabled={isProcessing}
                />
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-6 flex flex-col gap-3 border-t border-zinc-200/80 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-zinc-500">
            {selected.length === 0 ? (
              "Add at least one image to get started."
            ) : (
              <>
                Ready to process{" "}
                <span className="font-semibold text-zinc-800">
                  {selected.length}
                </span>{" "}
                {selected.length === 1 ? "image" : "images"} locally.
              </>
            )}
          </div>

          <Button
            onClick={handleProcess}
            disabled={!canProcess}
            size="lg"
            className="w-full sm:w-auto"
          >
            {isProcessing ? (
              <LoaderIcon className="size-4 animate-spin" />
            ) : (
              <SparklesIcon className="size-4" />
            )}
            {isProcessing
              ? "Removing backgrounds..."
              : selected.length > 1
                ? "Remove backgrounds"
                : "Remove background"}
          </Button>
        </div>
      </div>

      {results.length > 0 ? (
        <section id="results" className="mt-12 scroll-mt-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-700">
                Your results
              </p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950">
                Transparent PNGs, ready to go.
              </h2>
              <p className="mt-2 text-sm text-zinc-500">
                Preview each cutout on a transparency grid, then download what
                you need.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={resetWorkspace}
                disabled={isProcessing}
              >
                <RefreshIcon className="size-3.5" />
                Start over
              </Button>

              {results.length > 1 ? (
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleDownloadAll}
                  disabled={isDownloadingAll || isProcessing}
                >
                  {isDownloadingAll ? (
                    <LoaderIcon className="size-4 animate-spin" />
                  ) : (
                    <DownloadIcon className="size-4" />
                  )}
                  {isDownloadingAll ? "Preparing ZIP..." : "Download all"}
                </Button>
              ) : null}
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((result) => (
              <ResultCard
                key={result.id}
                result={result}
                onDownload={handleDownload}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
