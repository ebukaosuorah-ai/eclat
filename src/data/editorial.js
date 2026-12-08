// Publish times are ISO 8601 with the applicable Chicago offset.
// Give each release a permanent path so older stories remain readable.
// Optional seo fields: title (without the ÉCLAT suffix), description,
// image (a site-relative path), and noindex (true to exclude from search).
const january = [
  {
    series: 'art',
    path: '/art-room/el-anatsui',
    publishAt: '2027-01-01T09:00:00-06:00',
    title: 'El Anatsui and the Weight of Small Things',
    dek: 'Look closely at a Ghanaian artist’s shimmering sculpture and the familiar scraps that make it possible.',
    image: 'anatsui-materials',
    alt: 'Loose metal bottle caps and a length of copper wire on dark cloth',
    sections: [
      ['Begin with one bottle cap', [
        'From across the room, an El Anatsui sculpture can look like a length of cloth catching the light. Come closer and the cloth breaks apart into pieces of metal. What looked like a woven surface turns out to be thousands of small decisions about what to flatten, what to fold and what to put next to what.',
        'In Fading Cloth, in the Saint Louis Art Museum’s collection, bottle tops are joined with copper wire. Look first for a small patch where the colors change. Then follow that patch outward. The change you could barely see from afar is part of what gives the whole surface its movement.',
      ]],
      ['Follow the material', [
        'Anatsui was born in Anyako, Ghana, and taught at the University of Nigeria in Nsukka. His choice of bottle tops ties a formal question about sculpture to a history of trade. Princeton University Art Museum points out that the liquor-bottle caps are linked to exchanges with Europe dating back to the colonial period. The metal carries some of that history into the gallery before we even begin to consider its shine.',
        'The next time you see one of these works, give yourself two views. Stand far enough away to take in its silhouette, then move close enough to see the wire. Somewhere between those distances the sculpture changes from something you might describe by its color to something you can almost describe by the work of the hands that made it.',
      ]],
    ],
    links: [
      ['See Fading Cloth at the Saint Louis Art Museum', 'https://www.slam.org/collection/objects/48425/'],
      ['Read Princeton University Art Museum’s artist profile', 'https://artmuseum.princeton.edu/person/el-anatsui'],
    ],
  },
  {
    series: 'travel',
    path: '/48-hours-in/detroit',
    publishAt: '2027-01-08T09:00:00-06:00',
    title: '48 Hours in Detroit',
    dek: 'A winter weekend through the market sheds, Rivera Court and the studio that gave Motown its sound.',
    image: 'detroit-weekend',
    alt: 'Illustrated Detroit skyline beside the grooves of a vinyl record',
    sections: [
      ['Saturday morning · Eastern Market', [
        'Start among the sheds at Eastern Market. Saturday is the year-round market day. Check the vendor map before you go, then let one stall lead to the next. In winter, leave a little extra time for the shops and places to eat around the market. Pick up one thing you’ll want to open when you get home.',
      ]],
      ['Saturday afternoon · Rivera Court', [
        'At the Detroit Institute of Arts, give Diego Rivera’s Detroit Industry Murals a room’s worth of time. Rivera painted the cycle between 1932 and 1933. Begin with one worker on the north wall. Follow the gesture of a hand, then look up and see how the scale of the machinery changes as your eye moves across the wall.',
      ]],
      ['Saturday evening · A former firehouse', [
        'The Detroit Foundation Hotel makes a downtown base in a former firehouse. Its restaurant, The Apparatus Room, serves a seasonal menu. If you’re staying elsewhere, dinner there still fits the itinerary. Check the menu and reserve before you go.',
      ]],
      ['Sunday · Hitsville U.S.A.', [
        'Build Sunday around a booked tour of the Motown Museum. Public tours at Hitsville U.S.A. are scheduled to resume December 17, 2026, following preservation work. Entry is by guided tour, and the museum recommends booking ahead. Queue up a favorite Motown record afterward and give the musicians behind the singer a closer listen.',
        'Confirm hours and book directly with the venues before traveling, especially on holiday weekends. If Sunday’s tour is full, check Saturday availability and move the art museum to Sunday.',
      ]],
    ],
    links: [
      ['Eastern Market vendor map and hours', 'https://easternmarket.org/'],
      ['Detroit Institute of Arts visitor information', 'https://dia.org/visit'],
      ['Explore Rivera Court', 'https://dia.org/riveracourt'],
      ['Detroit Foundation Hotel and The Apparatus Room', 'https://detroitfoundationhotel.com/dine/apparatus-room/'],
      ['Book a Hitsville U.S.A. tour', 'https://www.motownmuseum.org/event/tours-are-back/'],
    ],
  },
  {
    series: 'influence',
    path: '/cultural-icons/theaster-gates',
    publishAt: '2027-01-15T09:00:00-06:00',
    title: 'Theaster Gates and the Places That Hold Memory',
    dek: 'On Chicago’s South Side, an artist makes room for records, books and the histories they carry.',
    image: 'theaster-gates-archive',
    alt: 'An illustrated reading room still life with records and a card index',
    sections: [
      ['What a collection can do', [
        'Consider two collections associated with Chicago’s Stony Island Arts Bank. One is a library of books and periodicals donated by Johnson Publishing Company, the publisher of Ebony and Jet. The other is the personal record collection of Frankie Knuckles. The library grew out of decades of documenting Black life in print. The records tell us something about what an influential DJ held on to and had at hand as he worked.',
        'Those collections tell different stories about Chicago. Bringing them into the same institution gives a reader or researcher the chance to encounter both. A city can remember its writers and editors alongside the musicians who gave its dance floors a sound.',
      ]],
      ['An artist who works with places', [
        'Gates trained in urban planning and ceramics. He founded Rebuild Foundation in 2010, and the organization’s work on the South Side includes the Stony Island Arts Bank, Dorchester Art + Housing Collaborative and Kenwood Gardens. Art is only one of the reasons someone might find themselves at one of those places. A garden or a reading room gives people an ordinary reason to come back.',
        'That is where Gates’s influence interests us most. A record survives when someone keeps it. A collection becomes useful when someone can find it, study it and hear something in it that escaped the last listener. In Gates’s work, the place that makes that encounter possible merits as much attention as the object itself.',
      ]],
    ],
    links: [
      ['Read Theaster Gates’s biography', 'https://www.theastergates.com/about'],
      ['Explore Rebuild Foundation’s South Side work', 'https://www.rebuild-foundation.org/copy-of-visit'],
      ['Read about the Arts Bank collections', 'https://www.rebuild-foundation.org/team-3'],
    ],
  },
  {
    series: 'bikes',
    path: '/the-edit/surly-bridge-club',
    publishAt: '2027-01-29T09:00:00-06:00',
    title: 'Surly Bridge Club, a Bicycle for the Long Way Home',
    dek: 'A steel touring bike for the rider whose usual route keeps finding its way onto gravel.',
    image: 'bridge-club',
    alt: 'A bicycle wheel and a folded map on a plum background',
    sections: [
      ['Why it caught our eye', [
        'Most of the time, a useful bike does ordinary things. It carries groceries, gets to the station or takes a longer route home when there’s daylight left. Surly’s Bridge Club is a steel touring bike built with mixed surfaces in mind. The 700c build is a starting point for riders whose weeks are mostly paved but whose weekends may include gravel.',
      ]],
      ['What to try on a test ride', [
        'Surly lists room for 700 × 47 mm tires with or without fenders. Think about the roads you actually ride and whether you want fenders for wet commutes or a rack for errands. Ask the shop to let you lift the bike before you leave. If home is up three flights of stairs, the weight in your hand matters as much as the way the bike rides.',
        'This is an editorial pick based on the published design and specifications. A short ride on the sort of street you use every week is the best way to decide if the fit and handling suit you.',
      ]],
    ],
    links: [['See Surly’s Bridge Club 700c specifications', 'https://surlybikes.com/products/bridge-club-700c-black']],
  },
]

export const editorialStories = january
export const seriesNames = {
  art: 'The Art Room',
  travel: '48 Hours In…',
  influence: 'The Art of Influence',
  bikes: 'Bikes to Watch',
}

export const editorialDigests = [
  {
    publishAt: '2027-01-29T09:00:00-06:00',
    title: 'This Month in ÉCLAT',
    edition: 'January 2027',
    stories: january.map(({ path }) => path),
    archive: {
      title: 'The Ride Home',
      dek: 'From Issue No. 3, a story about bicycles that becomes a story about friendship, fathers and finding your way back.',
      path: '/editions/3#the-ride-home',
    },
  },
]

export function isPublished(item, time = Date.now()) {
  return Date.parse(item.publishAt) <= time
}

export function publishedStories(time, series) {
  return editorialStories
    .filter(story => (!series || story.series === series) && isPublished(story, time))
    .sort((first, second) => Date.parse(second.publishAt) - Date.parse(first.publishAt))
}

export function editorialImage(story) {
  return `/assets/images/editorial/${story.image}.webp`
}
