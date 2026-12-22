export const services = [
  {
    title: "Backend & APIs",
    description:
      "REST APIs in FastAPI and Node.js with request validation, streaming endpoints and a clean service layer.",
    image: "/projects/ancora.png",
  },
  {
    title: "Databases",
    description:
      "Relational modeling in PostgreSQL and MySQL, using SQLAlchemy and Prisma for queries, relations and migrations.",
    image: "/projects/mealmuse.jpg",
  },
  {
    title: "Security",
    description:
      "JWT authentication, bcrypt password hashing, email verification and role-based access control.",
    image: "/projects/tahoservice.jpg",
  },
  {
    title: "Integrations",
    description:
      "Third-party APIs and services in production: Google Gemini, Resend, Google Maps and Spoonacular.",
    image: "/projects/dajpeticu.jpg",
  },
  {
    title: "Deployment",
    description:
      "Shipping to production on Vercel, Render and Supabase, with GitHub Actions workflows and basic Docker.",
    image: "/projects/matiola.jpg",
  },
];

export const projects: {
  title: string;
  description: string;
  tags: string[];
  image: string;
  url: string;
  repo: string;
  featured?: boolean;
}[] = [
  {
    title: "Ancora",
    description:
      "AI relationship advisor. FastAPI and PostgreSQL backend with streaming chat endpoints, JWT auth and Google Gemini integration.",
    tags: ["FastAPI", "PostgreSQL", "React"],
    image: "/projects/ancora.png",
    url: "https://ancora-ai.vercel.app",
    repo: "https://github.com/vukasinriznic/ancora",
    featured: true,
  },
  {
    title: "TahoService",
    description:
      "Role-based tachograph servicing app with Client, Technician and Admin dashboards, bookings, diagnostics, repair records and parts inventory.",
    tags: ["Laravel", "PostgreSQL", "PHP"],
    image: "/projects/tahoservice.jpg",
    url: "https://tahoservice.onrender.com/login",
    repo: "https://github.com/vukasinriznic/tahoservice",
    featured: true,
  },
  {
    title: "Daj Peticu",
    description:
      "Production e-commerce store serving 100+ customers, with an order-management API, cart-to-checkout flow and automated emails.",
    tags: ["Next.js", "Supabase", "TypeScript"],
    image: "/projects/dajpeticu.jpg",
    url: "https://www.dajpeticu.shop",
    repo: "https://github.com/vukasinriznic/dajpeticu",
    featured: true,
  },
  {
    title: "MealMuse",
    description:
      "Meal planning app with recipe search, favorites, a weekly planner and shopping lists. RESTful API with Prisma and JWT auth.",
    tags: ["Node.js", "PostgreSQL", "Prisma"],
    image: "/projects/mealmuse.jpg",
    url: "https://mealmuserecipe.vercel.app/login",
    repo: "https://github.com/vukasinriznic/mealmuse",
    featured: true,
  },
  {
    title: "Matiola",
    description: "Online flower shop built with Next.js.",
    tags: ["Next.js", "E-Commerce"],
    image: "/projects/matiola.jpg",
    url: "https://matiola-flowershop.vercel.app",
    repo: "https://github.com/vukasinriznic/matiola_flowershop",
  },
];
