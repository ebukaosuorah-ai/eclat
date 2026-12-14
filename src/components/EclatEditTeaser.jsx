import { featureById } from '../data/discovery.js'
import { Link } from 'react-router-dom'
import '../styles/the-edit.css'
export default function EclatEditTeaser() {
  const windows = [
    ['time','The Art of Time','Patek Philippe'],
    ['couture','The Couture Room','An ÉCLAT concept'],
    ['coffee','The Art of Tea & Coffee','Exquisite craftsmanship'],
    ['motor','The Art of Motion','Rolls-Royce']
  ]
  return <section className="section edit-lifestyle gold-edit" aria-labelledby="edit-heading">
    <img className="gold-portrait" src="/assets/images/lifestyle/gold0.webp" alt="" loading="lazy"/>
    <nav aria-label="The ÉCLAT Edit stories">
      {windows.map(([id,title,note],i)=><Link key={id} to={featureById(id).path}>
        <img src={'/assets/images/lifestyle/gold'+(i+1)+'.webp'} alt="" loading="lazy"/>
        <span>{title}</span><em>{note}</em>
      </Link>)}
    </nav>
    <div><p className="edit-kicker">ÉCLAT · Lifestyle</p><h2 className="h2" id="edit-heading">The ÉCLAT Edit</h2><p className="edit-motto">The Art of Living Well</p><p className="lede">A curated world of exceptional craftsmanship, remarkable design and the stories behind extraordinary creations.</p><Link to="/the-edit" className="editorial-neon" aria-label="Click to explore The ÉCLAT Edit">Click to explore <span aria-hidden="true">→</span></Link></div>
  </section>
}
