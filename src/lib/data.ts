export type StackItem = { label: string; icon: string };

export const services: {
  title: string;
  description: string;
  stack: StackItem[];
}[] = [
  {
    title: "Backend & APIs",
    description:
      "REST APIs in FastAPI and Node.js with request validation, streaming endpoints and a clean service layer.",
    stack: [
      { label: "FastAPI", icon: "fastapi" },
      { label: "Node.js", icon: "nodejs" },
      { label: "Java", icon: "java" },
      { label: "Laravel", icon: "laravel" },
    ],
  },
  {
    title: "Databases",
    description:
      "Relational modeling in PostgreSQL and MySQL, using SQLAlchemy and Prisma for queries, relations and migrations.",
    stack: [
      { label: "PostgreSQL", icon: "postgresql" },
      { label: "MySQL", icon: "mysql" },
      { label: "Prisma", icon: "prisma" },
      { label: "SQLAlchemy", icon: "sqlalchemy" },
    ],
  },
  {
    title: "Security",
    description:
      "JWT authentication, bcrypt password hashing, email verification and role-based access control.",
    stack: [
      { label: "JWT", icon: "jwt" },
      { label: "bcrypt", icon: "lock" },
      { label: "Email verification", icon: "mail" },
      { label: "RBAC", icon: "shield" },
    ],
  },
  {
    title: "Integrations",
    description:
      "Third-party APIs and services in production: Google Gemini, Resend, Google Maps and Spoonacular.",
    stack: [
      { label: "Google Gemini", icon: "gemini" },
      { label: "Resend", icon: "resend" },
      { label: "Google Maps", icon: "googlemaps" },
      { label: "Spoonacular", icon: "utensils" },
    ],
  },
  {
    title: "Deployment",
    description:
      "Shipping to production on Vercel, Render and Supabase, with GitHub Actions workflows and basic Docker.",
    stack: [
      { label: "Vercel", icon: "vercel" },
      { label: "Render", icon: "render" },
      { label: "GitHub Actions", icon: "githubactions" },
      { label: "Docker", icon: "docker" },
    ],
  },
];

export const projects: {
  title: string;
  description: string;
  tags: string[];
  image: string;
  url: string;
  repo?: string;
  caseStudy?: string;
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
    caseStudy: "ancora",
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
    caseStudy: "tahoservice",
    featured: true,
  },
  {
    title: "Daj Peticu",
    description:
      "Production e-commerce store serving 100+ customers, with an order-management API, cart-to-checkout flow and automated emails.",
    tags: ["Next.js", "Supabase", "TypeScript"],
    image: "/projects/dajpeticu.jpg",
    url: "https://www.dajpeticu.shop",
    caseStudy: "dajpeticu",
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
    caseStudy: "mealmuse",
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
