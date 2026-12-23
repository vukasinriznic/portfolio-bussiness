import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { GithubIcon } from "@/components/icons/social-icons";
import { AvailabilityBadge } from "@/components/AvailabilityBadge";
import { CTA } from "@/components/CTA";
import { Reveal } from "@/components/motion/Reveal";
import { RevealItem } from "@/components/motion/RevealItem";
import { LoadGroup } from "@/components/motion/LoadGroup";
import { caseStudies, getCaseStudy } from "@/lib/case-studies";

export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) return {};
  return {
    title: `${study.title} case study | Vukašin Riznić`,
    description: study.summary,
    alternates: { canonical: `/projekti/${study.slug}` },
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();

  return (
    <div className="relative flex flex-1 flex-col bg-surface">
      <LoadGroup
        style={{ maxWidth: "var(--name-width, 80rem)" }}
        className="mx-auto flex w-full items-center justify-between px-5 pb-5 pt-7 sm:px-10 sm:pt-8"
      >
        <RevealItem>
          <Link
            href="/projekti"
            className="group inline-flex items-center gap-2 rounded-full border border-border bg-white py-3 pl-4 pr-5 text-[15px] font-medium text-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-0.5" />
            All projects
          </Link>
        </RevealItem>
        <RevealItem>
          <AvailabilityBadge />
        </RevealItem>
      </LoadGroup>

      <article
        style={{ maxWidth: "var(--name-width, 80rem)" }}
        className="mx-auto w-full px-5 pb-16 pt-8 sm:px-10 sm:pb-[100px]"
      >
        <Reveal>
          <p className="text-[15px] font-medium uppercase tracking-wide text-[#525252]">
            Case study
          </p>
          <h1 className="mt-2 font-sans text-[32px] font-semibold uppercase tracking-tight text-foreground sm:text-[56px]">
            {study.title}
          </h1>
          <p className="mt-4 max-w-3xl text-[16px] leading-relaxed text-[#525252] sm:text-xl">
            {study.summary}
          </p>
          <a
            href={study.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-white px-5 py-3 text-[15px] font-medium text-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            Visit live site
            <ArrowUpRight size={16} />
          </a>
          {study.repoUrl && (
            <a
              href={study.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 ml-3 inline-flex items-center gap-2 rounded-full border border-border bg-white px-5 py-3 text-[15px] font-medium text-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <GithubIcon size={16} />
              View source
            </a>
          )}
        </Reveal>

        <Reveal className="mt-10">
          <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2">
            {study.facts.map((fact) => (
              <div key={fact.label} className="bg-white px-5 py-4">
                <dt className="text-[13px] font-medium uppercase tracking-wide text-[#525252]">
                  {fact.label}
                </dt>
                <dd className="mt-1 text-[16px] text-foreground">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <div className="mt-12 flex max-w-3xl flex-col gap-12">
          {study.sections.map((section) => (
            <Reveal key={section.heading}>
              <section>
                <h2 className="font-sans text-[22px] font-semibold text-foreground sm:text-[30px]">
                  {section.heading}
                </h2>
                {section.paragraphs?.map((p) => (
                  <p key={p} className="mt-4 text-[16px] leading-relaxed text-[#262626] sm:text-lg">
                    {p}
                  </p>
                ))}
                {section.steps && (
                  <ol className="mt-4 list-decimal space-y-2 pl-6 text-[16px] leading-relaxed text-[#262626] sm:text-lg">
                    {section.steps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                )}
                {section.decisions && (
                  <div className="mt-4 flex flex-col gap-4">
                    {section.decisions.map((d) => (
                      <div key={d.title} className="rounded-xl border border-border bg-white p-5">
                        <h3 className="text-[17px] font-semibold text-foreground sm:text-xl">
                          {d.title}
                        </h3>
                        <p className="mt-2 text-[15px] leading-relaxed text-[#262626] sm:text-[17px]">
                          <span className="font-medium">Chose: </span>
                          {d.chose}
                        </p>
                        <p className="mt-2 text-[15px] leading-relaxed text-[#525252] sm:text-[17px]">
                          <span className="font-medium text-[#262626]">Cost: </span>
                          {d.cost}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
                {section.bullets && (
                  <ul className="mt-4 list-disc space-y-2 pl-6 text-[16px] leading-relaxed text-[#262626] sm:text-lg">
                    {section.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
              </section>
            </Reveal>
          ))}
        </div>
      </article>

      <CTA />
    </div>
  );
}
