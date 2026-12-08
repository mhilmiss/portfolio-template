import { HomeHero, type HeroSlide } from "@/components/home-hero";
import { ProjectList } from "@/components/project-list";
import { frameSrc, projects } from "@/content/projects";

const slides: HeroSlide[] = projects.map((project) => ({
  slug: project.slug,
  title: project.title,
  src: frameSrc(project.cover.src),
  alt: project.cover.alt,
  isNew: project.isNew,
}));

// The slide comes from ?p=, so the page waits for that instead of painting slide 01 first.
export const instant = false;

export default async function Home({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const raw = params.p;
  const slug = Array.isArray(raw) ? raw[0] : raw;
  const found = slides.findIndex((slide) => slide.slug === slug);

  return (
    <main className="flex flex-1 flex-col">
      <HomeHero
        key={found >= 0 ? slides[found].slug : "intro"}
        slides={slides}
        initialIndex={found >= 0 ? found : 0}
        playIntro={found < 0}
      />
      <ProjectList
        projects={projects.map((project) => ({
          slug: project.slug,
          title: project.title,
          year: project.year,
          type: project.services[0] ?? "",
          image: project.cover.src,
        }))}
      />
    </main>
  );
}
