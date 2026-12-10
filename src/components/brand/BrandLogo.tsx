import Link from "next/link";
import { siteConfig } from "@/config/site";

interface BrandLogoProps {
  variant?: "light" | "dark";
  compact?: boolean;
  href?: string;
}

/**
 * Renders the official IXHUB / Innovexa Hub logo supplied for the brand.
 * - On light backgrounds ("dark" variant): renders the full official horizontal lockup (/brand/ixhub-logo.png).
 * - On dark backgrounds ("light" variant): pairs the official ascending-steps mark (/brand/ixhub-mark.png)
 *   with crisp white IXHUB / Innovexa Hub wordmark typography.
 */
export function BrandLogo({
  variant = "dark",
  compact = false,
  href = "/",
}: BrandLogoProps) {
  const isLightOnDark = variant === "light";

  const content = isLightOnDark ? (
    siteConfig.logo.darkAssetPath ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={siteConfig.logo.darkAssetPath}
        alt={siteConfig.logo.alt}
        className={compact ? "h-8 w-auto" : "h-9 w-auto"}
      />
    ) : (
      <span className="inline-flex items-center gap-3 select-none">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={siteConfig.logo.markPath}
          alt=""
          aria-hidden="true"
          className={compact ? "h-7 w-7 object-contain" : "h-8 w-8 object-contain"}
        />
        <span className="flex flex-col leading-none">
          <span className="font-display text-lg font-extrabold tracking-tight text-white">
            IXHUB
          </span>
          {!compact && (
            <span className="mt-0.5 text-[11px] font-semibold text-slate-200">
              Innovexa Hub
            </span>
          )}
        </span>
      </span>
    )
  ) : compact ? (
    <span className="inline-flex items-center gap-2.5 select-none">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={siteConfig.logo.markPath}
        alt={siteConfig.logo.alt}
        className="h-7 w-7 object-contain"
      />
      <span className="font-display text-base font-extrabold tracking-tight text-[#192952]">
        IXHUB
      </span>
    </span>
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={siteConfig.logo.assetPath}
      alt={siteConfig.logo.alt}
      width={160}
      height={52}
      className="h-9 w-auto object-contain sm:h-10"
    />
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      aria-label="IXHUB — Innovexa Hub Home"
      className="inline-flex items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3558F7]"
    >
      {content}
    </Link>
  );
}
