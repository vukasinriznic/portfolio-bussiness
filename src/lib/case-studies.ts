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
  repoUrl?: string;
  sections: CaseStudySection[];
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "ancora",
    title: "Ancora",
    summary:
      "A full-stack AI relationship-advice app: users hold a streaming conversation with an AI advisor. FastAPI, PostgreSQL and Google Gemini, with tests, Docker and CI.",
    liveUrl: "https://ancora-ai.vercel.app",
    repoUrl: "https://github.com/vukasinriznic/ancora",
    facts: [
      { label: "Role", value: "Solo project, designed and built end to end" },
      { label: "Stack", value: "FastAPI, PostgreSQL, SQLAlchemy, Google Gemini, React" },
      { label: "Hosting", value: "Vercel, Render, Supabase (free tiers)" },
      { label: "Quality", value: "18 pytest tests, Docker, GitHub Actions CI" },
    ],
    sections: [
      {
        heading: "The problem",
        paragraphs: [
          "I wanted to learn how to build an AI chat with streaming replies. Relationships were a personal enough topic that per-user context would actually matter, so the backend has to own accounts, conversation history, the AI calls and email, and none of that can live in the browser.",
        ],
      },
      {
        heading: "Architecture",
        paragraphs: [
          "A React single-page app talks to a FastAPI backend. The backend owns authentication (JWT, email verification, password reset), the data in PostgreSQL, the calls to Google Gemini and the transactional email. The advisor's persona and reply style are defined as a system prompt in the backend.",
        ],
        steps: [
          "A signed-in user sends a message and the backend stores it first.",
          "The backend asks Gemini for a reply and relays it to the browser as a stream while it is generated.",
          "When the stream finishes, the assistant message is stored. A failed reply is never stored.",
        ],
      },
      {
        heading: "Key decisions and trade-offs",
        decisions: [
          {
            title: "Raw streamed text instead of Server-Sent Events",
            chose:
              "The reply is a chunked text response read with a fetch stream reader. It is simple on both ends and needs no event framework.",
            cost: "There is no structured event channel, so errors are signalled with an in-band sentinel marker at the end of the stream.",
          },
          {
            title: "Transactional email over HTTPS, not SMTP",
            chose:
              "The host blocks outbound SMTP, so production sends verification and password-reset mail through Brevo's HTTP API, falls back to SMTP locally and finally prints the link to the console.",
            cost: "A third-party API dependency, and one more code path to keep working.",
          },
          {
            title: "Free-tier hosting with workarounds in code",
            chose:
              "The app runs at no cost. A scheduled GitHub Actions job pings a health endpoint that runs a trivial database query, which keeps both the backend awake and the database from auto-pausing.",
            cost: "The first request after a long idle still takes a while, and the setup depends on free-tier limits.",
          },
          {
            title: "A server that starts without its database",
            chose:
              "Table creation at startup is wrapped so the service still comes up and answers health checks, then reconnects when the database returns.",
            cost: "Tables are created with create_all instead of versioned migrations, which I list below as something to change.",
          },
        ],
      },
      {
        heading: "A bug I found by thinking about failure: orphaned messages",
        paragraphs: [
          "If the AI reply fails before any text arrives, the user's message is already stored with no assistant reply after it. Gemini requires strictly alternating roles, so the next call in that chat would fail on two consecutive user messages and the conversation would be stuck.",
          "The fix does not touch the stored history, so the UI still shows every message. A helper only chooses what is sent to the model, keeping the last message from each run of same-role messages. A failed reply is never saved: on error the stream ends with the sentinel marker and the assistant message is skipped. Tests cover both the dedupe helper and the failed-reply path.",
        ],
      },
      {
        heading: "Another real bug: shapes that jumped on mobile",
        paragraphs: [
          "The animated background shapes moved to new positions while scrolling on phones. Hiding and showing the browser's URL bar changes the viewport height and fires a resize event, and the canvas re-randomised its shapes on every resize. The fix rebuilds the shapes only when the width changes.",
        ],
      },
      {
        heading: "Testing and CI",
        paragraphs: [
          "18 pytest tests cover the auth flow, chat ownership isolation (another user's chat returns 404), streaming including the failed-reply path, the account-deletion cascade and the dedupe helper. I removed the ownership check on purpose to confirm the isolation test fails without it, then restored it. The suite runs on SQLite locally and on PostgreSQL in CI.",
          "GitHub Actions runs the tests against a Postgres service, builds the backend Docker image and checks the health endpoint through docker-compose, and builds the frontend.",
        ],
      },
      {
        heading: "What I would do differently",
        bullets: [
          "Async database access: the message route is async but uses a synchronous SQLAlchemy session, so its database calls block the event loop.",
          "Rate limiting on the auth and AI endpoints, which have none today.",
          "Alembic migrations in place of create_all at startup, so schema changes are versioned and reviewable.",
          "A frontend test suite, and fixing the two lint errors so lint can gate CI.",
        ],
      },
    ],
  },
  {
    slug: "mealmuse",
    title: "MealMuse",
    summary:
      "A meal planner: search recipes, save favorites, fill a weekly grid and get a shopping list. Express, Prisma and PostgreSQL, with 99 integration tests against a real database.",
    liveUrl: "https://mealmuserecipe.vercel.app/login",
    repoUrl: "https://github.com/vukasinriznic/mealmuse",
    facts: [
      { label: "Role", value: "Solo project, designed and built end to end" },
      { label: "Stack", value: "Node.js, Express 5, Prisma, PostgreSQL, React" },
      { label: "Hosting", value: "Vercel, Render, Neon (free tiers)" },
      { label: "Quality", value: "99 integration tests, Docker, GitHub Actions CI" },
    ],
    sections: [
      {
        heading: "The problem",
        paragraphs: [
          "Planning a week of meals and then writing the shopping list by hand is repetitive. MealMuse lets a signed-in user search recipes through the Spoonacular API, save favorites, place recipes into a Monday to Sunday grid with breakfast, lunch and dinner slots, and get a shopping list generated from that week's plan. I built it to automate those chores and to practise React, Express and Prisma on a real problem.",
        ],
      },
      {
        heading: "Architecture",
        paragraphs: [
          "A React single-page app talks to an Express 5 API in TypeScript. The API uses Prisma on PostgreSQL, authenticates with bcrypt-hashed passwords and stateless JWTs, and calls Spoonacular only from the server so the API key never reaches the browser. The database has three tables, User, MealPlan and Favorite, and three migrations.",
        ],
      },
      {
        heading: "Key decisions and trade-offs",
        decisions: [
          {
            title: "Proxy Spoonacular through the API",
            chose:
              "The browser calls my API and the server adds the Spoonacular key, because a key in the client bundle is public.",
            cost: "Every recipe view is a live upstream call, so the free quota is the main scaling limit, and there is no caching yet.",
          },
          {
            title: "Store recipe IDs, not recipe content",
            chose:
              "Meal plans and favorites keep only the Spoonacular recipe ID. Nothing has to be kept in sync and the schema stays small.",
            cost: "The favorites page makes one upstream request per favorite, and the shopping list fetches every recipe in the week.",
          },
          {
            title: "Handle Render's cold start in the client",
            chose:
              "A retry interceptor and a banner tell the user the server is starting. I did not use a keep-alive ping because my free-tier projects share one monthly allowance of hours, and I did not pay for a plan because this is a portfolio project.",
            cost: "The first request after idle can take 25 to 50 seconds, and the retry applies to every method, including POST.",
          },
          {
            title: "Zod validation and integration tests against real PostgreSQL",
            chose:
              "Zod schemas run as route middleware, and the tests use Vitest and Supertest against a real database with only the Spoonacular call mocked.",
            cost: "The tests need a running PostgreSQL and take a few seconds longer. The risks here are in queries, constraints and per-user filtering, which a mocked ORM cannot show.",
          },
        ],
      },
      {
        heading: "The hardest problem: the first request after idle looked like a broken site",
        paragraphs: [
          "The page loaded instantly from the CDN, but the first real action failed. Calling the login endpoint with bad credentials returned a normal 400 in about 640 ms when the server was awake, so the application and the database were healthy.",
          "The cause was Render's free plan: it suspends the service after about 15 minutes without traffic, and while it wakes up (measured at roughly 25 to 50 seconds) it answers with its own HTML loading page instead of JSON, so the client received HTML where it expected an API response.",
          "The fix is a response interceptor that treats a 502 or 503, a missing response or an HTML response as the server waking up. It retries the same request up to six times, with delays from 4 to 15 seconds (about 55 seconds in total), and a fixed banner explains what is happening.",
          "A second-order effect: because the client retries on 502 and 503, an API that forwarded Spoonacular's own 503 would have triggered the same 55-second loop. The recipe proxy therefore maps upstream failures to 429, 404 or 500 and never to 502 or 503, and a test pins that.",
        ],
      },
      {
        heading: "Bugs I found and fixed with tests",
        paragraphs: [
          "Each of these was reproduced by a failing test before it was fixed.",
        ],
        bullets: [
          "The Prisma schema was missing two columns that the migration history had already created, so the next migration would have dropped them. The migration diff showed DROP COLUMN before the fix and no difference after.",
          "When the Spoonacular quota ran out, its error was returned with HTTP 200 and the UI showed an empty list. It now returns 429.",
          "Missing or malformed input went straight to Prisma and caused 500s. It is now rejected up front with a 400 that names the field.",
          "Favorites had no uniqueness on user and recipe. Eight concurrent toggles left four rows in a test run, and a unique index plus a cleanup migration fixed it.",
          "The favorites toggle raced with itself: two requests could both find the favorite and both delete it, and the second threw a not-found error. My first concurrency test passed locally and failed in CI, because it only fails when the requests interleave. Running it 20 times locally reproduced it (16 of 20 runs failed). The delete is now idempotent, and a second test runs 10 rounds of 20 concurrent toggles.",
        ],
      },
      {
        heading: "What I would do differently",
        bullets: [
          "Cache Spoonacular responses, or store a snapshot of the title, image and ingredients on first use, so the quota is not spent on repeat views.",
          "Replace the token in localStorage with an httpOnly cookie, add refresh or revocation, and rate-limit login and register.",
          "Add client tests, starting with the retry interceptor, and email verification.",
          "Handle units in the shopping list instead of summing amounts by ingredient name.",
        ],
      },
    ],
  },
  {
    slug: "tahoservice",
    title: "TahoService",
    summary:
      "A role-based tachograph servicing app: clients book services, technicians record diagnostics and repairs, administrators manage parts and reports. Laravel and PostgreSQL, with 91 feature tests.",
    liveUrl: "https://tahoservice.onrender.com/login",
    repoUrl: "https://github.com/vukasinriznic/tahoservice",
    facts: [
      { label: "Role", value: "Built the application and later hardened it" },
      { label: "Stack", value: "Laravel 12, PHP, PostgreSQL, Blade" },
      { label: "Hosting", value: "Render (Docker), Supabase PostgreSQL (free tiers)" },
      { label: "Quality", value: "91 feature tests, 323 assertions" },
    ],
    sections: [
      {
        heading: "The problem",
        paragraphs: [
          "A tachograph service shop has a small, strict workflow: a client books a service for a vehicle, a technician records a diagnostic and then a repair with the seal number and the spare parts used, and an administrator keeps the parts inventory and reads summary reports. Each role must see only what it needs, and the stock must never go wrong.",
        ],
      },
      {
        heading: "Architecture",
        paragraphs: [
          "A server-rendered Laravel 12 application with Blade views and three roles stored on the user: client, technician and administrator. Eloquent talks to PostgreSQL in production, MariaDB or MySQL locally, and an in-memory SQLite database in the tests. It runs as a Docker service on Render with the database on Supabase.",
        ],
        steps: [
          "A client books a service request. Its status starts as booked.",
          "A technician saves a diagnostic. The request moves to diagnostic finished and the technician is assigned to it.",
          "The technician saves a repair with the work done, the seal number and the parts used. This is accepted only from the diagnostic-finished status.",
          "Saving the repair decrements the stock and marks the request done, all in one database transaction.",
        ],
      },
      {
        heading: "Key decisions and trade-offs",
        decisions: [
          {
            title: "Server-rendered Blade instead of an SPA and an API",
            chose:
              "The whole workflow is forms and lists, so Blade keeps the code small and there is one deployable.",
            cost: "There is no API to reuse from another client.",
          },
          {
            title: "A role enum plus one middleware",
            chose:
              "Role middleware on route groups is easy to read and audit, and per-record rules such as who owns a request are written in the controllers.",
            cost: "It is coarse. Ownership rules live in controllers rather than in policies.",
          },
          {
            title: "Stock is decremented inside a transaction with row locks",
            chose:
              "Saving a repair locks the request and each part row. Insufficient stock or a wrong status aborts the whole save, so a failure never leaves a half-written repair.",
            cost: "The locks only matter on PostgreSQL and MySQL. The tests run on SQLite, which ignores them, so concurrent behaviour is not tested.",
          },
          {
            title: "Report averages computed in PHP",
            chose:
              "The average processing time is calculated from the rows instead of with a database date-difference function, so one query works on SQLite, MySQL and PostgreSQL.",
            cost: "Fine for a small table. A large one would need per-driver SQL.",
          },
        ],
      },
      {
        heading: "Real bugs found and fixed",
        paragraphs: [
          "I went back through the application with a tester's eye and every fix below has a test that failed before the fix.",
        ],
        bullets: [
          "A client could open another client's service request by changing the ID in the address. Clients can now open only their own, while staff can open any.",
          "The reports page used a MySQL-only date function, so it failed on PostgreSQL. It now computes the average in PHP, and I confirmed the page loads on the production database.",
          "The active-technicians figure always showed 0 because it counted the wrong relation. It now counts through the assigned technician and shows the real number.",
          "Saving a repair is now one transaction that checks the request status, rejects a quantity below 1 and insufficient stock, and decrements the stock only when everything is valid.",
          "A diagnostic is accepted only for a booked request, and booking with an existing vehicle requires that the vehicle belongs to that client.",
          "Several Breeze controllers redirected to a route that did not exist and returned a 500. They now redirect to the home page.",
        ],
      },
      {
        heading: "Replacing generated tests with real ones",
        paragraphs: [
          "The first tests were generated by a scaffolding tool and no longer matched the application: four of the files depended on a package that was not installed, so the whole suite crashed before running a single test. I replaced them with role-based feature tests: every role against 15 pages, ownership rules, the repair workflow with a rollback on insufficient stock, the reports and the admin CRUD. 91 tests with 323 assertions now pass in about ten seconds.",
        ],
      },
      {
        heading: "Honesty about what is not built",
        paragraphs: [
          "My earlier notes claimed the app generates PDF sealing certificates. When I checked the code, there is no PDF library and the column that would hold a path is never written or read. I corrected the claim everywhere, including this portfolio, and the README lists it under not implemented. The same section lists the other gaps: no CI, a Docker image that runs as root on a development server, and forms that can be opened in any status even though saving is checked.",
        ],
      },
      {
        heading: "What I would do differently",
        bullets: [
          "Run the tests in CI against PostgreSQL, so database-specific behaviour such as the row locks is actually exercised.",
          "Store sessions in the database. They live on the container's disk, so a restart logs everyone out and a form opened before it fails with a 419 error.",
          "Move ownership rules into policies and add real PDF certificate generation, which the workflow clearly needs.",
        ],
      },
    ],
  },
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
