import { formatBytes, getFileKind } from "@/lib/files";
import type { SelectedImage } from "@/lib/types";

import { XIcon } from "./icons";

type SelectedImageCardProps = {
  image: SelectedImage;
  onRemove: (id: string) => void;
  disabled?: boolean;
};

export function SelectedImageCard({
  image,
  onRemove,
  disabled = false,
}: SelectedImageCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition duration-300 hover:border-zinc-300 hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-stone-100">
        <img
          src={image.previewUrl}
          alt={`Preview of ${image.file.name}`}
          className="size-full object-cover transition duration-500 group-hover:scale-[1.03]"
          draggable={false}
        />
        <span className="absolute left-2 top-2 rounded-md bg-zinc-950/65 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
          {getFileKind(image.file)}
        </span>
        <button
          type="button"
          onClick={() => onRemove(image.id)}
          disabled={disabled}
          aria-label={`Remove ${image.file.name}`}
          className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white/95 text-zinc-600 shadow-sm ring-1 ring-zinc-200 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <XIcon className="size-4" />
        </button>
      </div>

      <div className="px-3 py-2.5">
        <p
          className="truncate text-xs font-medium text-zinc-800"
          title={image.file.name}
        >
          {image.file.name}
        </p>
        <p className="mt-0.5 text-[11px] text-zinc-500">
          {formatBytes(image.file.size)}
        </p>
      </div>
    </div>
  );
}
