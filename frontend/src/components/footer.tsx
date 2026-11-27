import { LogoMark } from "./icons";

const technologies = ["FastAPI", "rembg · U2Net", "Next.js"];

export function Footer() {
  return (
    <footer className="border-t border-zinc-200/80 bg-white/50">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <span className="grid size-7 place-items-center rounded-lg bg-emerald-600 text-white">
            <LogoMark className="size-4" />
          </span>
          <span className="font-semibold text-zinc-800">ClearCut</span>
          <span className="text-zinc-300">/</span>
          <span>Local background removal</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {technologies.map((technology) => (
            <span
              key={technology}
              className="rounded-full border border-zinc-200 bg-white/80 px-2.5 py-1 text-[11px] font-medium text-zinc-500"
            >
              {technology}
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
