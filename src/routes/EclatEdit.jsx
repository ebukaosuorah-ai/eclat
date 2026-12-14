import { Credit } from '../components/Reading.jsx'
import { featureById, features as lifestyleStories } from '../data/discovery.js'
import { SeriesStories } from '../components/MonthlyEditorial.jsx'
import { Link } from 'react-router-dom'
import { currentEdit } from '../data/the-edit.js'
import { staticSeo } from '../data/seo.js'
import { useSeo } from '../lib/useSeo.js'
import '../styles/the-edit.css'
export default function EclatEdit() {
  useSeo({ ...staticSeo['/the-edit'], path: '/the-edit' })
  return <main className="page edit-lifestyle edit-page" id="main">
    <header className="edit-mast"><p className="edit-kicker">ÉCLAT · Lifestyle</p><h1>The ÉCLAT Edit</h1><p className="edit-motto">The Art of Living Well.</p><p>From a fitting on Savile Row to the slopes of the Constantiaberg, eight stories about the things we choose to live with.</p></header>
    <nav id="edit-index" className="edit-nav" aria-label="Lifestyle categories">{lifestyleStories.map(s=><a key={s.id} href={'#'+s.id}>{s.category}</a>)}</nav>
    <div className="edit-features">{lifestyleStories.map(s=><article key={s.id} id={s.id}>
      <header>
        <p className="edit-kicker">{s.category}</p>
        <h2><Link to={featureById(s.id).path}>{s.title}</Link></h2>
        {s.image && <img width="362" height="306" src={s.image} alt={s.alt || s.category+' illustration'} loading="lazy" />}
        <Credit id={s.photo}/>{s.caption && <small>{s.caption}</small>}
      </header>
      <div>
        <p>{s.paragraphs[0]}</p>
        <Link to={featureById(s.id).path}>Read the full story →</Link>
        
        
        <a className="edit-index-link" href="#edit-index">Back to the Edit index ↑</a>
      </div>
    </article>)}</div>
    <section className="edit-archive"><h2>From our earlier edit</h2>{currentEdit.picks.map(p=><article key={p.category}><h3>{p.name}</h3><p>{p.note}</p>{p.href.startsWith('/')?<Link to={p.href}>{p.action} →</Link>:<a href={p.href}>{p.action} →</a>}</article>)}</section>
    <SeriesStories series="bikes" /><Link to="/" className="editorial-neon">Return to ÉCLAT →</Link>
  </main>
}
