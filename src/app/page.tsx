import { ProjectStrip } from "@/components/project-strip";
import { projects, workYears } from "@/content/projects";
import { site } from "@/content/site";

export default function Home() {
  return (
    <main className="flex-1">
      <noscript>
        <style>{"[data-slice]{clip-path:none!important}"}</style>
      </noscript>
      <ProjectStrip projects={projects} label={site.workLabel} years={workYears} />
    </main>
  );
}
