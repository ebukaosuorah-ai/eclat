import { SeriesStories } from '../components/MonthlyEditorial.jsx'
import { Link } from 'react-router-dom'
import { currentEdit, lifestyleStories } from '../data/the-edit.js'
import { staticSeo } from '../data/seo.js'
import { useSeo } from '../lib/useSeo.js'
import '../styles/the-edit.css'
export default function EclatEdit() {
  useSeo({ ...staticSeo['/the-edit'], path: '/the-edit' })
  return <main className="page edit-lifestyle edit-page" id="main">
    <header className="edit-mast"><p className="edit-kicker">ÉCLAT · Lifestyle</p><h1>The ÉCLAT Edit</h1><p className="edit-motto">The Art of Living Well.</p><p>Exceptional finds for the discerning and the curious. Discover not just what is extraordinary, but why.</p></header>
    <nav className="edit-nav" aria-label="Lifestyle categories">{lifestyleStories.map(s=><a key={s.id} href={'#'+s.id}>{s.category}</a>)}</nav>
    <div className="edit-grid">{lifestyleStories.map(s=><article key={s.id} id={s.id}>
      <figure className="edit-photo" tabIndex={0}><img src={s.image} alt={'Editorial illustration: '+s.category} loading="lazy" /></figure>
      <p className="edit-kicker">{s.category}</p><h2>{s.title}</h2><p>{s.paragraphs[0]}</p>
      <details><summary>Read the story</summary><p>{s.paragraphs[1]}</p><p className="edit-motto">{s.detail}</p></details>
    </article>)}</div>
    <section className="edit-archive"><h2>From our earlier edit</h2>{currentEdit.picks.map(p=><article key={p.category}><h3>{p.name}</h3><p>{p.note}</p>{p.href.startsWith('/')?<Link to={p.href}>{p.action} →</Link>:<a href={p.href}>{p.action} →</a>}</article>)}</section>
    <SeriesStories series="bikes" /><Link to="/" className="editorial-neon">Return to ÉCLAT →</Link>
  </main>
}
