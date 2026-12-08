export type ProjectImage = {
  src: string;
  alt: string;
};

export type Chapter = {
  title: string;
  paragraphs: string[];
};

export type Project = {
  slug: string;
  title: string;
  client: string;
  year: number;
  role: string;
  services: string[];
  summary: string;
  cover: ProjectImage;
  /** Optional. Home hero thumbs with this flag show a small NEW label. */
  isNew?: boolean;
  intro: string;
  chapters: Chapter[];
  images: ProjectImage[];
  quote: { text: string; name: string; role: string };
  liveUrl?: string;
};

function unsplash(id: string) {
  return `https://images.unsplash.com/photo-${id}?w=1200&h=1200&fit=crop&crop=entropy&q=80`;
}

/** Wider crop for the case-page bands. The home strip keeps the square URL. */
export function frameSrc(src: string) {
  return src.replace("w=1200&h=1200", "w=2000&h=1250");
}

function shot(id: string, alt: string): ProjectImage {
  return { src: unsplash(id), alt };
}

const records: Omit<Project, "liveUrl">[] = [
  {
    slug: "kosankita",
    title: "Boarding house listings",
    client: "KosanKita",
    year: 2026,
    role: "Fullstack developer",
    services: ["Listing search", "Map view", "Owner dashboard"],
    summary:
      "Students filter rooms near campus by price and facilities on a map. Owners update availability from a small dashboard instead of reposting on Instagram.",
    cover: shot(
      "1643897903946-b7ddb32c4780",
      "Plain Bangkok kos room with a single bed, side table, and barred window light",
    ),
    intro:
      "KosanKita lists rooms around Universitas Indonesia and the campuses beside it in Depok. Students filter by monthly rent, a private bathroom, and the walk to class. Owners mark a room taken from their phone, and the listing leaves the map the same day.",
    chapters: [
      {
        title: "Posted as stories",
        paragraphs: [
          "Owners used to post a room as an Instagram story: five photos, a price, and a WhatsApp number. A student who asked two days later often found it gone, or still listed after someone had paid the deposit.",
          "The same bedroom circulated in three group chats with three different prices. Nobody could tell which number was current.",
        ],
      },
      {
        title: "A map with a rent filter",
        paragraphs: [
          "Every open room sits on a map of Depok. A filter for rent under Rp 1.500.000 and kamar mandi dalam cuts the list to what a student can actually pay. Each pin opens the photos, the house rules, and a WhatsApp button with the room name already typed.",
        ],
      },
      {
        title: "The room leaves the map",
        paragraphs: [
          "When an owner marks a room filled, it leaves the map within a minute. They no longer re-upload the same photos every Sunday. In the first month, 40 of the 60 listed rooms were updated from the dashboard instead of from a story.",
        ],
      },
    ],
    images: [
      shot(
        "1710651984071-4ca1d2faf9d9",
        "Long tiled boarding-house hallway with a row of room doors and warm ceiling light",
      ),
      shot(
        "1661053600169-ae97a970c54c",
        "Student working on a laptop at a small desk under warm lamps in Ho Chi Minh City",
      ),
      shot(
        "1663675550975-4e92ecb28c71",
        "Narrow kos corridor with polished tiles, lockers, and daylight at the far end",
      ),
    ],
    quote: {
      text: "I stopped answering ‘masih ada, kak?’ at midnight. The map answers for me.",
      name: "Rina Hartati",
      role: "Owner, Kosan Melati",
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
    cover: shot("1506126613408-eca07ce68773", "Woman meditating cross-legged at sunrise"),
    intro:
      "Ruang Napas is a studio in Dago, Bandung, with six classes a day and twenty mats. The site shows the week ahead and how many spots are left. A class pack is a set of credits, and each booking lands on the instructor’s Google Calendar.",
    chapters: [
      {
        title: "Mats that ran out",
        paragraphs: [
          "Members booked by WhatsApp, and the front desk kept a second list in a notebook. On Saturday the vinyasa class filled, then two more people arrived because the chat still said there was room.",
        ],
      },
      {
        title: "Spots left, on the week",
        paragraphs: [
          "The schedule is one week, six rows, with the count of mats still free. Booking takes a credit off a class pack. When the count hits zero, the button changes to a waitlist and the desk stops promising a mat.",
          "Members can see tomorrow before they leave the house, which is what the Instagram highlight never quite did.",
        ],
      },
      {
        title: "One calendar, not two",
        paragraphs: [
          "Each class is written to the instructor’s Google Calendar when someone books, and removed if they cancel before noon. The desk retired the notebook after three weeks. The Saturday class still fills. It just fills once.",
        ],
      },
    ],
    images: [
      shot("1544367567-0f2fcb009e0b", "Person holding a standing yoga pose on a mat"),
      shot("1545205597-3d9d02c29597", "Close view of a person stretching on a yoga mat"),
      shot("1518611012118-696072aa579a", "Woman stretching both arms overhead in a studio"),
    ],
    quote: {
      text: "I used to check the notebook, the chat, and my calendar. Now I check my calendar.",
      name: "Ayu Lestari",
      role: "Instructor",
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
    cover: shot("1604335399105-a0c585fd81a1", "Row of washing machines in a laundromat"),
    intro:
      "Kilat Laundry is a kiloan shop in Tebet. Every receipt now carries a QR code that opens the order: washing, drying, or ready for pickup. Customers check it on their phone. Nothing has to be installed.",
    chapters: [
      {
        title: "A number on a paper slip",
        paragraphs: [
          "The old receipt was a handwritten number. Customers called the counter to ask if their clothes were done, usually in the hour before the shop closed, when the staff were folding.",
        ],
      },
      {
        title: "The receipt becomes a link",
        paragraphs: [
          "The counter prints a receipt with a QR code and a short link. Scanning it opens a page for that order only: the kilos, the status, and the shop’s hours. The page works like a small site on the phone, so there is no app to download.",
          "Staff move an order along with two taps. Washing, drying, ready. The customer’s page changes with them.",
        ],
      },
      {
        title: "The counter stopped calling back",
        paragraphs: [
          "In the second week the shop counted the ‘sudah jadi?’ calls. They dropped from a few dozen a day to a handful, mostly from regulars who still prefer the phone. The folding hour got quieter.",
        ],
      },
    ],
    images: [
      shot("1517677208171-0bc6725a3e60", "Clothes hanging to dry on a line"),
      shot("1610557892470-55d9e80c0bce", "Front-loading washing machine in a laundry room"),
      shot("1483985988355-763728e1935b", "Rack of hanging clothes in a small shop"),
    ],
    quote: {
      text: "People still come at five. They just don’t call first.",
      name: "Budi Santoso",
      role: "Owner, Kilat Laundry",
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
    cover: shot("1509440159596-0249088772ff", "Freshly baked loaves of bread"),
    intro:
      "Roti Rumah bakes sourdough and roti sobek from a home kitchen in Bekasi. Customers reserve tomorrow’s bread before 8pm and pay online. At close, the bakers print one list and bake that, instead of guessing from chat messages.",
    chapters: [
      {
        title: "Bread sold from a chat",
        paragraphs: [
          "Orders arrived as WhatsApp messages through the evening, some paid by transfer, some promised for the morning. The baker copied names into a note and still baked a few extra loaves that nobody collected.",
        ],
      },
      {
        title: "Orders close at 8pm",
        paragraphs: [
          "The site lists what is baking tomorrow and closes the form at 20.00. Payment goes through a gateway, so a reserved loaf is a paid loaf. After close, the kitchen sees quantities: twelve sourdough, thirty sobek, eight cinnamon.",
          "There is no cart left open overnight. If you miss 8pm, you are buying the day after.",
        ],
      },
      {
        title: "One bake list",
        paragraphs: [
          "The night printout is the only list in the kitchen. Uncollected bread dropped in the first month because an order no longer existed without payment. The group chat is still there. It is no longer the order book.",
        ],
      },
    ],
    images: [
      shot("1549931319-a545dcf3bc73", "Loaves of bread arranged on a bakery table"),
      shot("1555507036-ab1f4038808a", "A scored loaf of bread on a wooden board"),
      shot("1517433367423-c7e5b0f35086", "Sourdough loaves cooling on a rack"),
    ],
    quote: {
      text: "I bake what the paper says. I stopped baking extras for people who might come.",
      name: "Sari Wulandari",
      role: "Baker",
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
    cover: shot(
      "1465495976277-4387d4b0b4c6",
      "Couple holding hands with wedding rings and flowers",
    ),
    intro:
      "Sekar and Bima invited 400 guests to a reception in Bandung. Each guest got their own link, with the date, the map, and an RSVP. The couple exported one list and sent it to the venue, instead of tallying replies from five family chats.",
    chapters: [
      {
        title: "Four hundred names in a spreadsheet",
        paragraphs: [
          "The guest list started as a spreadsheet shared between both families. Replies came back as voice notes and forwarded messages. A week before the day, nobody agreed on the number of chairs.",
        ],
      },
      {
        title: "A link for each guest",
        paragraphs: [
          "Each name got a link with the guest’s name already on the page. The RSVP asked how many seats, and whether they would stay for the evening. A guest who opened a forwarded link still saw their own name, not a blank form.",
          "The page is one address per person. There is no login.",
        ],
      },
      {
        title: "The list the venue asked for",
        paragraphs: [
          "The couple downloaded a spreadsheet of replies and sent it to the venue three days out. 312 guests had answered. The remaining names stayed marked as no reply, which the families then chased themselves. The venue set 320 chairs.",
        ],
      },
    ],
    images: [
      shot(
        "1466978913421-dad2ebd01d17",
        "Bride and groom laughing with guests at an outdoor reception",
      ),
      shot(
        "1540553016722-983e48a2cd10",
        "Family group sharing food at long tables under a tent",
      ),
      shot("1520854221256-17451cc331bf", "Bride in a white dress standing by a window"),
    ],
    quote: {
      text: "We stopped counting chairs in the family group. The sheet already had the number.",
      name: "Sekar Annisa",
      role: "Bride",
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
    cover: shot("1594882645126-14020914d58d", "Runner silhouetted against the evening sky"),
    intro:
      "Lari Pagi is a weekend club that meets at Gelora Bung Karno. The dashboard pulls each member’s week from Strava: distance, pace, and a board ordered by kilometres. The group chat stopped being a pile of screenshots.",
    chapters: [
      {
        title: "Screenshots in the group chat",
        paragraphs: [
          "After every long run, members posted a photo of their watch. The chat filled up, and anyone who joined late could not tell who had actually come on Sunday.",
        ],
      },
      {
        title: "A week of distance",
        paragraphs: [
          "Connecting Strava once is enough. The page shows this week’s kilometres, a simple pace line, and a board for the club. It updates when Strava does. Nobody uploads a picture.",
          "A member with a private account stays off the board. The page says so, instead of showing a zero.",
        ],
      },
      {
        title: "The chat went quiet",
        paragraphs: [
          "Sunday nights got shorter. People still send the meeting point and the occasional photo of breakfast. The watch faces moved to the dashboard, which is where a new member looks first.",
        ],
      },
    ],
    images: [
      shot("1476480862126-209bfaa8edc8", "Runner on an empty road at dawn"),
      shot("1552674605-db6ffd4facb5", "Group of runners on a city road"),
      shot("1571008887538-b36bb32f4571", "Runner mid-stride on an outdoor track"),
    ],
    quote: {
      text: "I still run. I just don’t photograph my watch afterwards.",
      name: "Dimas Pratama",
      role: "Club member",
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
    cover: shot("1599351431202-1e0f0137899a", "Barber trimming a client's beard"),
    intro:
      "Kota Barber is a two-chair shop in Surabaya. Customers pick a barber and a 30-minute slot. The shop sees the day on a tablet by the mirror, and a reminder goes out on WhatsApp the evening before.",
    chapters: [
      {
        title: "A queue on a whiteboard",
        paragraphs: [
          "Walk-ins wrote their name on a board and waited. Regulars who had asked for a Saturday slot in the group chat still turned up to find the chair taken, because the message had been buried.",
        ],
      },
      {
        title: "A barber and a half hour",
        paragraphs: [
          "The booking page shows today and the next six days, split into half hours, with each barber in his own column. A taken slot is gone. Choosing one asks for a name and a phone number, then sends a WhatsApp confirmation.",
          "The tablet by the mirror is that same day, large enough to read from the chair.",
        ],
      },
      {
        title: "Reminders on WhatsApp",
        paragraphs: [
          "At 19.00 the shop sends a short reminder for the next day’s bookings. No-shows on Saturday dropped from a few a week to the odd one. The whiteboard is still on the wall. It is used for walk-ins only.",
        ],
      },
    ],
    images: [
      shot("1503951914875-452162b0f3f1", "Barber working in a shop with mirrors"),
      shot("1621605815971-fbc98d665033", "Close portrait of a man with a trimmed beard"),
      shot("1585747860715-2ba37e788b70", "Barber tools laid out on a dark towel"),
    ],
    quote: {
      text: "Saturday used to be a guess. Now the tablet is the day.",
      name: "Fajar Nugroho",
      role: "Owner, Kota Barber",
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
    cover: shot("1555939594-58d7cb561ad1", "Table spread of home-cooked dishes"),
    intro:
      "Bu Sri sells sambal and snacks from a kitchen in Yogyakarta. The catalog is a set of products with a price and a photo. Each one opens WhatsApp with the order already written, which replaced the voice notes she used to transcribe by hand.",
    chapters: [
      {
        title: "Orders by voice note",
        paragraphs: [
          "Customers sent a voice note: two jars of terasi, one of bawang, pickup Saturday. Bu Sri replayed them in the evening and wrote the list in a book. A noisy note got ordered twice, or not at all.",
        ],
      },
      {
        title: "A catalog that writes the message",
        paragraphs: [
          "Each product has a photo, the weight, and the price. The button opens WhatsApp to her number with a message already filled in: the product, the quantity the customer picked, and a line for the name.",
          "Photos are sized before they go on the page, so a jar photographed on a phone does not take half a minute to appear.",
        ],
      },
      {
        title: "Saturday, without the notes",
        paragraphs: [
          "Saturday pickup is still the busy day. The messages arrive as text she can read once. The voice notes have not disappeared entirely. The regulars who still send them are now the exception.",
        ],
      },
    ],
    images: [
      shot("1473093295043-cdd812d0e601", "Food cooking in a pan on a home stove"),
      shot("1556910103-1c02745aae4d", "Kitchen counter with ingredients laid out"),
      shot("1504674900247-0877df9cc836", "A bowl of food on a wooden table"),
    ],
    quote: {
      text: "I can read an order while the pan is on. I could not do that with a voice note.",
      name: "Sri Rahayu",
      role: "Cook, Dapur Bu Sri",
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
    cover: shot("1504307651254-35680f356dfd", "Construction workers on a building site"),
    intro:
      "PT Arsa Bangun Persada is a contractor in Semarang. The site is a short profile in Indonesian and English, plus a gallery of finished buildings. The office updates a project from a headless CMS when a job is handed over.",
    chapters: [
      {
        title: "A PDF and a phone number",
        paragraphs: [
          "Clients asked for company documents and got a PDF by email, often an old one. The project list in it still showed a site that had finished two years earlier, with no photos.",
        ],
      },
      {
        title: "Projects the office can edit",
        paragraphs: [
          "A project is a name, a year, a city, and a few photographs. Staff add one in the CMS when the site is handed over, and it appears in the gallery without a developer. The Indonesian and English pages share those photos.",
          "The pages carry a plain title and description so a search for the company name finds this site rather than a directory listing.",
        ],
      },
      {
        title: "Two languages, one gallery",
        paragraphs: [
          "The office keeps one set of project photos and writes the caption twice. New work from the last year is on the site now, which is what they send instead of the PDF. The phone number is still on the page. It is no longer the whole profile.",
        ],
      },
    ],
    images: [
      shot("1541888946425-d81bb19240f5", "Building frame under construction against the sky"),
      shot("1503387762-592deb58ef4e", "Concrete building exterior with a grid of windows"),
      shot(
        "1571902943202-507ec2618e8f",
        "Workers on scaffolding at a mid-rise building site",
      ),
    ],
    quote: {
      text: "When a client asks what we have built, I send the site. The PDF was always out of date.",
      name: "Agus Wirawan",
      role: "Project admin",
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
    cover: shot("1442512595331-e89e73853f31", "Barista pouring water over a coffee dripper"),
    intro:
      "Kopi Senja is a neighbourhood cafe in Kotabaru, Yogyakarta. The page has the menu, the hours, and a map. The menu is a Google Sheet the owner already edited for the staff, so a price change does not wait on anyone else.",
    chapters: [
      {
        title: "The menu lived on Instagram",
        paragraphs: [
          "Drinks were a highlight of stories, and the address was in the bio. A new customer looking for whether the cafe was open on Monday had to scroll. The Monday hours had changed, and the bio had not.",
        ],
      },
      {
        title: "A page the owner already edits",
        paragraphs: [
          "The sheet has a column for the drink, the price, and whether it is on today. The page reads that sheet. When the owner marks es kopi susu as sold out, the line stays on the page with the price struck through, which is what the barista tells the room anyway.",
          "Hours and the map are on the same page, under the menu, not in a bio.",
        ],
      },
      {
        title: "Hours, a map, the day’s drinks",
        paragraphs: [
          "The owner updates the sheet from the counter laptop. The page follows. Regulars still come from the neighbourhood. New customers can see that the cafe is open, where it is, and what is actually on.",
        ],
      },
    ],
    images: [
      shot("1495474472287-4d71bcdd2085", "Cup of coffee with latte art on a wooden table"),
      shot(
        "1598371839696-5c5bb00bdc28",
        "Neighbourhood warung with a simple counter and stools",
      ),
      shot("1509042239860-f550ce710b93", "Roasted coffee beans in a scoop"),
    ],
    quote: {
      text: "I already had the sheet for the staff. The page just reads it.",
      name: "Laras Putri",
      role: "Owner, Kopi Senja",
    },
  },
];

export const projects: Project[] = records;

const years = projects.map((project) => project.year);
export const workYears = `${Math.min(...years)}—${Math.max(...years)}`;

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

/** The following project, wrapping from the last back to the first. */
export function getNextProject(slug: string) {
  const index = projects.findIndex((project) => project.slug === slug);
  if (index < 0) return undefined;
  return projects[(index + 1) % projects.length];
}
