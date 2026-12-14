import { featureById } from '../data/discovery.js'
import { Link } from 'react-router-dom'
import '../styles/the-edit.css'

export default function EclatEditTeaser() {
  const windows = [
    ['couture','The Couture Room','An ÉCLAT concept'],
    ['time','The Art of Time','Patek Philippe'],
    ['coffee','The Art of Tea & Coffee','Exquisite craftsmanship'],
    ['motor','The Art of Motion','Rolls-Royce']
  ]
  return <section className="section edit-lifestyle refined-edit" aria-labelledby="edit-heading">
    <div className="refined-edit__hero">
      <Link to={featureById('couture').path} className="refined-edit__lead">
        <img src={featureById('couture').image} alt={featureById('couture').alt || 'Original ÉCLAT couture concept'} loading="lazy"/>
        <small>Original ÉCLAT couture concept</small>
      </Link>
      <div className="refined-edit__intro">
        <p className="edit-kicker">ÉCLAT · Lifestyle</p>
        <h2 className="h2" id="edit-heading">The ÉCLAT Edit</h2>
        <p className="edit-motto">The Art of Living Well</p>
        <p className="lede">A curated world of exceptional craftsmanship, remarkable design and the stories behind extraordinary creations.</p>
        <Link to="/the-edit" className="editorial-neon" aria-label="Click to explore The ÉCLAT Edit">Click to explore <span aria-hidden="true">→</span></Link>
      </div>
    </div>
    <nav aria-label="The ÉCLAT Edit stories" className="refined-edit__stories">
      {windows.map(([id,title,note])=>{
        const story=featureById(id)
        return <Link key={id} to={story.path}>
          <span className="refined-edit__photo"><img src={story.image} alt="" loading="lazy"/></span>
          <span className="refined-edit__title">{title}</span><em>{note}</em>
        </Link>
      })}
    </nav>
  </section>
}
