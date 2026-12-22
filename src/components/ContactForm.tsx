"use client";

import { useState, type FormEvent } from "react";

type Status = "idle" | "sending" | "success" | "error";

const inputClass =
  "w-full rounded-md border border-border bg-white px-4 py-3 text-[14px] sm:text-[16px] text-foreground placeholder:text-[#a2a2a2] transition-colors focus:border-foreground/40 focus:outline-none";

const labelClass = "mb-2 block text-[14px] sm:text-[16px] font-medium text-foreground";

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [startedAt] = useState(() => Date.now());

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("sending");

    const form = e.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: formData.get("name"),
      email: formData.get("email"),
      organization: formData.get("organization"),
      message: formData.get("message"),
      website: formData.get("website"),
      startedAt,
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("failed");

      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-md border border-[#525252] bg-white p-8 text-left shadow-sm sm:p-10">
        <p className="text-[14px] sm:text-[16px] font-semibold text-foreground">Message sent!</p>
        <p className="mt-2 text-[14px] sm:text-[16px] text-[#525252]">
          Thank you, I will get back to you within 24 hours.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-md border border-[#525252] bg-white p-6 shadow-sm sm:p-8"
    >
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      <div className="flex flex-col gap-6">
        <div>
          <label htmlFor="name" className={labelClass}>
            Full name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            placeholder="Jane Doe"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            placeholder="jane@company.com"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="organization" className={labelClass}>
            Company <span className="font-normal text-[#a2a2a2]">(optional)</span>
          </label>
          <input
            id="organization"
            name="organization"
            type="text"
            placeholder="Company name"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="message" className={labelClass}>
            Message
          </label>
          <textarea
            id="message"
            name="message"
            required
            rows={5}
            placeholder="Tell me about the role, the team or the project..."
            className={`${inputClass} resize-none`}
          />
        </div>
      </div>

      <div className="mt-7 flex flex-col items-start gap-3">
        <button
          type="submit"
          disabled={status === "sending"}
          className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-foreground px-7 py-3 text-[14px] sm:text-[16px] font-normal text-background transition-all hover:-translate-y-0.5 hover:bg-foreground/85 hover:shadow-md disabled:pointer-events-none disabled:opacity-60 sm:w-auto"
        >
          {status === "sending" ? "Sending..." : "Send message"}
        </button>

        {status === "error" && (
          <p className="text-sm font-medium text-red-500">
            Something went wrong, please try again or email me directly at{" "}
            <a href="mailto:vukasin.afera@gmail.com" className="underline">
              vukasin.afera@gmail.com
            </a>
            .
          </p>
        )}

        <p className="text-left text-xs text-[#a2a2a2]">
          Looking forward to hearing from you.
        </p>
      </div>
    </form>
  );
}
