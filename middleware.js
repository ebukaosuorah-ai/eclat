/**
 * Routing middleware (Edge, default runtime). The account route uses a cookie-presence
 * pre-filter for /account (D-09). If the `session` cookie is entirely
 * absent, redirect straight into the sign-in flow before the static
 * (stale-looking) page can flash. This is a UX optimization only, never
 * the authoritative access check — it never queries the database, and a
 * forged/expired `session=` cookie value simply falls through to the
 * client-side GET /api/auth/session check, which is authoritative
 * (RESEARCH.md Pitfall 6).
 */
import { next } from '@vercel/functions'
import { editorialStories, isPublished } from './src/data/editorial.js'
import { allRoutes } from './src/data/seo.js'
import { SITE } from './src/data/seo-site.js'
import { sitemap } from './src/data/sitemap.js'

export const config = {
  matcher: ['/account', '/sitemap.xml', '/art-room/:path*', '/48-hours-in/:path*', '/cultural-icons/:path*', '/the-edit/:path*'],
}

function hasSessionCookie(cookieHeader) {
  if (!cookieHeader) return false
  // Boundary-aware match: `session=` at the very start of the header, or
  // immediately following a `; ` separator — avoids false-positives on
  // cookie names that merely end with "session" (e.g. `other_session=`).
  return /(^|; )session=/.test(cookieHeader)
}

export default function middleware(request) {
  const pathname = new URL(request.url).pathname.replace(/\/+$/, '').replace(/\/index(?:\.html)?$/, '')
  if (pathname === '/sitemap.xml') {
    return new Response(sitemap(allRoutes(), SITE), {
      headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'no-store' },
    })
  }
  if (pathname !== '/account') {
    const story = editorialStories.find(item => item.path === pathname)
    if (story && !isPublished(story)) {
      return new Response('Story not found', {
        status: 404,
        headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
      })
    }
    return next()
  }

  const cookieHeader = request.headers.get('cookie')

  if (!hasSessionCookie(cookieHeader)) {
    return Response.redirect(new URL('/api/auth/google?return_to=/account', request.url), 302)
  }

  return next()
}
