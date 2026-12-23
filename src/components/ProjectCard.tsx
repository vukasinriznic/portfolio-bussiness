import Image from "next/image";
import Link from "next/link";
import { FileText } from "lucide-react";
import { GithubIcon } from "@/components/icons/social-icons";
import type { projects } from "@/lib/data";

export function ProjectCard({
  project,
  sizes = "(min-width: 1024px) 42vw, (min-width: 640px) 62vw, 100vw",
}: {
  project: (typeof projects)[number];
  sizes?: string;
}) {
  return (
    <div className="group relative block cursor-pointer overflow-hidden bg-white p-[2px] transition-shadow hover:shadow-md">
      {/* Stretched link: the whole card opens the live site, while the GitHub
          link below sits above it (z-20) so the two links never nest. */}
      <a
        href={project.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${project.title}, open live site`}
        className="absolute inset-0 z-10"
      />

      <div className="relative aspect-video w-full overflow-hidden bg-ghost">
        <Image
          src={project.image}
          alt={project.title}
          fill
          quality={90}
          sizes={sizes}
          className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-black opacity-0 transition-opacity duration-300 group-hover:opacity-20" />

        <div className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-12 w-12 scale-50 items-center justify-center rounded-full border border-border bg-white opacity-0 [transition:opacity_0.28s_ease,scale_0.28s_cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-100 group-hover:opacity-100">
            <Image src="/top-right.png" alt="" width={12} height={12} />
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-4 px-[14px] pt-[28px] pb-[32px] lg:px-[16px] lg:pt-[32px] lg:pb-[36px]">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-3">
            <h3 className="line-clamp-2 min-w-[9rem] flex-1 text-[18px] font-medium text-foreground sm:text-[24px]">
              {project.title}
            </h3>
            <div className="relative z-20 flex shrink-0 items-center gap-2">
              {project.caseStudy && (
                <Link
                  href={`/projekti/${project.caseStudy}`}
                  aria-label={`${project.title} case study`}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3.5 py-1.5 text-[13px] font-medium text-[#262626] transition-colors hover:border-foreground hover:bg-foreground hover:text-background sm:text-[15px]"
                >
                  <FileText size={15} />
                  Case study
                </Link>
              )}
              {project.repo && (
                <a
                  href={project.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.title} source code on GitHub`}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3.5 py-1.5 text-[13px] font-medium text-[#262626] transition-colors hover:border-foreground hover:bg-foreground hover:text-background sm:text-[15px]"
                >
                  <GithubIcon size={15} />
                  Code
                </a>
              )}
            </div>
          </div>
          <p className="text-[14px] leading-relaxed text-[#525252] sm:text-base">
            {project.description}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-border bg-white px-4 py-2 text-[13px] font-normal text-[#262626] sm:text-base"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
