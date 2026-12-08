import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { NextProject } from "@/components/next-project";
import { RevealImage } from "@/components/reveal-image";
import { RollText } from "@/components/roll-text";
import { frameSrc, getNextProject, getProject, projects, type Project } from "@/content/projects";

const focusRing =
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#cc9933]";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  return { title: `${project.title}, ${project.client}` };
}

export default function WorkPage({ params }: PageProps<"/work/[slug]">) {
  return (
    <main className="flex flex-1 flex-col">
      <noscript>
        <style>{"[data-frame]{clip-path:none!important}"}</style>
      </noscript>
      <Suspense>
        <CaseStudy params={params} />
      </Suspense>
    </main>
  );
}

async function CaseStudy({ params }: { params: PageProps<"/work/[slug]">["params"] }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const next = getNextProject(slug);
  if (!next) notFound();

  const meta = [
    { label: "Year", value: String(project.year) },
    { label: "Client", value: project.client },
    { label: "Role", value: project.role },
    { label: "Services", value: project.services.join(", ") },
  ];

  return (
    <>
      <div className="px-4 pt-8 md:px-6 md:pt-12">
        <Link
          href={`/?p=${slug}`}
          className={`group inline-block min-h-11 -my-[calc((2.75rem-1lh)/2)] self-start py-[calc((2.75rem-1lh)/2)] text-[13px] leading-[1.1] tracking-[0.02em] text-muted uppercase md:my-0 md:min-h-0 md:py-0 ${focusRing}`}
        >
          <RollText>← All work</RollText>
        </Link>
      </div>
      <h1
        data-case-title=""
        className="mt-6 px-4 font-serif text-[44px] leading-[0.92] tracking-[-0.03em] lowercase md:mt-8 md:px-6 md:text-[112px]"
      >
        {project.title}
      </h1>

      <div className="mt-10 md:mt-16">
        <RevealImage
          src={frameSrc(project.cover.src)}
          alt={project.cover.alt}
          sizes="100vw"
          priority
          immediate
          caseCover
          className="aspect-[4/3] w-full md:aspect-auto md:h-[70vh] md:min-h-[320px]"
        />
      </div>

      <div className="mt-16 grid gap-12 px-4 md:mt-28 md:grid-cols-3 md:gap-x-6 md:px-6">
        <dl className="border-b border-muted/40">
          {meta.map((item) => (
            <div key={item.label} className="border-t border-muted/40 py-4">
              <dt className="text-[13px] leading-[1.1] tracking-[0.02em] text-muted uppercase">
                {item.label}
              </dt>
              <dd className="mt-1.5 text-[18px] leading-[1.4]">{item.value}</dd>
            </div>
          ))}
          {project.liveUrl ? (
            <div className="border-t border-muted/40 py-4">
              <dt className="text-[13px] leading-[1.1] tracking-[0.02em] text-muted uppercase">
                Site
              </dt>
              <dd className="mt-1.5 text-[18px] leading-[1.4]">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`group inline-block ${focusRing}`}
                >
                  <RollText>Visit site</RollText>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </dd>
            </div>
          ) : null}
        </dl>
        <p className="font-serif text-[28px] leading-[1.2] text-pretty md:col-span-2 md:border-t md:border-muted/40 md:pt-4 md:text-[40px] md:leading-[1.15]">
          {project.intro}
        </p>
      </div>

      {project.chapters.map((chapter, index) => (
        <section key={chapter.title}>
          <div
            className={`border-t border-muted/40 px-4 pt-8 md:grid md:grid-cols-3 md:gap-x-6 md:px-6 md:pt-12 ${
              index === 0 ? "mt-20 md:mt-32" : "mt-10 md:mt-16"
            }`}
          >
            <div className="md:col-span-2 md:col-start-2">
              <h2 className="font-serif text-[36px] leading-[0.95] tracking-[-0.03em] lowercase md:text-[56px]">
                {chapter.title}
              </h2>
              <div className="mt-6 max-w-[62ch] space-y-4 text-[16px] leading-[1.5] md:text-[18px]">
                {chapter.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>
          <ChapterImages project={project} index={index} />
        </section>
      ))}

      <figure className="mt-20 border-t border-muted/40 px-4 pt-20 pb-10 md:mt-32 md:px-6 md:pt-32 md:pb-16">
        <blockquote className="max-w-[20ch] font-serif text-[28px] leading-[1.2] text-pretty md:max-w-[28ch] md:text-[40px] md:leading-[1.15]">
          {project.quote.text}
        </blockquote>
        <figcaption className="mt-10 flex items-center gap-4 text-[13px] leading-[1.1] tracking-[0.02em] uppercase">
          <span className="h-px w-12 shrink-0 bg-accent" aria-hidden />
          <span>{project.quote.name}</span>
          <span className="text-muted">{project.quote.role}</span>
        </figcaption>
      </figure>

      <div className="border-t border-muted/40">
        <NextProject slug={next.slug} title={next.title} coverSrc={next.cover.src} />
      </div>
    </>
  );
}

function ChapterImages({ project, index }: { project: Project; index: number }) {
  if (index === 0) {
    const image = project.images[0];
    return (
      <div className="mt-16 md:mt-24">
        <RevealImage
          src={frameSrc(image.src)}
          alt={image.alt}
          sizes="100vw"
          className="h-[48vh] min-h-[240px] md:h-[62vh]"
        />
      </div>
    );
  }

  if (index === 1) {
    return (
      <div className="mt-16 grid gap-3 md:mt-24 md:grid-cols-2">
        {project.images.slice(1, 3).map((image) => (
          <RevealImage
            key={image.src}
            src={frameSrc(image.src)}
            alt={image.alt}
            sizes="(min-width: 768px) 50vw, 100vw"
            className="h-[68vw] md:h-[46vh]"
          />
        ))}
      </div>
    );
  }

  return null;
}
