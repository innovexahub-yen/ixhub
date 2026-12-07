import { ReactNode } from "react";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  theme?: "light" | "dark";
  action?: ReactNode;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  theme = "light",
  action,
}: SectionHeadingProps) {
  const isDark = theme === "dark";
  const centered = align === "center";

  return (
    <div
      className={`flex flex-col gap-5 ${
        centered
          ? "mx-auto max-w-3xl items-center text-center"
          : "md:flex-row md:items-end md:justify-between"
      }`}
    >
      <div className={centered ? "" : "max-w-3xl"}>
        {eyebrow && (
          <div
            className={`mb-3 inline-flex items-center gap-2.5 text-[11px] font-bold tracking-[0.16em] uppercase ${
              isDark ? "text-[#93C5FD]" : "text-[#3558F7]"
            }`}
          >
            <span
              className={`h-[2px] w-5 ${
                isDark ? "bg-[#93C5FD]" : "bg-[#3558F7]"
              }`}
              aria-hidden="true"
            />
            <span>{eyebrow}</span>
          </div>
        )}
        <h2
          className={`font-display text-section-title font-bold ${
            isDark ? "text-white" : "text-[#192952]"
          }`}
        >
          {title}
        </h2>
        {description && (
          <p
            className={`mt-4 text-base leading-relaxed sm:text-lg ${
              isDark ? "text-slate-200" : "text-[#475569]"
            }`}
          >
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
