import Link from "next/link";
import { ArrowRight, Home } from "lucide-react";

export default function NotFoundPage() {
  return (
    <section className="bg-[#F7F9FC] py-24 sm:py-32">
      <div className="mx-auto max-w-2xl px-4 text-center sm:px-6 lg:px-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#C7D7FE] bg-[#EEF3FF] px-3.5 py-1 text-xs font-bold tracking-wider uppercase text-[#3558F7]">
          404 · Page Not Found
        </div>
        <h1 className="font-display mt-5 text-3xl font-bold tracking-tight text-[#192952] sm:text-5xl">
          We couldn&apos;t find that page.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#475569]">
          The link may have moved or been mistyped. Explore our programmes,
          Student Pathway Program, or reach out to our team directly.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md bg-[#192952] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#111D3B]"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/programs"
            className="inline-flex items-center gap-2 rounded-md border border-[#CBD5E1] bg-white px-6 py-3 text-sm font-semibold text-[#192952] transition-colors hover:border-[#192952]"
          >
            <span>Explore Programs</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
