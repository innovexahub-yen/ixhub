import Image from "next/image";

interface CourseArtworkProps {
  programId: string;
  category: string;
  title?: string;
}

const imageByProgram: Record<string, { src: string; alt: string }> = {
  "ai-ml": {
    src: "/images/course-ai-data.jpg",
    alt: "Applied AI and machine learning analytical workflow on laptop",
  },
  "data-science": {
    src: "/images/course-ai-data.jpg",
    alt: "Data science modeling charts and code notebooks",
  },
  "data-analytics": {
    src: "/images/course-ai-data.jpg",
    alt: "Data analytics charts, notebooks, and structured reporting",
  },
  "full-stack": {
    src: "/images/course-software.jpg",
    alt: "Full-stack software engineering workstation with code and web UI",
  },
  python: {
    src: "/images/course-software.jpg",
    alt: "Software programming environment and structured code editor",
  },
  "cloud-computing": {
    src: "/images/hero-workspace.jpg",
    alt: "Engineering collaboration on cloud architecture and deployment",
  },
  cybersecurity: {
    src: "/images/course-software.jpg",
    alt: "Application security engineering and system review workstation",
  },
};

export function CourseArtwork({ programId, category }: CourseArtworkProps) {
  const media = imageByProgram[programId] || {
    src: "/images/course-software.jpg",
    alt: category,
  };

  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#192952]">
      <Image
        src={media.src}
        alt={media.alt}
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#192952]/70 via-[#192952]/10 to-transparent"
        aria-hidden="true"
      />
      <span className="absolute left-3.5 top-3.5 rounded bg-[#192952]/90 px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] uppercase text-white backdrop-blur-sm">
        {category}
      </span>
    </div>
  );
}
