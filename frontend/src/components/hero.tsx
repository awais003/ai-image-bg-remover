import { CheckIcon, SparklesIcon } from "./icons";

const highlights = [
  "JPG, PNG & WEBP",
  "Up to 10 images at once",
  "Transparent PNG output",
];

export function Hero() {
  return (
    <section className="relative mx-auto max-w-6xl px-4 pb-10 pt-16 text-center sm:px-6 sm:pt-24 lg:px-8">
      <div className="animate-rise inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-zinc-600 shadow-sm backdrop-blur">
        <SparklesIcon className="size-3.5 text-emerald-600" />
        Private AI cutouts, right on your machine
      </div>

      <h1 className="animate-rise animate-delay-1 mx-auto mt-6 max-w-4xl text-balance text-4xl font-semibold tracking-[-0.045em] text-zinc-950 sm:text-6xl lg:text-7xl">
        Remove the background.
        <br className="hidden sm:block" /> Keep the{" "}
        <span className="relative whitespace-nowrap text-emerald-700">
          subject
          <svg
            viewBox="0 0 200 12"
            preserveAspectRatio="none"
            className="absolute -bottom-1 left-0 h-2.5 w-full text-emerald-300"
            aria-hidden="true"
          >
            <path
              d="M3 9c48-6 114-7 194-2"
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>
        </span>
        .
      </h1>

      <p className="animate-rise animate-delay-2 mx-auto mt-6 max-w-2xl text-pretty text-base leading-8 text-zinc-600 sm:text-lg">
        Turn product shots, portraits, and creative images into clean
        transparent PNGs in seconds. No accounts, no cloud uploads, no
        compromises.
      </p>

      <div className="animate-rise animate-delay-3 mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-zinc-600">
        {highlights.map((highlight) => (
          <span key={highlight} className="inline-flex items-center gap-2">
            <CheckIcon className="size-4 text-emerald-600" />
            {highlight}
          </span>
        ))}
      </div>
    </section>
  );
}
