export type CaseStudySection = {
  heading: string;
  paragraphs?: string[];
  steps?: string[];
  decisions?: { title: string; chose: string; cost: string }[];
  bullets?: string[];
};

export type CaseStudy = {
  slug: string;
  title: string;
  summary: string;
  facts: { label: string; value: string }[];
  liveUrl: string;
  sections: CaseStudySection[];
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "dajpeticu",
    title: "Daj Peticu",
    summary:
      "Storefront and order backend for a small business that sells NFC review stands. In production, serving 100+ customers.",
    liveUrl: "https://www.dajpeticu.shop",
    facts: [
      { label: "Role", value: "Co-founder, built the whole stack" },
      { label: "Stack", value: "Next.js, TypeScript, Supabase (PostgreSQL), Resend, Vercel" },
      { label: "Status", value: "Live, 100+ customers" },
      { label: "Source", value: "Private (live commercial store)" },
    ],
    sections: [
      {
        heading: "The problem",
        paragraphs: [
          "Daj Peticu sells NFC stands: a customer taps a phone on the stand, or scans its QR code, and lands on the business's Google review form. The business needed to sell them online with a cart, a checkout and a way to receive orders, paid by cash on delivery, and it is run by two people with no operations budget.",
          "So the backend had to stay small: no admin panel to maintain, no payment provider, and nothing that can lose an order.",
        ],
      },
      {
        heading: "Architecture",
        paragraphs: [
          "One Next.js project: marketing pages, a browser-side cart, a checkout page and a single server-side order endpoint. The endpoint validates the input, prices the cart, stores the order in Supabase (PostgreSQL) and sends two emails through Resend, one to the owner and one to the customer. It runs on Vercel.",
        ],
        steps: [
          "The cart lives in the browser and is sent with the order as JSON.",
          "The checkout form and the server apply the same validation rules, because both import one shared module.",
          "The server checks the request, validates every field again and computes the total itself.",
          "The order is inserted into Supabase. This write is the source of truth.",
          "Only then are the owner notification and the customer confirmation sent. The response does not depend on them.",
        ],
      },
      {
        heading: "Key decisions and trade-offs",
        decisions: [
          {
            title: "Prices are computed on the server",
            chose:
              "The price list is a module shared by the UI and the order endpoint. The request carries no price at all, and the total is recomputed from the line items.",
            cost: "A price change is a code change and a deploy.",
          },
          {
            title: "Lookup tables instead of unit price times quantity",
            chose:
              "The owner sets round totals per quantity (a bundle is cheaper than its parts), and those totals are not always divisible into whole dinars per unit. The charged total always comes straight from the table.",
            cost: "The per-unit price shown in the UI is derived and only for display.",
          },
          {
            title: "Database first, email second",
            chose:
              "The order is stored before any email is sent, so a mail problem can never lose an order.",
            cost: "The customer is not told if a confirmation email fails, so it depends on the owner noticing.",
          },
          {
            title: "Line items stored as a JSON array in the order row",
            chose:
              "An order is always written and read as one unit, so one row per order keeps both sides simple, with no joins.",
            cost: "Per-item reporting needs JSON queries, and products exist only in code.",
          },
          {
            title: "One place for all rules",
            chose:
              "The browser never talks to the database or the email provider. Only the route handler does, with server-only keys, so every rule is in one reviewed place.",
            cost: "The handler is the single point of control, so it has to be right.",
          },
        ],
      },
      {
        heading: "A real-world problem: emails that showed no images",
        paragraphs: [
          "Order emails first used images hot-linked from the new domain, and Gmail's image proxy did not display them. The fix was to embed the logo and product images as small inline attachments (CID) and to build the templates as table-based HTML with inline styles, which is what email clients actually render. The trade-off is about 80 KB of base64 in source.",
        ],
      },
      {
        heading: "A bug that never showed up: email errors that were swallowed",
        paragraphs: [
          "While documenting the project I read how the Resend SDK reports failures: it returns an error value and does not throw. My sending code was wrapped in a try/catch, so a rejected email (a bad key, an unverified domain) never reached the catch and left no trace in production logs. The order itself was always saved, but a failed email would have gone unnoticed.",
          "The fix checks the returned error and logs the mail kind, the error name, the status and a shortened message with email addresses and keys redacted. Six of the 13 sender tests fail on the old code and pass on the new one.",
        ],
      },
      {
        heading: "Testing and CI",
        paragraphs: [
          "159 unit tests cover the pricing tables (with hand-written expected values taken from the price list, not derived from the code), the order validation rules and the email sender with the Resend client mocked. I checked that they catch real mistakes by deliberately breaking the code in four places (a changed price, a wrong comparison, summing the two sizes, mixing sizes in the cart) and confirming each one failed a test.",
          "GitHub Actions runs the type check, ESLint, a production dependency audit and the build in one job, and the tests in a separate job so a red audit never hides test results. The audit also earned its keep: it flagged the framework version, which I updated and verified side by side against the old build (security headers, the order endpoint and image optimization behaved identically).",
        ],
      },
      {
        heading: "What I would build next",
        bullets: [
          "An order status workflow and a small admin view, so the owner is not limited to email and a database table.",
          "A retry for failed emails, with alerting instead of relying on logs.",
          "Automated tests around the order endpoint itself and the UI, which the current unit tests do not cover.",
        ],
      },
      {
        heading: "About the source code",
        paragraphs: [
          "The repository is private because this is a live commercial store. I am happy to walk through the code in an interview.",
        ],
      },
    ],
  },
];

export function getCaseStudy(slug: string) {
  return caseStudies.find((c) => c.slug === slug);
}
