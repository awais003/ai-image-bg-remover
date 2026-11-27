import {
  DownloadIcon,
  ShieldIcon,
  SparklesIcon,
  UploadIcon,
} from "./icons";

const steps = [
  {
    title: "Add your images",
    description:
      "Drag in one photo or a batch of up to ten. JPG, PNG, and WEBP are all supported.",
    icon: UploadIcon,
  },
  {
    title: "Remove backgrounds",
    description:
      "U2Net separates your subject from the scene locally — no uploads and no waiting on a cloud.",
    icon: SparklesIcon,
  },
  {
    title: "Download clean PNGs",
    description:
      "Preview each cutout on a transparency grid, then download individually or as a ZIP.",
    icon: DownloadIcon,
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 border-t border-zinc-200/70 bg-white/40"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-700">
            How it works
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
            A simple, private workflow.
          </h2>
          <p className="mt-3 text-base leading-7 text-zinc-600">
            Three steps from original image to a production-ready transparent
            PNG.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="group relative rounded-2xl border border-zinc-200 bg-white/80 p-6 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
                    <Icon className="size-5" />
                  </span>
                  <span className="text-xs font-semibold text-zinc-300">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-semibold text-zinc-950">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>

        <div
          id="privacy"
          className="mt-6 flex scroll-mt-24 flex-col gap-5 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7"
        >
          <div className="flex items-start gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-200">
              <ShieldIcon className="size-5" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-emerald-950">
                Your images never leave this device.
              </h3>
              <p className="mt-1.5 max-w-2xl text-sm leading-6 text-emerald-900/70">
                Processing happens in the local FastAPI backend using rembg and
                U2Net. No cloud storage, no third-party APIs, no tracking.
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 sm:self-auto">
            <span
              className="size-1.5 rounded-full bg-emerald-500"
              aria-hidden="true"
            />
            Local by default
          </span>
        </div>
      </div>
    </section>
  );
}
