export type Project = {
  slug: string;
  title: string;
  client: string;
  year: number;
  role: string;
  services: string[];
  summary: string;
  cover: { src: string; alt: string };
};

function unsplash(id: string) {
  return `https://images.unsplash.com/photo-${id}?w=1200&h=1200&fit=crop&crop=entropy&q=80`;
}

export const projects: Project[] = [
  {
    slug: "kosankita",
    title: "Boarding house listings",
    client: "KosanKita",
    year: 2026,
    role: "Fullstack developer",
    services: ["Listing search", "Map view", "Owner dashboard"],
    summary:
      "Students filter rooms near campus by price and facilities on a map. Owners update availability from a small dashboard instead of reposting on Instagram.",
    cover: {
      src: unsplash("1505693416388-ac5ce068fe85"),
      alt: "Bright bedroom with a made bed and a window",
    },
  },
  {
    slug: "ruang-napas",
    title: "Yoga class booking",
    client: "Ruang Napas Studio",
    year: 2026,
    role: "Frontend developer",
    services: ["Class schedule", "Membership booking", "Calendar sync"],
    summary:
      "A weekly schedule with live spot counts and class-pack memberships, synced to each instructor's Google Calendar.",
    cover: {
      src: unsplash("1506126613408-eca07ce68773"),
      alt: "Woman meditating cross-legged at sunrise",
    },
  },
  {
    slug: "kilat-laundry",
    title: "Laundry order tracking",
    client: "Kilat Laundry",
    year: 2026,
    role: "Fullstack developer",
    services: ["Order tracking", "Status notifications", "PWA"],
    summary:
      "Every receipt has a QR code that opens the order status, from washing to ready for pickup, without installing an app.",
    cover: {
      src: unsplash("1604335399105-a0c585fd81a1"),
      alt: "Row of washing machines in a laundromat",
    },
  },
  {
    slug: "roti-rumah",
    title: "Bakery pre-order site",
    client: "Roti Rumah",
    year: 2025,
    role: "Fullstack developer",
    services: ["Pre-order system", "Payment gateway", "Order dashboard"],
    summary:
      "Customers reserve tomorrow's bread before 8pm and pay online. The bakers print one bake list each night.",
    cover: {
      src: unsplash("1509440159596-0249088772ff"),
      alt: "Freshly baked loaves of bread",
    },
  },
  {
    slug: "sekar-bima",
    title: "Digital wedding invitation",
    client: "Sekar & Bima",
    year: 2025,
    role: "Fullstack developer",
    services: ["Invitation site", "RSVP form", "Guest list export"],
    summary:
      "A personal invitation link for each of 400 guests, with RSVP and a guest list the couple sent straight to the venue.",
    cover: {
      src: unsplash("1465495976277-4387d4b0b4c6"),
      alt: "Couple holding hands with wedding rings and flowers",
    },
  },
  {
    slug: "lari-pagi",
    title: "Running club dashboard",
    client: "Lari Pagi Club",
    year: 2025,
    role: "Frontend developer",
    services: ["Dashboard UI", "Strava API", "Charts"],
    summary:
      "Weekly distance, pace trends and a club leaderboard pulled from Strava, so members stop posting screenshots in the group chat.",
    cover: {
      src: unsplash("1594882645126-14020914d58d"),
      alt: "Runner silhouetted against the evening sky",
    },
  },
  {
    slug: "kota-barber",
    title: "Barbershop booking",
    client: "Kota Barber Co.",
    year: 2025,
    role: "Fullstack developer",
    services: ["Booking flow", "Admin dashboard", "WhatsApp reminders"],
    summary:
      "Customers pick a barber and a 30-minute slot. The shop sees the day's queue on a tablet and sends reminders through WhatsApp.",
    cover: {
      src: unsplash("1599351431202-1e0f0137899a"),
      alt: "Barber trimming a client's beard",
    },
  },
  {
    slug: "dapur-bu-sri",
    title: "Home kitchen catalog",
    client: "Dapur Bu Sri",
    year: 2024,
    role: "Frontend developer",
    services: ["Product catalog", "WhatsApp ordering", "Image optimisation"],
    summary:
      "A catalog for a family sambal and snack business. Each product opens a ready-made WhatsApp order, which replaced orders by voice note.",
    cover: {
      src: unsplash("1555939594-58d7cb561ad1"),
      alt: "Table spread of home-cooked dishes",
    },
  },
  {
    slug: "arsa-bangun",
    title: "Company profile",
    client: "PT Arsa Bangun Persada",
    year: 2024,
    role: "Frontend developer",
    services: ["Company profile", "Project gallery", "Basic SEO"],
    summary:
      "A bilingual profile for a mid-size contractor, with a project gallery the admin team updates from a headless CMS.",
    cover: {
      src: unsplash("1504307651254-35680f356dfd"),
      alt: "Construction workers on a building site",
    },
  },
  {
    slug: "kopi-senja",
    title: "Cafe landing page",
    client: "Kopi Senja",
    year: 2024,
    role: "Frontend developer",
    services: ["Landing page", "Responsive layout", "Menu from Google Sheets"],
    summary:
      "A one-page site for a neighbourhood cafe in Yogyakarta: menu, opening hours and a map. The menu comes from a Google Sheet the owner already edits.",
    cover: {
      src: unsplash("1442512595331-e89e73853f31"),
      alt: "Barista pouring water over a coffee dripper",
    },
  },
];

const years = projects.map((project) => project.year);
export const workYears = `${Math.min(...years)}—${Math.max(...years)}`;

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
