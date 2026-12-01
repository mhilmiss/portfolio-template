const whatsappNumber = "6281200000000";
const whatsappMessage = "Halo, saya ingin membahas sebuah proyek.";

export const site = {
  name: ["Hilmi", "Portfolio"],
  title: "Hilmi Portfolio",
  description: "Selected work and contact.",
  monogramLabel: "Hi.",
  timeLabel: "Local time",
  timeZone: "Asia/Jakarta",
  workLabel: "Selected work",
  contact: {
    label: "Contact",
    headline: ["got a project?", "let's talk."],
    note: "Based in Bandung, Indonesia. Usually replies within a day.",
    close: "Close",
    copy: "Copy",
    copied: "Copied",
    links: [
      {
        label: "Email",
        value: "hello@example.com",
        href: "mailto:hello@example.com",
        copy: true,
      },
      {
        label: "WhatsApp",
        value: "+62 812 0000 0000",
        href: `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`,
        copy: false,
      },
      {
        label: "Instagram",
        value: "@example",
        href: "https://instagram.com/",
        copy: false,
      },
      {
        label: "LinkedIn",
        value: "in/example",
        href: "https://www.linkedin.com/",
        copy: false,
      },
    ],
  },
  band: {
    src: "/images/sweven-band.webp",
    alt: "Collage of Sweven live photos and lyrics, a Bandung alternative band",
    pausedLabel: "Paused",
    pauseLabel: "Pause image band",
  },
} as const;
