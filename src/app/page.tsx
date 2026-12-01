import { ImageMarquee } from "@/components/image-marquee";
import { ProjectStrip } from "@/components/project-strip";
import { projects, workYears } from "@/content/projects";
import { site } from "@/content/site";

// The header is in normal flow. This padding is the gap under it: ~48px mobile / ~96px desktop.
// The page scrolls vertically when the screen is shorter than the content.
export default function Home() {
  return (
    <main className="flex flex-1 flex-col pt-12 md:pt-24">
      <noscript>
        <style>{"[data-slice]{clip-path:none!important}"}</style>
      </noscript>
      <ImageMarquee {...site.band} />
      <ProjectStrip projects={projects} label={site.workLabel} years={workYears} />
    </main>
  );
}
