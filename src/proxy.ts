import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { projects } from "@/content/projects";

const slugs = new Set(projects.map((project) => project.slug));

// Cache Components sends the shell before notFound() can set a status, so an
// unknown /work slug would stay HTTP 200. Reject it here, before streaming.
export function proxy(request: NextRequest) {
  const match = request.nextUrl.pathname.match(/^\/work\/([^/]+)\/?$/);
  if (!match) return NextResponse.next();

  const slug = decodeURIComponent(match[1]);
  if (slugs.has(slug)) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = "/__not-found";
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: "/work/:path*",
};
