import { Link } from 'react-router-dom'
import { lagosWeekend as guide } from '../data/lagos-weekend.js'
import '../styles/weekend-guide.css'

export function LagosPhotoCredit() {
  return (
    <figcaption>
      Victoria Island · <a href={guide.imageSource}>Autchman</a>
      {' · '}<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
    </figcaption>
  )
}

export default function LagosWeekendTeaser() {
  return (
    <section className="section weekend-guide-teaser" aria-labelledby="lagos-weekend-heading">
      <figure className="weekend-guide-photo">
        <Link to={guide.path} aria-label="Read 48 Hours in Lagos">
          <img src={guide.image} alt={guide.alt} width="720" height="404" loading="lazy" />
        </Link>
        <LagosPhotoCredit />
      </figure>
      <div>
        <p className="eyebrow">Travel</p>
        <h2 className="h2" id="lagos-weekend-heading">{guide.title}</h2>
        <p className="lede">{guide.intro}</p>
        <Link to={guide.path} className="btn btn--sm editorial-neon" aria-label="Click to explore 48 Hours in Lagos">Click to explore <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  )
}
