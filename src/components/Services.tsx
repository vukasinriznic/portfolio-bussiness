"use client";

import { useState } from "react";
import { motion } from "motion/react";
import Image from "next/image";
import { Coffee, Lock, MailCheck, ShieldCheck, UtensilsCrossed } from "lucide-react";
import { brandIcons } from "@/components/icons/brand-icons";
import { SectionLabel } from "@/components/SectionLabel";
import { Reveal } from "@/components/motion/Reveal";
import { fadeUp, viewportOnce } from "@/lib/motion";
import { services, type StackItem } from "@/lib/data";

const ACCORDION_TRANSITION = { duration: 0.5, ease: [0.22, 1, 0.36, 1] } as const;
const ACCORDION_EASE_CSS = "duration-[500ms] ease-[cubic-bezier(0.22,1,0.36,1)]";

const lucideIcons = {
  java: Coffee,
  lock: Lock,
  mail: MailCheck,
  shield: ShieldCheck,
  utensils: UtensilsCrossed,
} as const;

function StackIcon({ icon }: { icon: StackItem["icon"] }) {
  const brand = brandIcons[icon];
  if (brand) {
    return (
      <svg
        viewBox="0 0 24 24"
        role="img"
        aria-hidden
        fill="currentColor"
        className="h-7 w-7 lg:h-9 lg:w-9"
      >
        <path d={brand.path} />
      </svg>
    );
  }
  const Lucide = lucideIcons[icon as keyof typeof lucideIcons];
  return Lucide ? <Lucide aria-hidden strokeWidth={1.5} className="h-7 w-7 lg:h-9 lg:w-9" /> : null;
}

export function Services() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="services"
      className="relative w-full overflow-hidden bg-surface pb-[64px] pt-[96px] sm:pb-[100px] sm:pt-[180px]"
    >
      <SectionLabel text="Stack" />

      <div
        style={{ maxWidth: "var(--name-width, 80rem)" }}
        className="relative mx-auto px-5 sm:px-10"
      >
        <Reveal className="mb-10 text-center sm:mb-12">
          <h2>
            <span className="font-sans inline-block text-[32px] font-semibold uppercase tracking-tight text-foreground sm:text-[56px]">
              /Stack
            </span>
          </h2>
        </Reveal>

        <div className="flex flex-col">
          {services.map((service, index) => {
            const isOpen = openIndex === index;
            return (
              <motion.div
                key={service.title}
                initial="hidden"
                whileInView="show"
                viewport={viewportOnce}
                variants={fadeUp}
              >
              <div
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className={`relative cursor-pointer overflow-hidden border-b border-[#525252] last:border-b-0 transition-all ${ACCORDION_EASE_CSS} ${
                  isOpen ? "rounded-xl bg-[#262626]" : "bg-transparent hover:bg-[#EEEEEE]"
                }`}
              >
                <div
                  className={`flex items-center justify-between gap-4 px-[30px] pt-7 transition-all ${ACCORDION_EASE_CSS} lg:pt-[48px] ${
                    isOpen ? "pb-5 lg:pb-6" : "pb-7 lg:pb-[48px]"
                  }`}
                >
                  <span
                    className={`flex-1 font-sans text-[20px] font-medium uppercase leading-tight tracking-normal transition-[color,max-width] ${ACCORDION_EASE_CSS} sm:truncate sm:text-[36px] lg:text-[64px] ${
                      isOpen
                        ? "text-white md:max-w-[calc(100%-325px)] lg:max-w-[calc(100%-425px)]"
                        : "text-foreground md:max-w-full"
                    }`}
                  >
                    {service.title}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenIndex(isOpen ? null : index);
                    }}
                    className="relative h-7 w-7 shrink-0 sm:h-12 sm:w-12"
                  >
                    <motion.span
                      animate={{
                        opacity: isOpen ? 0 : 1,
                        scale: isOpen ? 0.5 : 1,
                        rotate: isOpen ? 45 : 0,
                      }}
                      transition={ACCORDION_TRANSITION}
                      className="absolute inset-0"
                    >
                      <Image
                        src="/top-right.png"
                        alt=""
                        width={32}
                        height={32}
                        className="absolute inset-0 m-auto h-5 w-5 sm:h-8 sm:w-8"
                      />
                    </motion.span>
                    <motion.span
                      animate={{
                        opacity: isOpen ? 1 : 0,
                        scale: isOpen ? 1 : 0.5,
                        rotate: isOpen ? 0 : -45,
                      }}
                      transition={ACCORDION_TRANSITION}
                      className="absolute inset-0"
                    >
                      <Image
                        src="/close.png"
                        alt=""
                        width={32}
                        height={32}
                        className="absolute inset-0 m-auto h-5 w-5 invert sm:h-8 sm:w-8"
                      />
                    </motion.span>
                  </button>
                </div>

                {/* Icon panel: always mounted, so open and close are plain CSS transitions that run in
                    the same 500ms curve as the row height. Fixed height so tiles never stretch mid-animation. */}
                <div
                  aria-hidden={!isOpen}
                  className={`pointer-events-none absolute right-[105px] top-6 hidden h-[162px] w-52 overflow-hidden rounded-lg bg-white/10 transition-opacity md:block lg:top-[48px] lg:h-[204px] lg:w-72 ${ACCORDION_EASE_CSS} ${
                    isOpen ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <div className="grid h-full grid-cols-2 grid-rows-2 gap-2 p-2 lg:gap-3 lg:p-3">
                    {service.stack.map((item, i) => (
                      <div
                        key={item.label}
                        style={{ transitionDelay: isOpen ? `${150 + i * 60}ms` : "0ms" }}
                        className={`flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-md bg-white/5 px-1 text-white transition-[opacity,transform] ${ACCORDION_EASE_CSS} lg:gap-2 ${
                          isOpen ? "scale-100 opacity-100" : "scale-90 opacity-0"
                        }`}
                      >
                        <StackIcon icon={item.icon} />
                        <span className="max-w-full truncate text-center text-[10px] leading-tight text-[#D3D3D3] lg:text-xs">
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Height animates with grid-template-rows (0fr to 1fr): content stays mounted and the
                    browser interpolates to its natural height, in sync with every other transition here. */}
                <div
                  className={`grid transition-[grid-template-rows] ${ACCORDION_EASE_CSS} ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="min-h-0 overflow-hidden">
                    <div className="md:min-h-[117px] lg:min-h-[148px]">
                      <p
                        className={`w-full px-[30px] pb-6 text-[14px] leading-relaxed text-[#D3D3D3] transition-[opacity,transform] ${ACCORDION_EASE_CSS} sm:text-xl md:w-1/2 lg:pb-[48px] ${
                          isOpen ? "translate-y-0 opacity-100 delay-100" : "-translate-y-1 opacity-0"
                        }`}
                      >
                        {service.description}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
