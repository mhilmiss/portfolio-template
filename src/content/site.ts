const whatsappNumber = "6281200000000";
const whatsappMessage = "Halo, saya mau tanya soal website...";

export const site = {
  wordmark: "hilmi",
  tagline: "web studio · bandung",
  title: "Hilmi Portfolio",
  description: "Selected work and contact.",
  timeLabel: "Local time",
  panelTimeLabel: "BANDUNG · WIB",
  timeZone: "Asia/Jakarta",
  workLabel: "Selected work",
  contact: {
    label: "Contact",
    headline: ["got a project?", "let's talk."],
    note: "Based in Bandung, Indonesia. Usually replies within a day.",
    close: "Close",
    copy: "Copy",
    copied: "COPIED",
    links: [
      {
        label: "WhatsApp",
        value: "+62 812 0000 0000",
        href: `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`,
        copy: false,
        cue: "chat on WhatsApp",
        arrow: "→",
        offSite: false,
      },
      {
        label: "Email",
        value: "hello@example.com",
        href: "mailto:hello@example.com",
        copy: true,
        arrow: "→",
        offSite: false,
      },
      {
        label: "Instagram",
        value: "@example",
        href: "https://instagram.com/",
        copy: false,
        arrow: "↗",
        offSite: true,
      },
      {
        label: "LinkedIn",
        value: "in/example",
        href: "https://www.linkedin.com/",
        copy: false,
        arrow: "↗",
        offSite: true,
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