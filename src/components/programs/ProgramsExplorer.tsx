"use client";

import { useState, useMemo } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Search } from "lucide-react";
import {
  programsData,
  programCategories,
  type ProgramCategory,
} from "@/data/programs";
import { ProgramCard } from "@/components/programs/ProgramCard";

export function ProgramsExplorer() {
  const prefersReduced = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | ProgramCategory
  >("All");
  const [query, setQuery] = useState("");

  const filteredPrograms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return programsData.filter((p) => {
      const matchesCat =
        selectedCategory === "All" || p.category === selectedCategory;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.learningFocus.some((item) => item.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [selectedCategory, query]);

  return (
    <div>
      <div className="flex flex-col gap-4 rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Filter programs by category"
          className="flex flex-wrap gap-2"
        >
          {(["All", ...programCategories] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-md px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
                  active
                    ? "bg-[#3558F7] text-white"
                    : "border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#3558F7] hover:text-[#192952]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569]"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search career programmes"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tracks or skills..."
            className="w-full rounded-md border border-[#CBD5E1] bg-white py-2.5 pl-10 pr-4 text-sm text-[#192952] placeholder:text-slate-400 focus:border-[#3558F7] focus:outline-none focus:ring-2 focus:ring-[#3558F7]/20"
          />
        </div>
      </div>

      {filteredPrograms.length === 0 ? (
        <div className="mt-10 rounded-lg border border-[#E2E8F0] bg-white p-10 text-center">
          <p className="font-display text-base font-bold text-[#192952]">
            No programmes matched your search.
          </p>
          <p className="mt-1 text-sm text-[#475569]">
            Try clearing your search filter or enquire with our team for
            guidance.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setQuery("");
            }}
            className="mt-4 rounded-md bg-[#192952] px-4 py-2 text-xs font-semibold text-white hover:bg-[#111D3B]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <motion.div
          layout={!prefersReduced}
          className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredPrograms.map((program) => (
              <motion.div
                key={program.id}
                layout={!prefersReduced}
                initial={
                  prefersReduced ? false : { opacity: 0, scale: 0.97, y: 10 }
                }
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={
                  prefersReduced ? undefined : { opacity: 0, scale: 0.97 }
                }
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProgramCard program={program} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
