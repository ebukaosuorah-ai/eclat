import { journal } from './journal.js'
import { features } from './discovery.js'
import { SITE, editions, writings } from './content.js'
import { editorialImage, editorialStories } from './editorial.js'

const DEFAULT_OG = '/assets/images/og/eclat-official-20261227-v2.webp'

/** Per-route <head> metadata. Consumed at runtime by useSeo() and at build time by prerender.js. */
export const staticSeo = {
  '/saved': {title:'Saved for later — ÉCLAT',description:'Your personal reading list on this device.',robots:'noindex,follow'},
  '/explore': {title:'Explore ÉCLAT — People, Style, Travel and Culture',description:'Browse the ÉCLAT collection by subject, from architecture and fine dining to watchmaking, fashion and travel.',og:DEFAULT_OG},
  '/search': {title:'Search ÉCLAT',description:'Find ÉCLAT stories, books, editions and essays.',robots:'noindex,follow'},
  '/': {
    title: 'ÉCLAT Lifestyle Magazine — People, Style, Travel & Culture',
    description:
      'Discover extraordinary people, unforgettable places and the art of living well. Explore African and international style, food, design and culture with ÉCLAT.',
    og: DEFAULT_OG,
  },
  '/archive': {
    title: 'The Archive — Éclat',
    description:
      'Two issues of Éclat so far, and everything that comes next. Covers are free to browse; full issues open with a subscription.',
    og: DEFAULT_OG,
  },
  '/cultural-icons': {
    title: 'Cultural Icons — Éclat',
    description: 'Explore Éclat’s portraits of people who shaped literature, sport, visual art, film, fashion and music.',
    og: DEFAULT_OG,
  },
  '/48-hours-in/lagos': {
    title: '48 Hours in Lagos — Éclat',
    description: 'An Éclat weekend guide to Lagos with Nigerian art, jollof on Victoria Island and a morning at Lekki Conservation Centre.',
    og: '/assets/images/travel/lagos-victoria-island.jpg',
    type: 'article',
  },
  '/the-table': {
    title: 'The ÉCLAT Table — Beyond the Plate',
    description: 'Discover remarkable chefs, signature dishes, culinary traditions and destination dining with ÉCLAT.',
    og: '/assets/images/features/cracked-open-chef-efi.jpg',
  },
  '/the-edit': {
    title: 'The ÉCLAT Edit — The Art of Living Well',
    description: 'Explore watchmaking, couture, bespoke tailoring, vineyards, coffee, cars, interiors and bicycles through ÉCLAT’s lifestyle stories.',
    og: DEFAULT_OG,
  },
  '/art-room': {
    title: 'The Art Room — Éclat',
    description: 'Look closer at Henry Ossawa Tanner’s The Annunciation in the first Art Room feature from Éclat.',
    og: '/assets/images/art-room/tanner-annunciation.webp',
  },
  '/books': {
    title: 'Books — Éclat',
    description:
      'Books and cultural stories by Ebuka Osuorah, read aloud in the subscriber library. The first spread of each is free.',
    og: DEFAULT_OG,
  },
  '/books/under-the-baobab': {
    title: 'Under the Baobab — Éclat',
    description: 'Download 54 stories and 162 proverbs from across Africa, a free gift from ÉCLAT Magazine and LaDidiér.',
    og: '/downloads/under-the-baobab-cover.jpg',
  },
  '/writings': {
    title: 'Writings — Éclat',
    description: 'Essays, reportage and two collections from the Éclat archive, oldest to newest.',
    og: DEFAULT_OG,
  },
  '/videos': {
    title: 'Videos — Éclat',
    description:
      'Speeches, moments and street culture — a short reel of American history, told in its own voice.',
    og: DEFAULT_OG,
  },
  '/subscribe': {
    title: 'Subscribe — Éclat',
    description:
      'Full archive, all books, every essay, and each new edition as it publishes. $9/month or $84/year.',
    og: DEFAULT_OG,
    robots: 'noindex,follow',
  },
  '/subscribe/success': {
    title: 'Subscription confirmed — Éclat',
    description: 'Your Éclat subscription is being confirmed.',
    og: DEFAULT_OG,
    robots: 'noindex,follow',
  },
  '/account': {
    title: 'Your Account — Éclat',
    description: 'Manage your Éclat subscription, plan and billing history.',
    og: DEFAULT_OG,
    robots: 'noindex,nofollow',
  },
  '/404': {
    title: 'Page not found — Éclat',
    description: 'That page has moved or never existed.',
    og: DEFAULT_OG,
    robots: 'noindex,follow',
  },
}

export const editionSeo = (ed) => ({
  title: `${ed.title} — Éclat No. ${ed.no}`,
  description: ed.blurb,
  // Uses the shared card while cover artwork is outstanding, so shared links
  // always resolve to an image that exists. Once the files listed in
  // public/assets/images/MANIFEST.md are in place, swap this to `ed.img` to get
  // a per-edition social card.
  og: DEFAULT_OG,
  type: 'article',
})

export const writingSeo = (w) => ({
  title: `${w.title} — Éclat`,
  description: w.dek,
  og: DEFAULT_OG,
  type: 'article',
})

export const editorialSeo = (story) => ({
  title: `${story.seo?.title || story.title} — ÉCLAT`,
  description: story.seo?.description || story.dek,
  og: story.seo?.image || editorialImage(story),
  robots: story.seo?.noindex ? 'noindex,follow' : undefined,
  type: 'article',
})

/** Every prerenderable path, with its resolved metadata. */
export function allRoutes() {
  const out = Object.entries(staticSeo).map(([path, meta]) => ({
    path,
    meta: path === '/' ? { ...meta, jsonLd: siteJsonLd() } : meta,
  }))
  for (const ed of editions) {
    out.push({ path: `/editions/${ed.no}`, meta: { ...editionSeo(ed), jsonLd: editionJsonLd(ed) } })
  }
  for (const w of writings) {
    out.push({ path: `/writings/${w.slug}`, meta: writingSeo(w) })
  }
  for (const story of editorialStories) {
    out.push({ path: story.path, meta: editorialSeo(story), publishAt: story.publishAt })
  }
  for (const {path,meta} of [...features,...journal]) out.push({path,meta})
  return out
}

/** JSON-LD for the site as a whole; injected on the home page. */
export function siteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Periodical',
    name: SITE.name,
    description: SITE.tagline,
    url: SITE.url,
    inLanguage: SITE.locale,
    issn: undefined,
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    hasPart: editions.slice(0, 6).map((e) => ({
      '@type': 'PublicationIssue',
      issueNumber: e.no,
      name: e.title,
      datePublished: e.date,
      url: `${SITE.url}/editions/${e.no}`,
    })),
  }
}

export function editionJsonLd(ed) {
  return {
    '@context': 'https://schema.org',
    '@type': 'PublicationIssue',
    issueNumber: ed.no,
    name: ed.title,
    headline: ed.title,
    description: ed.blurb,
    datePublished: ed.date,
    numberOfPages: ed.pages,
    url: `${SITE.url}/editions/${ed.no}`,
    isPartOf: { '@type': 'Periodical', name: SITE.name, url: SITE.url },
  }
}
