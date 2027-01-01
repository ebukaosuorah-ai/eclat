import {FREE_BACK_ISSUES_ACTIVE,isFreeBackIssue,freeArchiveHref,freeIssueHref,isFreeOnlineProduct} from '../../lib/free-archive-policy.mjs'
import { Spotlight, useBookFilms } from '../components/BookFilms.jsx'
import TripLink from '../components/TripLink.jsx'
import { Credit } from '../components/Reading.jsx'
import { photographs } from '../data/photographs.js'
import { Today } from '../components/Discovery.jsx'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Cover from '../components/Cover.jsx'
import ArtRoomTeaser from '../components/ArtRoomTeaser.jsx'
import EclatEditTeaser from '../components/EclatEditTeaser.jsx'
import LagosWeekendTeaser from '../components/LagosWeekendTeaser.jsx'
import EclatTableTeaser from '../components/EclatTableTeaser.jsx'
import SignupForm from '../components/SignupForm.jsx'
import MonthlyEditorial from '../components/MonthlyEditorial.jsx'
import { publishedStories } from '../data/editorial.js'
import { seasonalTheme } from '../data/seasonal-themes.js'
import { useEditorialTime } from '../lib/EditorialClock.jsx'
import '../styles/seasonal-themes.css'
import { articles, books, editions } from '../data/content.js'
import { iconFeatures } from '../data/cultural-icons.js'
import { siteJsonLd, staticSeo } from '../data/seo.js'
import { useSeo } from '../lib/useSeo.js'
import { useReveal, useScrollFx } from '../lib/motion.js'
import { useApp } from '../store.jsx'
import { useOnlinePrice } from '../lib/useOnlinePrice.js'
import '../styles/cultural-icons.css'
import '../styles/home-page.css'

// Hero fan geometry, preserved from the prototype: five fixed slots the fan
// opens into on scroll. Real editions and books fill them outward from the
// centre — newest edition in the lead slot, then the rest of the real
// covers alternating mid/far left and right — so the fan scales cleanly
// from one cover up to a full five-card spread as more are added, instead
// of being pinned to specific issue numbers that may not exist yet.
const FAN_SLOTS = [
  { fx: -420, fy: 34, fr: -15, cls: '' },
  { fx: -215, fy: 6, fr: -8, cls: 'fan-card--mid' },
  { fx: 0, fy: -14, fr: 0, cls: 'fan-card--lead', lead: true },
  { fx: 215, fy: 6, fr: 8, cls: 'fan-card--mid', mirror: true },
  { fx: 420, fy: 34, fr: 15, cls: '', mirror: true },
]
const FAN_FILL_ORDER = [2, 3, 1, 4, 0] // centre, then outward alternating right/left

// Muted, deliberately un-editorial tint so a "coming soon" placeholder never
// reads as a real, uncovered edition (those use rich per-issue oklch tints)
// — it's the same tint+stripe-texture fallback Cover already renders for a
// missing img, just visually flagged as "not yet real" via the blur overlay.
const COMING_SOON_TINT = 'oklch(0.4 0.01 80)'

// Fixed positions and delays keep the prerendered and hydrated markup identical.
const HOLIDAY_SNOW = [
  [3, 17, 12, -3], [7, 12, 17, -12], [11, 21, 15, -10],
  [16, 14, 13, -9], [21, 11, 18, -4], [26, 18, 16, -14],
  [33, 10, 19, -5], [40, 13, 17, -15], [59, 12, 15, -3],
  [66, 10, 18, -10], [73, 21, 14, -7], [79, 13, 17, -15],
  [84, 16, 13, -2], [90, 20, 16, -11], [95, 11, 12, -6],
  [97, 15, 19, -14],
]

const CTA_SNOW = HOLIDAY_SNOW.filter(([left]) => left <= 21 || left >= 79)

function HolidaySnow({ paused, flakes = HOLIDAY_SNOW }) {
  return (
    <div className="holiday-snow" data-paused={paused} aria-hidden="true">
      {flakes.map(([left, size, duration, delay]) => (
        <span className="holiday-snow__flake" key={left} style={{
          '--snow-x': `${left}%`,
          '--snow-size': `${size}px`,
          '--snow-duration': `${duration}s`,
          '--snow-delay': `${delay}s`,
        }}>
          <span>❄</span>
        </span>
      ))}
    </div>
  )
}

function buildFan(eds) {
  const slots = new Array(FAN_SLOTS.length).fill(null)
  eds.slice(0, FAN_SLOTS.length).forEach((ed, i) => {
    slots[FAN_FILL_ORDER[i]] = { ed, comingSoon: false }
  })
  // The fan is always 5 slots wide by design (see comment above), but only
  // ever has as many real editions as exist so far. Rather than leave the
  // remaining slots empty — sparse and asymmetric with just 1-2 editions —
  // fill them with blurred "Coming Soon" placeholders so the spread stays
  // visually balanced while there are still only a couple of real issues.
  slots.forEach((slot, i) => {
    if (!slot) {
      // `variant` picks one of 4 drawn sample-cover looks (see
      // .fan-card__sample--0..3 in eclat.css) — fixed by slot position, not
      // Math.random(), so server and client render identically (a real
      // random pick per render would hydration-mismatch).
      slots[i] = {
        ed: { no: `soon-${i}`, tint: COMING_SOON_TINT },
        comingSoon: true,
        variant: i % 4,
      }
    }
  })
  return slots.map((slot, i) => ({ ...FAN_SLOTS[i], ...slot }))
}

export default function Home() {
  const films = useBookFilms()
  const [snowPaused, setSnowPaused] = useState(false)
  const editorialTime = useEditorialTime()
  const theme = seasonalTheme(editorialTime)
  const [artFeature] = publishedStories(editorialTime, 'art')
  const holiday = theme === 'holiday'
  const navigate = useNavigate()
  const { setFlipFrom } = useApp()
  const { label: onlinePriceLabel } = useOnlinePrice()
  const newest = editions[0]
  const highlights = articles.filter((a) => a.editionNo === newest.no)
  // Hero fan is strictly magazine covers — children's books get their own
  // "Books & writings" band below, so a browsing visitor doesn't see the two
  // formats interleaved in the same rotating spread.
  const fan = buildFan(editions)

  useSeo({ ...staticSeo['/'], path: '/', jsonLd: siteJsonLd() })
  useReveal('home')
  useScrollFx('home')

  // Capture the cover's rect so the edition page can FLIP from it.
  const openEdition = (no, e) => {
    const card = e.currentTarget.querySelector('[data-cover]') || e.currentTarget
    setFlipFrom(card.getBoundingClientRect())
    navigate(`/editions/${no}`)
  }

  return (
    <main id="main" className={theme ? `home--${theme}` : undefined} data-seasonal-theme={theme}>
      <section className="hero" data-hero="1">
        <div className="hero__wash" aria-hidden="true" />
        {holiday && <HolidaySnow paused={snowPaused} />}

        <div className="fan-origin" data-fan-origin="1" aria-hidden="true">
          {fan.map((f) => {
            const ed = f.ed
            if (f.comingSoon) {
              return (
                <Cover
                  key={ed.no}
                  tint={ed.tint}
                  alt=""
                  ratio={null}
                  className={`fan-card ${f.cls}`}
                  data-fan="1"
                  data-fx={f.fx}
                  data-fy={f.fy}
                  data-fr={f.fr}
                  style={{
                    transform: `translate(${f.fx}px,${f.fy}px) rotate(${f.fr}deg)`,
                    aspectRatio: 'auto',
                  }}
                >
                  {/* A drawn (not photographed) sample cover layout — no
                      real photo, no real publication, just generic
                      placeholder blocks standing in for a masthead/cover
                      line/image well. `--{variant}` (0-3, fixed per slot
                      position) gives each placeholder a different color and
                      layout order so the 3 empty slots don't look like
                      identical clones. A frosted-glass overlay (light,
                      translucent, blurred, bordered) sits on top, blurring
                      this layout without blurring the "Coming Soon" label
                      itself. */}
                  <div
                    className={`fan-card__sample fan-card__sample--${f.variant}`}
                    aria-hidden="true"
                  >
                    <span className="fan-card__sample-mast">MAGAZINE</span>
                    <div className="fan-card__sample-well" />
                    <span className="fan-card__sample-line" />
                    <span className="fan-card__sample-line" style={{ width: '70%' }} />
                    <span className="fan-card__sample-line" style={{ width: '45%' }} />
                  </div>
                  <div className="fan-card__soon fan-card__soon--glass">
                    <span className="fan-card__soon-label">Coming Soon</span>
                  </div>
                </Cover>
              )
            }
            return (
              <Cover
                key={ed.no ?? ed.slug}
                tint={ed.tint}
                img={ed.img}
                alt=""
                ratio={null}
                eager={f.lead}
                className={`fan-card ${f.cls}`}
                data-fan="1"
                data-fx={f.fx}
                data-fy={f.fy}
                data-fr={f.fr}
                style={{
                  transform: `translate(${f.fx}px,${f.fy}px) rotate(${f.fr}deg)`,
                  aspectRatio: 'auto',
                }}
              >
                {!ed.plateSuppressed && (
                  <div
                    className="cover__plate"
                    style={
                      f.mirror ? { alignItems: 'flex-end', textAlign: 'right' } : undefined
                    }
                  >
                    {f.lead ? (
                      <>
                        <div className="cover__top">
                          <span className="cover__mark" style={{ fontSize: 16 }}>
                            ÉcLAT
                          </span>
                          <span className="cover__no">NO. {ed.no}</span>
                        </div>
                        <div>
                          <div className="cover__title" style={{ fontSize: 34, lineHeight: 0.98 }}>
                            {ed.title}
                          </div>
                          <div
                            className="cover__no"
                            style={{ marginTop: 10, opacity: 0.8, letterSpacing: '0.16em' }}
                          >
                            {ed.date.toUpperCase()}
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <span className="cover__mark" style={{ fontSize: 15 }}>
                          ÉcLAT
                        </span>
                        {/* Veiled at rest — useScrollFx fades these in as the fan
                            opens, so a neighbouring card never cuts them mid-word. */}
                        <span
                          className="cover__title fan-card__veil"
                          data-fan-title="1"
                          style={{ fontSize: 26, lineHeight: 1.05 }}
                        >
                          {ed.title}
                        </span>
                      </>
                    )}
                  </div>
                )}
              </Cover>
            )
          })}
        </div>

        <div className="hero__copy" data-copy-block="1">
          <div className="hero__halo" aria-hidden="true" />
          <p className="hero__flag" data-hero-copy="1">
            <span className="dot" aria-hidden="true" />
            {holiday
              ? `HAPPY HOLIDAYS · ${newest.title.toUpperCase()}`
              : `JUST LAUNCHED · ${newest.title.toUpperCase()} · ${newest.date.toUpperCase()}`}
          </p>
          <h1 data-hero-copy="1">
            {holiday ? 'A season of remarkable stories.' : 'Where remarkable stories come to light.'}
          </h1>
          <p className="hero__lede" data-hero-copy="1">
            {holiday
              ? newest.no === 4
                ? 'This holiday season, discover The Legacy of Giving, our latest issue featuring Chris Ubosi.'
                : `This holiday season, discover ${newest.title}, our latest issue.`
              : 'Éclat celebrates the visionaries, leaders, creators, and changemakers whose stories deserve to be told.'}
          </p>
          <div className="hero__actions" data-hero-copy="1">
            <Link to={`/editions/${newest.no}`} className="btn">
              Start with the latest issue
            </Link>
            <a
              href="https://ladidier.com/read"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--sm hero__btn-complimentary"
            >
              Read a complimentary copy
              <span className="hero__btn-complimentary-arrow" aria-hidden="true"> &rarr;</span>
            </a>
          </div>
        </div>

        {holiday && (
          <button
            className="holiday-snow-toggle"
            type="button"
            onClick={() => setSnowPaused((paused) => !paused)}
          >
            {snowPaused ? 'Resume snow' : 'Pause snow'}
          </button>
        )}

        <p className="hero__scroll" data-hero-copy="1" aria-hidden="true">
          SCROLL
        </p>
      </section>
      {artFeature && <ArtRoomTeaser story={artFeature} />}
      <Today />
      <section className="passport-band" aria-labelledby="passport-title">
        <img src={photographs[3].image} alt="" loading="lazy" />
        <div>
          <h2 id="passport-title"><Link to="/passport">The ÉCLAT Passport</Link></h2>
          <p>Where will curiosity take you?</p>
          <form role="search" aria-label="Find a destination" action="/passport" method="get">
            <input type="search" name="q" aria-label="Search a city or country" placeholder="Search a city or country…" />
            <button type="submit" className="editorial-neon">Explore the world <span aria-hidden="true">→</span></button>
          </form>
          <TripLink />
          <Credit id={3}/>
        </div>
      </section>

      <section className="section issue-overview" aria-labelledby="features-h">
        <div className="issue-overview__intro">
          <div>
            <p className="eyebrow">Issue {newest.no} · {newest.date}</p>
            <h2 className="h2" id="features-h">Inside {newest.title}</h2>
            <p className="issue-overview__text">{newest.blurb}</p>
            <div className="issue-overview__actions">
              <Link className="btn editorial-neon" to={`/editions/${newest.no}`}>Read or order in print</Link>
              <Link className="link-quiet" to="/archive">All issues →</Link>
            </div>
          </div>
          <aside aria-labelledby="editor-note-heading">
            <h3 className="eyebrow" id="editor-note-heading">From the editor</h3>
            <blockquote>“I started ÉCLAT to share stories about people doing extraordinary things and places worth getting to know.”</blockquote>
            <p><strong>Ebuka Osuorah</strong><br/>Publisher and Editor-in-Chief</p>
            <Link className="link-quiet" to="/editors-letter">Read the letter →</Link>
          </aside>
        </div>
        {highlights.length > 0 && <details className="home-more">
          <summary>Preview stories from this issue</summary>
        <div className="cards">
          {highlights.map((a, i) => (
            <Link
              key={a.slug}
              to={`/editions/${a.editionNo}`}
              className="card"
              data-rev={i}
              onClick={(e) => {
                e.preventDefault()
                openEdition(a.editionNo, e)
              }}
            >
              <div style={{ overflow: 'hidden', position: 'relative' }}>
                <Cover
                  tint={a.tint}
                  img={a.img}
                  alt={a.alt}
                  ratio="4/3"
                  width={1600}
                  height={1200}
                  data-cover="1"
                  style={{ willChange: 'transform', transition: 'transform .7s var(--ease)' }}
                />
              </div>
              <p className="card__kicker">{a.kicker}</p>
              <h3 className="card__title">{a.title}</h3>
              <p className="card__dek">{a.dek}</p>
            </Link>
          ))}
        </div>
        </details>}
      </section>

      {/* --- books & writings --- */}
      <section className="band" aria-labelledby="band-h">
        <div className="band__inner">
          <div className="section-head reveal" data-rev="0" style={{ marginBottom: 52 }}>
            <h2 className="h2" id="band-h">
              Books &amp; writings
            </h2>
            <div style={{ display: 'flex', gap: 22, paddingBottom: 8, flexWrap: 'wrap' }}>
              <Link to="/books" className="link-quiet">
                All books &amp; trailers →
              </Link>
              <Link to="/writings" className="link-quiet">
                Writings →
              </Link>
            </div>
          </div>

          <Spotlight open={films.open}/>
          {films.player}
          <details className="home-more">
            <summary>Browse the bookshelf</summary>
          <div className="home-shelf">
            {books.map((b) => (
              <div key={b.slug}>
                <Link to={`/books#${b.slug}`} style={{ display: 'block' }}>
                  <Cover
                    tint={b.tint}
                    img={b.img}
                    alt={`Cover of ${b.title}`}
                    ratio={b.ratio}
                    width={b.w}
                    height={b.h}
                    className="cover--lift cover--book"
                  >
                    {!b.plateSuppressed && <span className="shelf__title">{b.title}</span>}
                  </Cover>
                </Link>
                <p className="label" style={{ marginTop: 12 }}>
                  {b.meta}
                </p>
                {b.amazonUrl && (
                  <div>
                    <a
                      href={b.amazonUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="book-buy-link"
                    >
                      Available on Amazon &rarr;
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
          </details>
        </div>
      </section>

      <section className="section icons-exhibition influence-showcase" aria-labelledby="icons-h">
        <header className="influence-showcase__mast">
          <p className="influence-showcase__eyebrow">ÉCLAT · Perspectives</p>
          <h2 id="icons-h">{iconFeatures[0].title}</h2>
          <p className="influence-showcase__motto">Some follow the world. Others shape it.</p>
        </header>
        <div className="icons-exhibition__portraits">
          {iconFeatures[0].portraits.map(({ slug, name, field, img, credit, source, license, licenseUrl }) => (
            <article key={slug}>
              <Link to="/cultural-icons" aria-label={`Explore ${name} in The Art of Influence`}>
                <Cover img={img || `/assets/images/icons/${slug}.webp`} alt={`Portrait of ${name}`} ratio="2/3" className="icon-portrait" />
                <h3>{name}</h3>
                <p>{field}</p>
              </Link>
              {licenseUrl && (
                <details className="icons-exhibition__credit">
                  <summary>Photo credit</summary>
                  <a href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(source)}`}>{credit}</a>
                  {' · '}<a href={licenseUrl}>{license}</a> · Resized; displayed cropped
                </details>
              )}
            </article>
          ))}
        </div>
        <div className="home-influence-action">
        <Link to="/cultural-icons" className="influence-showcase__link influence-showcase__all editorial-neon" aria-label="Click to explore The Art of Influence">Click to explore <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <MonthlyEditorial excludePath={artFeature?.path} />
      {!artFeature && <ArtRoomTeaser />}
      <EclatEditTeaser />
      <div className="home-pair">
      <LagosWeekendTeaser />
      <EclatTableTeaser />
      </div>

      {/* --- closing CTA --- */}
      <section className="cta" aria-labelledby="cta-h">
        <div className="cta__weave" data-par="10" aria-hidden="true" />
        {holiday && <HolidaySnow paused={snowPaused} flakes={CTA_SNOW} />}
        <div className="cta__inner" style={holiday ? { zIndex: 2 } : undefined}>
          <div className="cta__scale" data-cta="1">
            <p className="cta__eyebrow">{holiday ? 'This holiday season' : 'One subscription'}</p>
            <h2 id="cta-h">
              Our stories, our voice, our Éclat.
              <br />
              <em style={{ fontStyle: 'italic' }}>Come belong.</em>
            </h2>
            <p className="cta__lede">
              Six issues a year
            </p>
            {FREE_BACK_ISSUES_ACTIVE?<a href={freeArchiveHref} className="btn btn--light btn--lg">Read ÉCLAT free</a>:<Link to="/subscribe" className="btn btn--light btn--lg">{onlinePriceLabel ? `Subscribe — ${onlinePriceLabel}/mo` : 'Subscribe'}</Link>}
          </div>
        </div>
      </section>

      <SignupForm />
    </main>
  )
}
