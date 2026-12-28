import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const segments = request.nextUrl.pathname.split("/");
  if (segments[1]?.toLowerCase() !== "events") return NextResponse.next();

  const canonical = [...segments];
  canonical[1] = "events";
  if (canonical[2]) canonical[2] = canonical[2].toLowerCase();
  if (canonical[3]) canonical[3] = canonical[3].toLowerCase();

  const pathname = canonical.join("/");
  if (pathname === request.nextUrl.pathname) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = pathname;
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: ["/((?!_next/|api/).*)"],
};
