import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { SITE, writings } from '../data/content.js'
import { features, departments, topics, catalogue, matches, minutes, featureById } from '../data/discovery.js'
import { useEditorialTime } from '../lib/EditorialClock.jsx'
import { useSeo } from '../lib/useSeo.js'
import { staticSeo } from '../data/seo.js'
import SignupForm from './SignupForm.jsx'
import '../styles/discovery.css'

function Topics() {
  return <nav className="discover-topics" aria-label="Explore by subject">
    {topics.map(t=><Link key={t} to={t==='Magazine'?'/archive':'/explore?topic='+t}>{t}</Link>)}
    <Link to="/search">Search ÉCLAT</Link>
  </nav>
}
function Cards({items}) {
  return <div className="discover-cards">{items.map(s=><Link key={s.path} to={s.path}>
    <div><img src={s.image} loading="lazy" alt="" /></div>
    <span>{s.topic}</span><h3>{s.title}</h3>
  </Link>)}</div>
}
export function Today() {
  const time = useEditorialTime()
  const latest = catalogue(time).filter(s=>s.publishAt).slice(0,2)
  const picks = [departments[0],featureById('couture'),featureById('vine'),departments[1],featureById('motor'),featureById('time')]
  return <section className="discover today" aria-labelledby="today-title">
    <Topics />
    <p className="discover-label">Editor’s Picks</p>
    <h2 id="today-title">Today at ÉCLAT</h2>
    <Cards items={[...latest,...picks].slice(0,6)} />
    <Link className="discover-more" to="/explore">Explore all stories →</Link>
  </section>
}
export function Explore({search=false}) {
  const path=search?'/search':'/explore'
  useSeo({...staticSeo[path],path})
  const [params,setParams]=useSearchParams()
  const query=params.get('q')||''
  const topic=params.get('topic')||''
  const items=catalogue(useEditorialTime()).filter(s=>(!topic||topic===s.topic)&&matches(s,query))
  function change(key,value) {
    const next=new URLSearchParams(params)
    if(value) next.set(key,value)
    else next.delete(key)
    setParams(next,{replace:true})
  }
  return <main className="page discover discovery-list" id="main">
    <p className="discover-label">ÉCLAT Lifestyle Magazine</p>
    <h1>{search?'Search ÉCLAT':topic || 'Explore ÉCLAT'}</h1>
    <div className="discover-controls" role="search">
      <input type="search" aria-label="Search ÉCLAT" placeholder="Try Lagos, couture or watches" value={query} onChange={e=>change('q',e.target.value)} />
      <select value={topic} aria-label="Filter by subject" onChange={e=>change('topic',e.target.value)}>
        <option value="">All subjects</option>
        {[...topics,'Books','Writings','Videos'].map(t=><option key={t}>{t}</option>)}
      </select>
    </div>
    <p role="status">{items.length} {items.length===1?'result':'results'} {query||topic?<button onClick={()=>setParams({})}>Clear filters</button>:null}</p>
    {!items.length && <p>Try a different subject or a shorter search.</p>}
    {items.map(s=><Link className="discover-result" key={s.path+s.title} to={s.path}>
      <span>{s.topic}{s.label?' · '+s.label:''}</span><strong>{s.title}</strong><b aria-hidden="true">↗</b>
    </Link>)}
  </main>
}
function Share({title,path}) {
  const [message,setMessage]=useState('')
  const url=SITE.url+path
  const encoded=encodeURIComponent(url)
  async function share() {
    try {
      if(navigator.share) await navigator.share({title,url})
      else { await navigator.clipboard.writeText(url); setMessage('Link copied') }
    } catch (e) { if(e.name!=='AbortError') setMessage(url) }
  }
  return <div className="discover-share">
    <button onClick={share}>Share or copy link</button>
    <a href={'https://www.linkedin.com/sharing/share-offsite/?url='+encoded} target="_blank" rel="noopener noreferrer">LinkedIn</a>
    <a href={'https://wa.me/?text='+encodeURIComponent(title+' '+url)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
    <a href={'mailto:?subject='+encodeURIComponent(title)+'&body='+encoded}>Email</a>
    <span role="status">{message}</span>
  </div>
}
export function Feature({story:s}) {
  useSeo({...s.meta,path:s.path})
  return <main id="main" className="page discover discover-story">
    <article>
      <Link className="discover-label" to="/the-edit">The ÉCLAT Edit / {s.category}</Link>
      <h1>{s.title}</h1>
      <p className="discover-by">ÉCLAT Editors · <time dateTime={s.date}>December 13, 2026</time> · {minutes(s.body)} min read</p>
      <figure><img src={s.image} alt={s.alt || s.category+' — ÉCLAT illustration'} /><figcaption>{s.caption}</figcaption></figure>
      {s.paragraphs.map(p=><p key={p}>{p}</p>)}
      {s.detail && <blockquote>{s.detail}</blockquote>}
      {s.refs?.map(r=><a className="discover-source" key={r.url} href={r.url}>{r.label} ↗</a>)}
    </article>
  </main>
}
const related = {time:['motor','tailoring','bikes'],couture:['tailoring','space','time'],tailoring:['couture','time','motor'],vine:['coffee','space','couture'],coffee:['vine','space','tailoring'],motor:['time','bikes','space'],space:['coffee','couture','vine'],bikes:['motor','time','tailoring']}
export function ReadNext() {
  const {pathname}=useLocation()
  const time=useEditorialTime()
  const story=catalogue(time).find(s=>s.path===pathname)
  if(!story || ![...features,...departments].includes(story) && !story.publishAt && !writings.some(w=>pathname==='/writings/'+w.slug)) return null
  const picks=related[story.id]?.map(featureById) || [departments[0],departments[1],featureById('vine'),featureById('couture'),featureById('tailoring')].filter(s=>s.path!==pathname).slice(0,3)
  return <aside className="discover discover-next" aria-label="Share and keep reading">
    <Share key={pathname} path={pathname} title={story.title}/>
    <h2>You May Also Enjoy</h2><Cards items={picks} />
    <Topics />
    {story.meta && <SignupForm />}
  </aside>
}
