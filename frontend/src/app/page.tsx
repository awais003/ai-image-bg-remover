import { Footer } from "@/components/footer";
import { Hero } from "@/components/hero";
import { HowItWorks } from "@/components/how-it-works";
import { Navbar } from "@/components/navbar";
import { Uploader } from "@/components/uploader";

export default function Home() {
  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-x-clip">
      <div
        aria-hidden="true"
        className="page-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-[680px]"
      />
      <div
        aria-hidden="true"
        className="bg-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-[440px] opacity-70"
      />

      <Navbar />

      <main className="flex-1">
        <Hero />

        <section
          id="workspace"
          className="scroll-mt-24 px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8"
        >
          <Uploader />
        </section>

        <HowItWorks />
      </main>

      <Footer />
    </div>
  );
}
