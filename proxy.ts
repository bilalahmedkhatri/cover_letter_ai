import { NextResponse, type NextRequest } from "next/server";
import { getServerAuth, serverAuthConfigured } from "@/lib/auth/server";
import { localeCodes, resolveRoute } from "@/services/routing";
export async function proxy(request: NextRequest) {
  const part = request.nextUrl.pathname.split("/")[1];
  const supportedLocale = localeCodes.includes(part as (typeof localeCodes)[number]);
  const locale = supportedLocale
    ? part
    : "en";
  const headers = new Headers(request.headers);
  headers.set("x-site-locale", locale);
  // Unknown prefixes otherwise match [locale] and can stream a 200 fallback.
  // Preserve the requested URL while rendering our existing 404 with its status.
  const publicFiles = ["/new-landing-page", "/new-landing-page/conversation-scene.png", "/images/ailettergen-original-under-100kb.webp", "/", "/icon.svg", "/pdf.worker.min.mjs", "/robots.txt", "/sitemap.xml", "/llms.txt", "/opengraph-image", "/yandex_e414fd136d3a26e8.html", "/BingSiteAuth.xml"];
  const reviewRoute = /^\/new-landing-page(?:\/(?:features|guides|compare|pricing|about|privacy|terms|guest-post|login|register|forgot-password|reset-password))?\/?$/.test(request.nextUrl.pathname);
  const missingArticle = supportedLocale && request.nextUrl.pathname.startsWith(`/${locale}/blog/`) && resolveRoute(request.nextUrl.pathname).page === '/404';
  if (missingArticle || (!supportedLocale && !reviewRoute && !publicFiles.includes(request.nextUrl.pathname))) {
    return NextResponse.rewrite(new URL(`/${locale}/__not-found`, request.url), {
      status: 404,
      request: { headers },
    });
  }
  const response = NextResponse.next({ request: { headers } });
  if (request.nextUrl.pathname.startsWith(`/${locale}/dashboard`)) {
    if (!serverAuthConfigured()) return NextResponse.redirect(new URL(`/${locale}/login?unavailable=1`, request.url));
    const protectedResponse = await getServerAuth().middleware({
      loginUrl: `/${locale}/login`,
    })(request);
    if (protectedResponse.status !== 200) return protectedResponse;
    for (const cookie of protectedResponse.cookies.getAll())
      response.cookies.set(cookie);
  }
  return response;
}
export const config = { matcher: ["/((?!api/|_next/).*)"] };
