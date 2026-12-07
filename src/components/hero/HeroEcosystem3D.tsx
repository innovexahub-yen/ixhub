"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const steps = [
  {
    num: "01",
    label: "LEARN",
    sub: "Industry-focused technical skills",
  },
  {
    num: "02",
    label: "INTERN",
    sub: "Real & supervised project sprints",
  },
  {
    num: "03",
    label: "GET PLACED",
    sub: "Mentorship & employer connections",
  },
] as const;

export function HeroEcosystem3D() {
  return (
    <div className="relative mx-auto w-full max-w-2xl">
      {/* Main Framed Corporate Photography */}
      <div className="relative overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#192952] shadow-[0_24px_60px_-20px_rgba(25,41,82,0.22)]">
        <div className="relative aspect-[16/10] w-full">
          <Image
            src="/images/hero-workspace.jpg"
            alt="Graduates and a senior mentor collaborating on an engineering project at Innovexa Hub"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#192952]/75 via-[#192952]/10 to-transparent"
            aria-hidden="true"
          />
          <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-4 text-white">
            <div className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/ixhub-mark.png"
                alt=""
                aria-hidden="true"
                className="h-6 w-6 rounded bg-white p-0.5 object-contain"
              />
              <span className="text-xs font-semibold tracking-wide text-slate-100">
                Practical Skills · Real Projects · Career Readiness
              </span>
            </div>
            <Link
              href="/about"
              className="hidden items-center gap-1 text-xs font-bold text-[#93C5FD] hover:text-white sm:inline-flex"
            >
              <span>Our Model</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* 3-Step Architectural Ecosystem Bar Echoing IXHUB Ascending Steps */}
        <div className="grid divide-y divide-[#E2E8F0] border-t border-[#E2E8F0] bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {steps.map((step) => (
            <a
              key={step.num}
              href="#our-ecosystem"
              className="group p-4 transition-colors hover:bg-[#F7F9FC]"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-[0.14em] text-[#3558F7]">
                  {step.num}
                </span>
                <ArrowRight
                  className="h-3.5 w-3.5 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-[#3558F7]"
                  aria-hidden="true"
                />
              </div>
              <div className="font-display mt-1 text-sm font-bold tracking-tight text-[#192952]">
                {step.label}
              </div>
              <div className="mt-0.5 text-xs text-[#475569]">{step.sub}</div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
