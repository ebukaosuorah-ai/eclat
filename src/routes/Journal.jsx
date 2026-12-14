import { alias, cityKey, bucket, regionNames } from '../data/cityKeys.js'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { cities, lists, rooms, letter, interviews, pageAt, weekend } from '../data/journal.js'
import { photographs } from '../data/photographs.js'
import { features, minutes } from '../data/discovery.js'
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
function CityNotes({row}){
  const [name,state,country,code,lat,lon,pop,names,iso,area,zone,currency]=row
  const [notes,setNotes]=useState(null)
  const [now,setNow]=useState(()=>new Date())
  const city=[...new Set([name,state,country].filter(Boolean))].join(', ')

  let clock
  try{if(zone)clock=now.toLocaleString('en-US',{timeZone:zone,weekday:'short',hour:'numeric',minute:'2-digit'})}catch{}
  useEffect(()=>{
    const timer=setInterval(()=>setNow(new Date()),30000)
    const controller=new AbortController()
    const timeout=setTimeout(()=>controller.abort(),8500)
    const params=new URLSearchParams({origin:'*',action:'query',format:'json',formatversion:'2',generator:'geosearch',ggscoord:lat+'|'+lon,ggsradius:'10000',ggslimit:'40',prop:'description|coordinates',ggsnamespace:'0'})
    fetch('https://en.wikipedia.org/w/api.php?'+params,{signal:controller.signal,referrerPolicy:'no-referrer'})
      .then(r=>r.json()).then(data=>{
        const pages=data.query?.pages||[]
        const places=pages.filter(p=>/museum|cathedral|castle|gallery|palace|landmark|temple|garden|historic|park\b|theat(re|er)|beach|market|monument|waterfall|mosque|basilica|plaza|public square|heritage site/i.test(p.title+' '+(p.description||''))&&!/parking|massacre|disaster|defunct|demolished|former |destroyed|battle of/i.test(p.title+' '+p.description))
        setNotes(places.slice(0,5))
      }).catch(()=>setNotes([]))
    return ()=>{clearTimeout(timeout);clearInterval(timer);controller.abort()}
  },[lat,lon])
  return <div className="city-notes">
    <dl>{[[clock,'Local time'],[currency,'Currency'],[pop>0?pop.toLocaleString('en-US'):null,'Population estimate'],[regionNames[code],'Region']].map(([value,label])=>value?<div key={label}><dt>{label}</dt><dd>{value}</dd></div>:null)}</dl>
    <h3>What to explore</h3>
    {notes===null?<p role="status">Finding nearby places…</p>:notes.length>0?<><p>Within 10 km of the city centre · via Wikipedia</p>
      <ul>{notes.map(p=><li key={p.pageid}><a href={'https://en.wikipedia.org/?curid='+p.pageid} target="_blank" rel="noopener noreferrer">{p.title} ↗</a>{p.description && ' — '+p.description}</li>)}</ul>
    </>:<p>Explore the area using the local searches below.</p>}
    <nav aria-label={'Plan a visit to '+city}>
      {['Things to do','Local restaurants','Hotels','Museums','Parks'].map(t=><a key={t} href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(t+' in '+city)} target="_blank" rel="noopener noreferrer">{t} ↗</a>)}
      <a href={'https://en.wikivoyage.org/wiki/Special:Search?search='+encodeURIComponent(name+' '+country)} target="_blank" rel="noopener noreferrer">Travel guides ↗</a>
      <a href={'https://www.openstreetmap.org/#map=12/'+lat+'/'+lon} target="_blank" rel="noopener noreferrer">City map ↗</a>
    </nav>
  </div>
}
function CityRow({p}){
  const [open,setOpen]=useState(false)
  return <details onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary>{[...new Set([p.name,p.state,p.country].filter(Boolean))].join(', ')}<span>{open?'Close −':'Explore +'}</span></summary>
    {open && <CityNotes row={p.row}/>}
  </details>
}
function TripLink(){
  return <p><a className="discover-more" href="https://www.justrippin.net/" target="_blank" rel="noopener noreferrer" aria-label="Plan your trip with Justrippin (opens in a new tab)">Plan your trip with Justrippin ↗</a></p>
}

function Passport({initialTerm}){
  const navigate=useNavigate()
  const [pending,setPending]=useState('')
  const [term,setTerm]=useState(initialTerm)
  const [region,setRegion]=useState('')
  const [page,setPage]=useState(null)
  const key=alias(cityKey(term))
  const file=key.length>=2 ? bucket(key) : ''
  useEffect(()=>{
    if(!file)return
    const controller=new AbortController()
    const timer=setTimeout(async()=>{
      try{
        const res=await fetch('/places/'+file,{signal:controller.signal})
        if(!res.ok)throw Error()
        const rows=await res.json()
        if(!controller.signal.aborted)setPage({file,rows})
      }catch{if(!controller.signal.aborted)setPage({file,error:true})}
    },180)
    return ()=>{clearTimeout(timer);controller.abort()}
  },[file])
  const results=cities.filter(c=>(!region||region===c.region)&&[c.city,c.country,c.city+' '+c.country,...(c.aliases||[])].some(n=>cityKey(n).includes(key)))
  const loading=file&&file!==page?.file
  const failed=file&&!loading&&page?.error
  const places=[]
  if(file&&!loading&&!failed){
    const seen=new Set()
    for(const row of page.rows){
      const [name,state,country,code,lat,lon,pop,names,iso,area]=row
      if(region && regionNames[code]!==region)continue
      const exact=names.includes(key)
      if(!exact&&!names.some(n=>n.startsWith(key)||key===n+cityKey(state)||key===n+cityKey(country)||key===n+cityKey(iso)||key===n+cityKey(area)))continue
      const id=[name,state,country].join('|')
      if(seen.has(id))continue
      seen.add(id)
      const guide=results.find(c=>cityKey(c.country)===cityKey(country)&&names.some(n=>alias(n)===cityKey(c.city)))
      if(guide && places.some(p=>p.guide===guide))continue
      places.push({row,guide,id,name,state,country,lat,lon,exact})
    }
    places.sort((a,b)=>Number(b.exact)-Number(a.exact))
  }
  useEffect(()=>{
    if(!pending||pending!==key||loading)return
    setPending('')
    const first=document.querySelector('.world-results details')
    if(first){first.open=true;first.scrollIntoView({block:'center'})}
  },[pending,key,loading])
  const map='https://www.openstreetmap.org/search?query='+encodeURIComponent(term.trim())
  return <>
    <form className="discover-controls" role="search" onSubmit={e=>{
      e.preventDefault()
      if(key&&results.length===1&&cityKey(results[0].city)===key)navigate(results[0].path)
      else setPending(key)
    }}>
      <input type="search" aria-label="City or country" placeholder="Search cities worldwide or browse guides by country" value={term} onChange={e=>{setTerm(e.target.value);setPending('')}}/>
      <select aria-label="Region" value={region} onChange={e=>setRegion(e.target.value)}>
        <option value="">All regions</option>
        {Object.values(regionNames).map(r=><option key={r}>{r}</option>)}
      </select>
    </form>
    <p role="status">{results.length?results.length+(results.length===1?' ÉCLAT guide':' ÉCLAT guides'):key?'Worldwide search':'No guides in this region yet. Search for a city above.'} {term||region?<button onClick={()=>{setRegion('');setTerm('')}}>Clear filters</button>:null}</p>
    <TripLink/>
    {results.length>0&&<Shelf items={results.map(s=>({...s,body:''}))}/>}
    {key && <section className="world-results" aria-label="Worldwide results">
      <h2>City directory</h2>
      <p role="status">{!file?'Type at least two letters.':loading?'Looking up cities…':failed?'The directory is temporarily unavailable. Try the map link below.':places.length?'Choose a city for local time, currency, places to visit and trip planning.':results.length?'See the matching guides above.':'No match in this region. Try a different spelling or clear the region.'}</p>
      {places.slice(0,12).map(p=><CityRow key={p.id} p={p}/>)}
      {places.length>12&&<p>Showing the first 12 matches. Add a state or country to narrow the results.</p>}
      <a className="discover-more" href={map} target="_blank" rel="noopener noreferrer">Search OpenStreetMap for “{term.trim()}” ↗</a>
      <small className="photo-credit">City data adapted from <a href="https://www.geonames.org/">GeoNames</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small>
    </section>}
  </>
}
function Entries({entries}){
  return <ol className="journal-entries">{entries.map(e=><li key={e.title}>
    <h2>{e.title}</h2><p>{e.body}</p>
    {e.url && <a href={e.url}>{e.linkLabel || 'Explore '+e.title.split(' · ')[0]} ↗</a>}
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
  const [query]=useSearchParams()
  const initialTerm=(query.get('q')||'').trim()
  const cape=s.path==='/travel/cape-town'
  const passport=s.path==='/passport'
  const list=s.path==='/list'
  const tour=s.path==='/list/cities'
  const editor=s.path==='/editors-letter'
  const index=passport||list||s.path==='/interviews'
  const chapters=tour?cities.filter(c=>cityReasons[c.city]).map(c=>({title:c.city+' · '+c.country,body:cityReasons[c.city],path:c.path})):cape?weekend:s.entries
  const more=s.links?.map(path=>features.find(f=>f.path===path)||pageAt(path))
  const parent=s.city?'/passport':s.path.startsWith('/list/')?'/list':'/explore'
  return <main className={'page discover journal '+(index?'':'journal-narrow')} id="main">
    <Link className="discover-label" to="/">Home</Link>　/　<Link className="discover-label" to={parent}>{pageAt(parent)?.title||'Explore ÉCLAT'}</Link>
    <h1>{s.title}</h1>
    {!editor && <p className="journal-intro">{s.intro}</p>}
    {!index && <><p className="discover-by">{editor?'Ebuka Osuorah · Issue 4':'ÉCLAT Editors · '+minutes(tour?chapters.map(x=>x.body).join(' '):s.body)+' min read'}</p>
      <Save path={s.path}/>{s.photo!=null && <Photo id={s.photo}/>}</>}
    {passport && <Passport key={initialTerm} initialTerm={initialTerm}/>}
    {list && <Shelf items={[...lists.map(l=>pageAt(l.path)),pageAt('/list/cities')]}/>}
    {s.path==='/interviews' && <Shelf items={interviews}/>}
    {editor && <div className="editor-note"><Link to="/editions/4"><img src={s.image} alt="Cover of The Legacy of Giving, ÉCLAT issue four"/></Link>
      <div><p>{letter}</p><p className="editor-name">Ebuka Osuorah</p><small>Publisher and Editor-in-Chief</small>
      <Link className="discover-more" to="/editions/4">Read Issue 4 →</Link></div></div>}
    {more ? <>{chapters.map(([title,body])=><section className="room-copy" key={title}><h2>{title}</h2><p>{body}</p></section>)}
      <h2>Further reading</h2><Shelf items={more}/></>:chapters && <Entries entries={chapters}/>}
    {s.city && !cape && <a className="discover-more" href={s.url}>{s.label} ↗</a>}
    {cape && <><p>Check opening times and reservations with each venue before visiting.</p><Link className="discover-more" to="/wine/klein-constantia">Inside the harvest at Klein Constantia →</Link></>}
    {s.city && <TripLink/>}
    {s.city && <Link className="discover-more" to="/passport">Choose another city →</Link>}
    {s.path.startsWith('/list/') && <Link className="discover-more" to="/list">More from The ÉCLAT List →</Link>}
    {!index && <Share title={s.title} path={s.path}/>}
  </main>
}
