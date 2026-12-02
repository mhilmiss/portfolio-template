import type { Metadata } from "next";
import { AboutView } from "@/components/about-view";
import { about } from "@/content/about";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: `About — ${site.title}`,
  description: about.paragraphs[0],
};

export default function AboutPage() {
  return <AboutView />;
}
