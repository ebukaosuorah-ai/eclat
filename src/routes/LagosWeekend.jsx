import { SeriesStories } from '../components/MonthlyEditorial.jsx'
import { Link } from 'react-router-dom'
import { LagosPhotoCredit } from '../components/LagosWeekendTeaser.jsx'
import { lagosWeekend as guide } from '../data/lagos-weekend.js'
import { staticSeo } from '../data/seo.js'
import { useSeo } from '../lib/useSeo.js'

export default function LagosWeekend() {
  useSeo({ ...staticSeo[guide.path], path: guide.path })

  return (
    <main className="page weekend-guide" id="main">
      <header className="weekend-guide__header">
        <p className="eyebrow">ÉCLAT Travel</p>
        <h1 className="display">{guide.title}</h1>
        <p className="lede">{guide.intro}</p>
      </header>
      <figure className="weekend-guide-photo weekend-guide__hero">
        <img src={guide.image} alt={guide.alt} width="720" height="404" />
        <LagosPhotoCredit />
      </figure>
      <div className="weekend-guide__content">
        <nav className="weekend-guide__nav" aria-label="Weekend itinerary">
          <a href="#saturday">Saturday</a>
          <a href="#sunday">Sunday</a>
          <a href="#one-stop">If you only have time for one stop</a>
        </nav>
        {guide.days.map(({ id, day, theme, stops }) => (
          <section key={id} className="weekend-guide__day" aria-labelledby={id}>
            <p className="eyebrow">{day}</p>
            <h2 className="h2" id={id}>{theme}</h2>
            {stops.map(({ time, title, location, note, href, link }) => (
              <article key={title} className="weekend-guide__stop">
                <p className="label">{time} · {location}</p>
                <h3>{title}</h3>
                <p>{note}</p>
                {href && <a className="link-quiet" href={href}>{link} →</a>}
              </article>
            ))}
          </section>
        ))}
        <aside className="weekend-guide__highlight" aria-labelledby="one-stop">
          <h2 className="h2" id="one-stop">If you only have time for one stop</h2>
          <p>Make it Nike Art Gallery. Give yourself enough time to look without a timetable, and leave with one artist’s name you want to remember.</p>
        </aside>
        <p>Check opening hours with each venue before you go, and leave time for traffic between neighborhoods.</p>
        <Link to="/editions/4" className="btn btn--sm">Explore the Lagos feature in Issue 4 →</Link>
      </div>
      <SeriesStories series="travel" />
    </main>
  )
}
