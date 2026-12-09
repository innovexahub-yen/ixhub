"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X, ChevronDown, ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { trackEvent } from "@/components/analytics/AnalyticsTracker";
import { ScrollProgressBar } from "@/components/motion/MotionPrimitives";

export function Navbar() {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setOpenDropdown(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full bg-white">
      {/* Slim Corporate SSP Announcement Strip */}
      <div className="hidden border-b border-white/10 bg-[#192952] text-white lg:block">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-4 text-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#93C5FD]" />
            <span className="font-semibold text-slate-200">
              Student Pathway Program (SSP) · Cohort Enquiries Open (Online &amp; Hosur Hybrid)
            </span>
            <Link
              href="/ssp"
              className="inline-flex items-center gap-1 font-bold text-[#93C5FD] transition-colors hover:text-white"
            >
              <span>Explore SSP</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
          <div className="text-[11px] font-medium text-slate-300">
            {siteConfig.legalEntity.headquarters} · Learn → Intern → Get Placed
          </div>
        </div>
      </div>

      {/* Main White Navigation Bar */}
      <div
        className={`border-b border-[#E2E8F0] bg-white transition-shadow duration-200 ${
          scrolled ? "shadow-[0_6px_20px_-8px_rgba(25,41,82,0.12)]" : ""
        }`}
      >
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo variant="dark" />

          {/* Desktop Navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {siteConfig.navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href ||
                    item.children?.some((c) => c.href === pathname);

              if (item.children) {
                const isOpen = openDropdown === item.label;
                return (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => setOpenDropdown(item.label)}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setOpenDropdown((prev) =>
                          prev === item.label ? null : item.label
                        )
                      }
                      className={`inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
                        isActive
                          ? "bg-[#EEF3FF] text-[#3558F7]"
                          : "text-[#192952] hover:bg-[#F7F9FC] hover:text-[#3558F7]"
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={
                            prefersReduced
                              ? false
                              : { opacity: 0, y: 6, scale: 0.98 }
                          }
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={
                            prefersReduced
                              ? undefined
                              : { opacity: 0, y: 4, scale: 0.98 }
                          }
                          transition={{
                            duration: 0.16,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="absolute left-0 top-full pt-2"
                        >
                          <div className="w-72 rounded-lg border border-[#E2E8F0] bg-white p-2 shadow-xl">
                            {item.children.map((child) => (
                              <Link
                                key={child.href}
                                href={child.href}
                                className={`block rounded-md px-3.5 py-2.5 transition-colors ${
                                  pathname === child.href
                                    ? "bg-[#EEF3FF] text-[#3558F7]"
                                    : "hover:bg-[#F7F9FC]"
                                }`}
                              >
                                <div className="text-sm font-bold text-[#192952]">
                                  {child.label}
                                </div>
                                {child.description && (
                                  <div className="mt-0.5 text-xs text-[#475569]">
                                    {child.description}
                                  </div>
                                )}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-[#EEF3FF] text-[#3558F7]"
                      : "text-[#192952] hover:bg-[#F7F9FC] hover:text-[#3558F7]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Primary CTA */}
          <div className="hidden items-center gap-3 lg:flex">
            <Link
              href="/for-students#student-enquiry"
              onClick={() =>
                trackEvent("student_cta_click", { location: "navbar" })
              }
              className="inline-flex items-center gap-2 rounded-md bg-[#3558F7] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2445DF]"
            >
              <span>Start Your Career Journey</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E2E8F0] text-[#192952] transition-colors hover:bg-[#F7F9FC] lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Mobile Menu Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              id="mobile-navigation"
              initial={prefersReduced ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="max-h-[calc(100dvh-68px)] overflow-y-auto border-t border-[#E2E8F0] bg-white px-4 pb-6 pt-4 shadow-xl lg:hidden"
            >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {siteConfig.navItems.map((item) => (
                <div key={item.label}>
                  <Link
                    href={item.href}
                    className={`block rounded-md px-3.5 py-2.5 text-base font-semibold ${
                      pathname === item.href
                        ? "bg-[#EEF3FF] text-[#3558F7]"
                        : "text-[#192952] hover:bg-[#F7F9FC]"
                    }`}
                  >
                    {item.label}
                  </Link>
                  {item.children && (
                    <div className="ml-4 mt-1 flex flex-col gap-1 border-l-2 border-[#E2E8F0] pl-3">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className={`block rounded-md px-3 py-2 text-sm ${
                            pathname === child.href
                              ? "font-bold text-[#3558F7]"
                              : "text-[#475569] hover:text-[#192952]"
                          }`}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>

            <div className="mt-5 border-t border-[#E2E8F0] pt-4">
              <Link
                href="/for-students#student-enquiry"
                onClick={() =>
                  trackEvent("student_cta_click", { location: "mobile_navbar" })
                }
                className="flex w-full items-center justify-center gap-2 rounded-md bg-[#3558F7] px-4 py-3 text-sm font-semibold text-white hover:bg-[#2445DF]"
              >
                <span>Start Your Career Journey</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        )}
        </AnimatePresence>

        <ScrollProgressBar />
      </div>
    </header>
  );
}
