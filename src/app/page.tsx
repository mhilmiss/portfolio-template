import { ImageMarquee } from "@/components/image-marquee";
import { ProjectStrip } from "@/components/project-strip";
import { projects, workYears } from "@/content/projects";
import { site } from "@/content/site";

// Top padding leaves ~48px (mobile) / ~96px (desktop) between the header text and the band.
// The page scrolls vertically when the screen is shorter than the content.
export default function Home() {
  return (
    <main className="flex flex-1 flex-col pt-[107px] md:pt-[170px]">
      <noscript>
        <style>{"[data-slice]{clip-path:none!important}"}</style>
      </noscript>
      <ImageMarquee {...site.band} />
      <ProjectStrip projects={projects} label={site.workLabel} years={workYears} />
    </main>
  );
}
