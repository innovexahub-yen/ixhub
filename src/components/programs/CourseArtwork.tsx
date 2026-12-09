import Image from "next/image";

interface CourseArtworkProps {
  programId: string;
  category: string;
  fillHeight?: boolean;
  hideBadge?: boolean;
}

function DomainVectorArtwork({ programId }: { programId: string }) {
  switch (programId) {
    case "data-science":
      return (
        <svg
          viewBox="0 0 640 360"
          className="h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="ds-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#111D3B" />
              <stop offset="100%" stopColor="#192952" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#ds-bg)" />
          <g stroke="#29407A" strokeWidth="1" opacity="0.55">
            <line x1="0" y1="90" x2="640" y2="90" />
            <line x1="0" y1="180" x2="640" y2="180" />
            <line x1="0" y1="270" x2="640" y2="270" />
            <line x1="160" y1="0" x2="160" y2="360" />
            <line x1="320" y1="0" x2="320" y2="360" />
            <line x1="480" y1="0" x2="480" y2="360" />
          </g>
          {/* Analytical Curve & Confidence Band */}
          <path
            d="M70,280 C160,250 210,160 300,175 C390,190 450,95 570,80 L570,130 C450,145 390,235 300,220 C210,205 160,295 70,310 Z"
            fill="#0D9488"
            opacity="0.22"
          />
          <path
            d="M70,295 C160,270 210,180 300,195 C390,210 450,120 570,105"
            fill="none"
            stroke="#2DD4BF"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {[
            [115, 272],
            [190, 212],
            [255, 192],
            [335, 198],
            [425, 148],
            [510, 114],
          ].map(([cx, cy]) => (
            <circle
              key={`${cx}-${cy}`}
              cx={cx}
              cy={cy}
              r="5.5"
              fill="#FFFFFF"
              stroke="#0D9488"
              strokeWidth="2.5"
            />
          ))}
          {/* Notebook Card */}
          <rect
            x="404"
            y="214"
            width="186"
            height="104"
            rx="10"
            fill="#0F172A"
            stroke="#334155"
          />
          <rect x="424" y="236" width="84" height="8" rx="4" fill="#2DD4BF" />
          <rect x="424" y="256" width="142" height="6" rx="3" fill="#475569" />
          <rect x="424" y="272" width="116" height="6" rx="3" fill="#475569" />
          <rect x="424" y="288" width="94" height="6" rx="3" fill="#3558F7" />
        </svg>
      );

    case "data-analytics":
      return (
        <svg
          viewBox="0 0 640 360"
          className="h-full w-full"
          aria-hidden="true"
        >
          <rect width="640" height="360" fill="#132248" />
          <rect
            x="56"
            y="54"
            width="528"
            height="252"
            rx="12"
            fill="#0D1733"
            stroke="#2D4683"
            strokeWidth="1.5"
          />
          {/* Top KPI Pills */}
          <rect
            x="80"
            y="78"
            width="148"
            height="56"
            rx="8"
            fill="#192952"
            stroke="#3558F7"
            strokeOpacity="0.6"
          />
          <rect x="96" y="94" width="58" height="6" rx="3" fill="#93C5FD" />
          <rect x="96" y="110" width="90" height="10" rx="5" fill="#FFFFFF" />

          <rect x="246" y="78" width="148" height="56" rx="8" fill="#192952" />
          <rect x="262" y="94" width="64" height="6" rx="3" fill="#94A3B8" />
          <rect x="262" y="110" width="76" height="10" rx="5" fill="#38BDF8" />

          <rect x="412" y="78" width="148" height="56" rx="8" fill="#192952" />
          <rect x="428" y="94" width="54" height="6" rx="3" fill="#94A3B8" />
          <rect x="428" y="110" width="84" height="10" rx="5" fill="#3558F7" />

          {/* Bar Chart */}
          {[
            { x: 96, h: 62, c: "#334E8E" },
            { x: 140, h: 92, c: "#3558F7" },
            { x: 184, h: 74, c: "#334E8E" },
            { x: 228, h: 118, c: "#38BDF8" },
            { x: 272, h: 86, c: "#3558F7" },
            { x: 316, h: 132, c: "#3558F7" },
          ].map((bar) => (
            <rect
              key={bar.x}
              x={bar.x}
              y={282 - bar.h}
              width="28"
              height={bar.h}
              rx="5"
              fill={bar.c}
            />
          ))}

          {/* SQL Panel */}
          <rect x="382" y="156" width="178" height="126" rx="8" fill="#16254C" />
          <rect x="400" y="176" width="68" height="7" rx="3.5" fill="#93C5FD" />
          <rect x="400" y="196" width="136" height="6" rx="3" fill="#64748B" />
          <rect x="400" y="212" width="118" height="6" rx="3" fill="#64748B" />
          <rect x="400" y="228" width="130" height="6" rx="3" fill="#38BDF8" />
          <rect x="400" y="244" width="90" height="6" rx="3" fill="#64748B" />
        </svg>
      );

    case "python":
      return (
        <svg
          viewBox="0 0 640 360"
          className="h-full w-full"
          aria-hidden="true"
        >
          <rect width="640" height="360" fill="#101B38" />
          <rect
            x="64"
            y="48"
            width="512"
            height="264"
            rx="12"
            fill="#0B132B"
            stroke="#2B4278"
            strokeWidth="1.5"
          />
          <circle cx="92" cy="74" r="5" fill="#F87171" />
          <circle cx="110" cy="74" r="5" fill="#FBBF24" />
          <circle cx="128" cy="74" r="5" fill="#34D399" />
          <line x1="64" y1="94" x2="576" y2="94" stroke="#1E305C" />
          {/* Code Lines */}
          <rect x="92" y="118" width="76" height="8" rx="4" fill="#38BDF8" />
          <rect x="178" y="118" width="142" height="8" rx="4" fill="#E2E8F0" />
          <rect x="118" y="142" width="96" height="8" rx="4" fill="#93C5FD" />
          <rect x="224" y="142" width="160" height="8" rx="4" fill="#64748B" />
          <rect x="118" y="166" width="184" height="8" rx="4" fill="#3558F7" />
          <rect x="144" y="190" width="130" height="8" rx="4" fill="#2DD4BF" />
          <rect x="144" y="214" width="210" height="8" rx="4" fill="#64748B" />
          <rect x="92" y="250" width="150" height="28" rx="6" fill="#162856" stroke="#3558F7" />
          <rect x="108" y="261" width="116" height="6" rx="3" fill="#93C5FD" />
          {/* Module Nodes */}
          <rect x="406" y="128" width="134" height="44" rx="8" fill="#162856" stroke="#2DD4BF" />
          <rect x="424" y="146" width="96" height="8" rx="4" fill="#2DD4BF" />
          <line x1="473" y1="172" x2="473" y2="202" stroke="#3558F7" strokeWidth="2.5" />
          <rect x="406" y="202" width="134" height="44" rx="8" fill="#162856" stroke="#3558F7" />
          <rect x="424" y="220" width="96" height="8" rx="4" fill="#FFFFFF" />
        </svg>
      );

    case "cloud-computing":
      return (
        <svg
          viewBox="0 0 640 360"
          className="h-full w-full"
          aria-hidden="true"
        >
          <rect width="640" height="360" fill="#152347" />
          <g stroke="#29407A" strokeWidth="1" opacity="0.45">
            <circle cx="320" cy="180" r="140" fill="none" />
            <circle cx="320" cy="180" r="95" fill="none" />
          </g>
          {/* Connections */}
          <line x1="170" y1="180" x2="320" y2="110" stroke="#60A5FA" strokeWidth="2" />
          <line x1="170" y1="180" x2="320" y2="250" stroke="#60A5FA" strokeWidth="2" />
          <line x1="320" y1="110" x2="475" y2="180" stroke="#3558F7" strokeWidth="2.5" />
          <line x1="320" y1="250" x2="475" y2="180" stroke="#3558F7" strokeWidth="2.5" />
          {/* Nodes */}
          <rect x="92" y="146" width="120" height="68" rx="10" fill="#0F172A" stroke="#60A5FA" />
          <rect x="112" y="168" width="80" height="8" rx="4" fill="#93C5FD" />
          <rect x="112" y="186" width="52" height="6" rx="3" fill="#475569" />

          <rect x="260" y="72" width="120" height="68" rx="10" fill="#192952" stroke="#3558F7" strokeWidth="2" />
          <rect x="280" y="94" width="80" height="8" rx="4" fill="#FFFFFF" />
          <rect x="280" y="112" width="56" height="6" rx="3" fill="#93C5FD" />

          <rect x="260" y="216" width="120" height="68" rx="10" fill="#192952" stroke="#3558F7" strokeWidth="2" />
          <rect x="280" y="238" width="80" height="8" rx="4" fill="#FFFFFF" />
          <rect x="280" y="256" width="56" height="6" rx="3" fill="#38BDF8" />

          <rect x="432" y="146" width="120" height="68" rx="10" fill="#3558F7" />
          <rect x="452" y="168" width="80" height="8" rx="4" fill="#FFFFFF" />
          <rect x="452" y="186" width="60" height="6" rx="3" fill="#DBEAFE" />
        </svg>
      );

    case "cybersecurity":
    default:
      return (
        <svg
          viewBox="0 0 640 360"
          className="h-full w-full"
          aria-hidden="true"
        >
          <rect width="640" height="360" fill="#0F1C3A" />
          <g stroke="#1E356B" strokeWidth="1">
            <line x1="0" y1="180" x2="640" y2="180" />
            <line x1="320" y1="0" x2="320" y2="360" />
          </g>
          {/* Shield */}
          <path
            d="M320,66 L418,104 L418,184 C418,242 374,284 320,304 C266,284 222,242 222,184 L222,104 Z"
            fill="#162A56"
            stroke="#2DD4BF"
            strokeWidth="3"
          />
          <path
            d="M286,184 L310,208 L358,154"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Telemetry Cards */}
          <rect x="62" y="114" width="124" height="58" rx="8" fill="#132248" stroke="#3558F7" />
          <rect x="78" y="132" width="70" height="6" rx="3" fill="#2DD4BF" />
          <rect x="78" y="148" width="90" height="6" rx="3" fill="#64748B" />

          <rect x="454" y="190" width="124" height="58" rx="8" fill="#132248" stroke="#2DD4BF" />
          <rect x="470" y="208" width="76" height="6" rx="3" fill="#93C5FD" />
          <rect x="470" y="224" width="88" height="6" rx="3" fill="#64748B" />
        </svg>
      );
  }
}

const photoByProgram: Record<string, { src: string; alt: string }> = {
  "ai-ml": {
    src: "/images/course-ai-data.jpg",
    alt: "Applied AI and machine learning analytical workflow on laptop",
  },
  "full-stack": {
    src: "/images/course-software.jpg",
    alt: "Full-stack software engineering workstation with code and web UI",
  },
  "data-analytics": {
    src: "/images/course-analytics.jpg",
    alt: "Executive KPI dashboard, SQL query editor, and business analytics workstation",
  },
};

export function CourseArtwork({
  programId,
  category,
  fillHeight = false,
  hideBadge = false,
}: CourseArtworkProps) {
  const photo = photoByProgram[programId];

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#192952] ${
        fillHeight ? "h-full min-h-[220px]" : "aspect-[16/9]"
      }`}
    >
      {photo ? (
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="h-full w-full transition-transform duration-500 group-hover:scale-105">
          <DomainVectorArtwork programId={programId} />
        </div>
      )}

      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#192952]/70 via-[#192952]/10 to-transparent"
        aria-hidden="true"
      />

      {!hideBadge && (
        <span className="absolute left-3.5 top-3.5 rounded bg-[#192952]/90 px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] uppercase text-white backdrop-blur-sm">
          {category}
        </span>
      )}
    </div>
  );
}
