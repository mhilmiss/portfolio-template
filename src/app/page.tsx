import { Suspense } from "react";
import { HomeHero, type HeroSlide } from "@/components/home-hero";
import { frameSrc, projects } from "@/content/projects";

const slides: HeroSlide[] = projects.map((project) => ({
  slug: project.slug,
  title: project.title,
  src: frameSrc(project.cover.src),
  alt: project.cover.alt,
  isNew: project.isNew,
}));

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<HomeHero slides={slides} initialIndex={0} playIntro={false} />}>
        <HeroFromParams searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function HeroFromParams({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"];
}) {
  const params = await searchParams;
  const raw = params.p;
  const slug = Array.isArray(raw) ? raw[0] : raw;
  const found = slides.findIndex((slide) => slide.slug === slug);

  return (
    <HomeHero
      slides={slides}
      initialIndex={found >= 0 ? found : 0}
      playIntro={found < 0}
    />
  );
}
