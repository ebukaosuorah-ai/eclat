import { SeriesStories } from '../components/MonthlyEditorial.jsx'
import { Link } from 'react-router-dom'
import { currentEdit } from '../data/the-edit.js'
import { staticSeo } from '../data/seo.js'
import { useSeo } from '../lib/useSeo.js'
import '../styles/the-edit.css'

export default function EclatEdit() {
  useSeo({ ...staticSeo['/the-edit'], path: '/the-edit' })

  return (
    <main className="page eclat-edit" id="main">
      <header className="eclat-edit__header">
        <p className="eyebrow">The ÉCLAT Edit</p>
        <h1 className="display">{currentEdit.title}</h1>
        <p className="lede">{currentEdit.description}</p>
      </header>
      <div className="eclat-edit__body">
        <figure className="eclat-edit__cover">
          <img src={currentEdit.image} alt={currentEdit.alt} />
          <figcaption>This month’s discovery</figcaption>
        </figure>
        <div className="eclat-edit__picks">
          {currentEdit.picks.map(({ category, name, note, href, action }) => (
            <article key={category}>
              <p className="eyebrow">{category}</p>
              <h2 className="h2">{name}</h2>
              <p>{note}</p>
              {href.startsWith('/') ? (
                <Link className="link-quiet" to={href}>{action} →</Link>
              ) : (
                <a className="link-quiet" href={href}>{action} →</a>
              )}
            </article>
          ))}
        </div>
      </div>
      <SeriesStories series="bikes" />
    </main>
  )
}
