import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AvailabilityBadge } from "@/components/AvailabilityBadge";
import { ProjectCard } from "@/components/ProjectCard";
import { CTA } from "@/components/CTA";
import { Reveal } from "@/components/motion/Reveal";
import { RevealItem } from "@/components/motion/RevealItem";
import { LoadGroup } from "@/components/motion/LoadGroup";
import { projects } from "@/lib/data";

export const metadata: Metadata = {
  title: "All projects | Vukašin Riznić",
  description:
    "Backend and full-stack projects built by Vukašin Riznić: FastAPI, Node.js, Laravel and Next.js applications.",
  alternates: {
    canonical: "/projekti",
  },
};

function projectWord(count: number) {
  return count === 1 ? "project" : "projects";
}

export default function ProjektiPage() {
  return (
    <div className="relative flex flex-1 flex-col bg-surface">
      <LoadGroup
        style={{ maxWidth: "var(--name-width, 80rem)" }}
        className="mx-auto flex w-full items-center justify-between px-5 pb-5 pt-7 sm:px-10 sm:pt-8"
      >
        <RevealItem>
          <Link
            href="/"
            className="group inline-flex items-center gap-2 rounded-full border border-border bg-white py-3 pl-4 pr-5 text-[15px] font-medium text-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <ArrowLeft
              size={16}
              className="transition-transform group-hover:-translate-x-0.5"
            />
            Back
          </Link>
        </RevealItem>
        <RevealItem>
          <AvailabilityBadge />
        </RevealItem>
      </LoadGroup>

      <Reveal
        style={{ maxWidth: "var(--name-width, 80rem)" }}
        className="mx-auto w-full px-5 pb-6 pt-8 sm:px-10"
      >
        <h1 className="font-sans text-[32px] font-semibold uppercase tracking-tight text-foreground sm:text-[56px]">
          /All projects
        </h1>
        <p className="mt-2 text-[15px] font-medium text-[#525252] sm:text-lg">
          {projects.length} {projectWord(projects.length)}
        </p>
      </Reveal>

      <div
        style={{ maxWidth: "var(--name-width, 80rem)" }}
        className="mx-auto w-full px-5 pb-16 sm:px-10 sm:pb-[100px]"
      >
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
          {projects.map((project) => (
            <Reveal key={project.title} className="h-full">
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      </div>

      <CTA />
    </div>
  );
}
