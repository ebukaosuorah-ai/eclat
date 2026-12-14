import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cities, lists, rooms, letter, interviews, pageAt, weekend } from '../data/journal.js'
import { photographs } from '../data/photographs.js'
import { features, minutes, normalize } from '../data/discovery.js'
import { Photo, Credit, Save, Share } from '../components/Reading.jsx'
import { useSeo } from '../lib/useSeo.js'
import '../styles/journal.css'

export function Shelf({items}){
  return <div className="press-grid">{items.map(s=>{
    const photo=photographs[s.photo]
    return <article key={s.path}>
      <Link to={s.path}>
        <img src={photo?.image||s.image} alt={photo?.alt||s.alt||''} loading="lazy"/>
        <span className="discover-label">{s.country||s.topic}</span>
        <h3>{s.city||s.title}</h3>
      </Link>
      <Credit id={s.photo}/>
      {s.body && !s.meta && <p>{s.body}</p>}
    </article>
  })}</div>
}
export function Directory(){
  return <nav className="journal-links" aria-label="Editorial departments">
    {['/passport','/list','/interviews',...rooms.map(s=>s.path),'/editors-letter'].map(path=><Link key={path} to={path}>{pageAt(path).title}</Link>)}
    <Link to="/saved">Saved for later</Link>
  </nav>
}
function Passport(){
  const [term,setTerm]=useState('')
  const [region,setRegion]=useState('')
  const results=cities.filter(c=>(!region||region===c.region)&&normalize(c.city+' '+c.country).includes(normalize(term.trim())))
  return <>
    <div className="discover-controls" role="search">
      <input type="search" aria-label="City or country" placeholder="Enter a city or country" value={term} onChange={e=>setTerm(e.target.value)}/>
      <select aria-label="Region" value={region} onChange={e=>setRegion(e.target.value)}>
        <option value="">All regions</option>
        {[...new Set(cities.map(c=>c.region))].map(r=><option key={r}>{r}</option>)}
      </select>
    </div>
    <p role="status">{results.length===1?'1 city':results.length+' cities'} {term||region?<button onClick={()=>{setRegion('');setTerm('')}}>Clear filters</button>:null}</p>
    <Shelf items={results.map(s=>({...s,body:''}))}/>
    {!results.length && <p>Try a different region or country.</p>}
  </>
}
function Entries({entries}){
  return <ol className="journal-entries">{entries.map(e=><li key={e.title}>
    <h2>{e.title}</h2><p>{e.body}</p>
    {e.url && <a href={e.url}>Explore {e.title.split(' · ')[0]} ↗</a>}
    {e.path && <Link to={e.path}>Open the guide →</Link>}
  </li>)}</ol>
}
const cityReasons={
  Lagos:'For the distance between a crowded canvas and a quiet walk in Lekki. Give each its own morning.',
  'Cape Town':'For the way a working harbour, a museum and a mountain can share the same view.',
  Marrakech:'For a lesson in colour. A blue wall can make even the shadow of a leaf feel deliberate.',
  Paris:'For the walk after the museum, when reflections on the Seine begin to look like brushstrokes.',
  London:'For a chance to study a century of design in the space between two galleries.',
  Dubai:'For the view across the creek from a wooden boat, close enough to hear both banks.',
  Minneapolis:'For a river that tells the story of the city, from the falls to its surviving mills.',
  Accra:'For a conversation about independence that takes place in museums, monuments and open squares.',
  Kigali:'For contemporary art seen against the intimate scale of a former residence.',
  Nairobi:'For an afternoon spent moving between natural history, art and a garden.'
}
export default function Journal({item:s}) {
  useSeo({...s.meta,path:s.path})
  const cape=s.path==='/travel/cape-town'
  const passport=s.path==='/passport'
  const list=s.path==='/list'
  const tour=s.path==='/list/cities'
  const editor=s.path==='/editors-letter'
  const index=passport||list||s.path==='/interviews'
  const chapters=tour?cities.map(c=>({title:c.city+' · '+c.country,body:cityReasons[c.city],path:c.path})):cape?weekend:s.entries
  const more=s.links?.map(path=>features.find(f=>f.path===path)||pageAt(path))
  const parent=s.city?'/passport':s.path.startsWith('/list/')?'/list':'/explore'
  return <main className={'page discover journal '+(index?'':'journal-narrow')} id="main">
    <Link className="discover-label" to={parent}>← {pageAt(parent)?.title||'Explore ÉCLAT'}</Link>
    <h1>{s.title}</h1>
    {!editor && <p className="journal-intro">{s.intro}</p>}
    {!index && <><p className="discover-by">{editor?'Ebuka Osuorah · Issue 4':'ÉCLAT Editors · '+minutes(tour?chapters.map(x=>x.body).join(' '):s.body)+' min read'}</p>
      <Save path={s.path}/>{s.photo!=null && <Photo id={s.photo}/>}</>}
    {passport && <Passport/>}
    {list && <Shelf items={[...lists.map(l=>pageAt(l.path)),pageAt('/list/cities')]}/>}
    {s.path==='/interviews' && <Shelf items={interviews}/>}
    {editor && <div className="editor-note"><Link to="/editions/4"><img src={s.image} alt="Cover of The Legacy of Giving, ÉCLAT issue four"/></Link>
      <div><p>{letter}</p><p className="editor-name">Ebuka Osuorah</p><small>Publisher and Editor-in-Chief</small>
      <Link className="discover-more" to="/editions/4">Read Issue 4 →</Link></div></div>}
    {more ? <>{chapters.map(([title,body])=><section className="room-copy" key={title}><h2>{title}</h2><p>{body}</p></section>)}
      <h2>Further reading</h2><Shelf items={more}/></>:chapters && <Entries entries={chapters}/>}
    {s.city && !cape && <a className="discover-more" href={s.url}>{s.label} ↗</a>}
    {cape && <><p>Check opening times and reservations with each venue before visiting.</p><Link className="discover-more" to="/wine/klein-constantia">Inside the harvest at Klein Constantia →</Link></>}
    {s.city && <Link className="discover-more" to="/passport">Choose another city →</Link>}
    {s.path.startsWith('/list/') && <Link className="discover-more" to="/list">More from The ÉCLAT List →</Link>}
    {!index && <Share title={s.title} path={s.path}/>}
  </main>
}
