import type { Metadata, Viewport } from "next";
import { TeamPwaRegister } from "@/components/team/TeamPwaRegister";

export const metadata: Metadata = {
  title: "IXHUB Team Operations",
  description:
    "Internal mobile-friendly PWA for Innovexa Hub CRM, SSP onboarding, tasks, partnerships, and placements.",
  manifest: "/team-manifest.webmanifest",
  robots: {
    index: false,
    follow: false,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "IXHUB Team",
  },
};

export const viewport: Viewport = {
  themeColor: "#192952",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function TeamLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#1E293B]">
      <TeamPwaRegister />
      {children}
    </div>
  );
}
