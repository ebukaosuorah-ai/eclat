import { SeriesStories } from '../components/MonthlyEditorial.jsx'
import Cover from '../components/Cover.jsx'
import { icons } from '../data/content.js'
import { iconFeatures, retiredIcons } from '../data/cultural-icons.js'
import { staticSeo } from '../data/seo.js'
import { useSeo } from '../lib/useSeo.js'

function Portraits({ portraits }) {
  return (
    <div className="icons-exhibition__profiles">
      {portraits.map(({ slug, name, field, bio, img, credit, source, license, licenseUrl }) => (
        <article key={slug}>
          <Cover
            tint="oklch(0.2 0.02 260)"
            img={img || `/assets/images/icons/${slug}.webp`}
            alt={`Portrait of ${name}`}
            ratio="2/3"
            className="icon-portrait"
          />
          {field && <p className="label" style={{ margin: '16px 0 6px' }}>{field}</p>}
          <h3 style={{ margin: '0 0 8px' }}>{name}</h3>
          <p style={{ margin: 0 }}>{bio}</p>
          {credit && (
            <p className="label" style={{ marginTop: 12 }}>
              <a href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(source)}`}>{credit}</a>
              {licenseUrl && <> · <a href={licenseUrl}>{license}</a> · Resized; displayed cropped</>}
            </p>
          )}
        </article>
      ))}
    </div>
  )
}

function Feature({ feature }) {
  const { slug, title, intro, portraits } = feature

  return (
    <section aria-labelledby={slug} style={{ marginTop: 48 }}>
      <h2 className="h2" id={slug}>{title}</h2>
      <p className="lede" style={{ margin: '12px 0 28px' }}>{intro}</p>
      <Portraits portraits={portraits} />
    </section>
  )
}

export default function CulturalIcons() {
  const [current, ...past] = iconFeatures
  useSeo({ ...staticSeo['/cultural-icons'], path: '/cultural-icons' })

  return (
    <main className="page icons-exhibition" id="main">
      <h1 className="display">Cultural Icons</h1>
      <p className="lede">People whose work changed what we read, hear, watch and wear.</p>
      <nav className="icons-exhibition__nav" aria-label="On this page">
        <a href={`#${current.slug}`}>Current exhibition</a>
        <a href="#icon-collection">The collection</a>
        {retiredIcons.length > 0 && <a href="#portrait-archive">Portrait archive</a>}
      </nav>
      <SeriesStories series="influence" />
      <Feature feature={current} />
      {past.length > 0 && (
        <section aria-labelledby="past-features" style={{ marginTop: 72 }}>
          <h2 className="h2" id="past-features">Past features</h2>
          {past.map(feature => <Feature key={feature.slug} feature={feature} />)}
        </section>
      )}
      <section aria-labelledby="icon-collection" style={{ marginTop: 72 }}>
        <h2 className="h2" id="icon-collection" style={{ marginBottom: 28 }}>The collection</h2>
        <Portraits portraits={icons} />
      </section>
      {retiredIcons.length > 0 && (
        <section aria-labelledby="portrait-archive" style={{ marginTop: 72 }}>
          <h2 className="h2" id="portrait-archive" style={{ marginBottom: 28 }}>Portrait archive</h2>
          <Portraits portraits={retiredIcons} />
        </section>
      )}
    </main>
  )
}
