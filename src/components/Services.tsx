"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { SectionLabel } from "@/components/SectionLabel";
import { Reveal } from "@/components/motion/Reveal";
import { fadeUp, viewportOnce } from "@/lib/motion";
import { services } from "@/lib/data";

const ACCORDION_TRANSITION = { duration: 0.5, ease: [0.22, 1, 0.36, 1] } as const;
const ACCORDION_EASE_CSS = "duration-[500ms] ease-[cubic-bezier(0.22,1,0.36,1)]";

export function Services() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="services"
      className="relative w-full overflow-hidden bg-surface pb-[64px] pt-[96px] sm:pb-[100px] sm:pt-[180px]"
    >
      {/* Preload every accordion preview image so it's already cached before first click */}
      <div aria-hidden className="invisible absolute h-0 w-0 overflow-hidden">
        {services.map((service) => (
          <Image
            key={service.image}
            src={service.image}
            alt=""
            width={288}
            height={162}
            quality={90}
            sizes="1024px"
            priority
          />
        ))}
      </div>

      <SectionLabel text="Usluge" />

      <div
        style={{ maxWidth: "var(--name-width, 80rem)" }}
        className="relative mx-auto px-5 sm:px-10"
      >
        <Reveal className="mb-10 text-center sm:mb-12">
          <h2>
            <span className="font-sans inline-block text-[32px] font-semibold uppercase tracking-tight text-foreground sm:text-[56px]">
              /Usluge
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
                    className={`flex-1 font-sans text-[20px] font-medium uppercase leading-tight tracking-normal transition-colors ${ACCORDION_EASE_CSS} sm:truncate sm:text-[36px] lg:text-[64px] ${
                      isOpen ? "text-white md:max-w-[calc(100%-325px)] lg:max-w-[calc(100%-425px)]" : "text-foreground"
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

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={ACCORDION_TRANSITION}
                      className="absolute right-[105px] top-6 bottom-6 hidden w-52 overflow-hidden rounded-lg bg-white/10 md:block lg:top-[48px] lg:bottom-[48px] lg:w-72"
                    >
                      <Image
                        src={service.image}
                        alt={service.title}
                        fill
                        quality={90}
                        sizes="1024px"
                        className="object-cover object-top"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      transition={ACCORDION_TRANSITION}
                      className="overflow-hidden"
                    >
                      <p className="w-full px-[30px] pb-6 text-[14px] leading-relaxed text-[#D3D3D3] sm:text-xl md:w-1/2 lg:pb-[48px]">
                        {service.description}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
