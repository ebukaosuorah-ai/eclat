import { Watch, useBookFilms } from '../components/BookFilms.jsx'
import { Link } from 'react-router-dom'
import Cover from '../components/Cover.jsx'
import { books } from '../data/content.js'
import { staticSeo } from '../data/seo.js'
import { useSeo } from '../lib/useSeo.js'
import { useReveal } from '../lib/motion.js'
import { useApp } from '../store.jsx'

export default function Books() {
  const films = useBookFilms()
  const { openLightbox } = useApp()

  useSeo({ ...staticSeo['/books'], path: '/books' })
  useReveal('books')

  return (
    <main className="page" id="main">
      <div className="fade-up" style={{ maxWidth: '52ch' }}>
        <p className="eyebrow eyebrow--accent" style={{ marginBottom: 20 }}>
          By Ebuka Osuorah
        </p>
        <h1 className="display">
          Books
        </h1>
        <p className="lede" style={{ margin: '24px 0 0' }}>
          Discover picture books, novels, and cultural stories. Look for free previews and print editions.
        </p>
      </div>

            <Link
        to="/books/under-the-baobab"
className="btn btn--sm hero__btn-complimentary"
        style={{
          background: '#927443',
          color: '#FFFFFF',
          padding: '18px 28px',
          marginBottom: '32px'
        }}
      >
        DOWNLOAD UNDER THE BAOBAB FOR FREE →
      </Link>

      {films.player}
      <h2 className="h2" style={{marginBottom:24}}>Beyond the Pages</h2>
      <div className="books-grid">
        {books.map((b, i) => (
          <div id={b.slug} key={b.slug} className="reveal" data-rev={i}>
            <button
              type="button"
              className="book-zoom"
              aria-label={`Zoom — ${b.title} cover`}
              onClick={(e) =>
                openLightbox(
                  {
                    tint: b.tint,
                    img: b.img,
                    label: `${b.title} · Cover`,
                    alt: `Cover of ${b.title}`,
                    ratio: b.ratio,
                  },
                  e.currentTarget.getBoundingClientRect(),
                )
              }
            >
              <Cover tint={b.tint} img={b.img} alt={`Cover of ${b.title}`} ratio={b.ratio} width={b.w} height={b.h}>
                {!b.plateSuppressed && (
                  <div className="cover__plate">
                    <span className="cover__title">{b.title}</span>
                  </div>
                )}
              </Cover>
            </button>

            <div className="book-meta">
              <span>{b.meta}</span>
              {b.hasFreeSpread !== false && <span>First spread free</span>}
            </div>
            <p className="card__dek" style={{ marginTop: 12 }}>
              {b.dek}
            </p>
            <Watch book={b} open={films.open}/>
            {b.slug === 'under-the-baobab' && <Link className="book-buy-link" to="/books/under-the-baobab">Get the free book →</Link>}
            {b.amazonUrl && (
              <a
                href={b.amazonUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="book-buy-link"
              >
                Available on Amazon &rarr;
              </a>
            )}
          </div>
        ))}
      </div>
    </main>
  )
}
