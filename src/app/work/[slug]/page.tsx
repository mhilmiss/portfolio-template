import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RollText } from "@/components/roll-text";
import { getProject, projects } from "@/content/projects";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  return project ? { title: `${project.title}, ${project.client}` } : {};
}

export default function WorkPage({ params }: PageProps<"/work/[slug]">) {
  return (
    <main className="flex flex-1 flex-col justify-end px-4 pt-32 pb-12 md:px-6 md:pb-16">
      <Link
        href="/"
        className="group self-start text-[13px] leading-[1.1] tracking-[0.02em] text-muted uppercase outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <RollText>Back to work</RollText>
      </Link>
      <Suspense>
        <ProjectDetails params={params} />
      </Suspense>
    </main>
  );
}

async function ProjectDetails({
  params,
}: {
  params: PageProps<"/work/[slug]">["params"];
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const meta = [
    { label: "Year", value: String(project.year) },
    { label: "Client", value: project.client },
    { label: "Role", value: project.role },
    { label: "Services", value: project.services.join(", ") },
  ];

  return (
    <>
      <h1 className="mt-6 font-serif text-[44px] leading-[0.95] tracking-[-0.03em] lowercase md:text-[112px]">
        {project.title}
      </h1>
      <div className="mt-10 grid gap-10 md:mt-16 md:grid-cols-4 md:gap-6">
        <dl className="md:col-span-1">
          {meta.map((item) => (
            <div key={item.label} className="border-t border-muted/40 py-3">
              <dt className="text-[13px] leading-[1.1] tracking-[0.02em] text-muted uppercase">
                {item.label}
              </dt>
              <dd className="mt-1.5 text-base md:text-[18px]">{item.value}</dd>
            </div>
          ))}
        </dl>
        <p className="max-w-[36ch] text-base leading-[1.45] md:col-span-2 md:col-start-3 md:text-[18px]">
          {project.summary}
        </p>
      </div>
    </>
  );
}
