import { SITE } from '../data/content.js'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { catalogue } from '../data/discovery.js'
import { photographs } from '../data/photographs.js'
import { useEditorialTime } from '../lib/EditorialClock.jsx'
import { useSeo } from '../lib/useSeo.js'
import { staticSeo } from '../data/seo.js'

const key='eclat.saved.v1'
function read() {
  const data=JSON.parse(window.localStorage.getItem(key)||'[]')
  return Array.isArray(data)?[...new Set(data.filter(x=>typeof x==='string'))]:[]
}
function useSaved() {
  const [saved,setSaved]=useState([])
  const [error,setError]=useState(false)
  useEffect(()=>{
    function sync(){try{setSaved(read())}catch{setError(true)}}
    sync()
    window.addEventListener('storage',sync)
    window.addEventListener(key,sync)
    return ()=>{window.removeEventListener('storage',sync);window.removeEventListener(key,sync)}
  },[])
  function toggle(path) {
    try{
      const latest=read()
      const next=latest.includes(path)?latest.filter(p=>p!==path):[path,...latest]
      window.localStorage.setItem(key,JSON.stringify(next))
      window.dispatchEvent(new Event(key))
    }catch{setError(true)}
  }
  return {saved,error,toggle}
}
export function Save({path}){
  const {saved,error,toggle}=useSaved()
  const selected=saved.includes(path)
  return <div className="save-line">{error?<span role="status">Enable site storage to save stories.</span>:<button type="button" aria-pressed={selected} onClick={()=>toggle(path)}>
    <svg viewBox="0 0 20 24" width="14" height="18" aria-hidden="true"><path d="M3 2h14v19l-7-5-7 5Z" stroke="currentColor" strokeWidth="1.6" fill={selected?'currentColor':'none'}/></svg>
    {selected?'Saved · Remove':'Save for later'}</button>}
    <Link to="/saved">Reading list</Link></div>
}
export function Saved(){
  useSeo({...staticSeo['/saved'],path:'/saved'})
  const {saved,error,toggle}=useSaved()
  const items=catalogue(useEditorialTime())
  const matches=saved.map(p=>items.find(s=>s.path===p)).filter(Boolean)
  return <main className="page discover" id="main"><h1>Saved for later</h1>
    <p>{error?'Enable site storage to see your list.':'Your reading list stays in this browser on this device.'}</p>
    {matches.map(s=><div className="reading-row" key={s.path}><Link to={s.path}>{s.title}</Link><button onClick={()=>toggle(s.path)} aria-label={'Remove '+s.title}>Remove</button></div>)}
    {!matches.length && !error && <p>Choose “Save for later” on a story to keep it here.</p>}
    <Link to="/explore" className="discover-more">Explore stories →</Link>
  </main>
}
export function Credit({id}){
  const p=photographs[id]
  if(!p) return null
  const free=p.license==='CC0'||p.license==='Public domain'
  return <small className="photo-credit">{p.alt} · <a href={p.source}>{p.author}</a> · {free?p.license:<a href={'https://creativecommons.org/licenses/'+p.license+'/'}>CC {p.license.replace('/',' ').toUpperCase()}</a>}</small>
}
export function Photo({id}){
  const p=photographs[id]
  return <figure className="journal-photo"><img src={p.image} alt={p.alt}/><figcaption><Credit id={id}/></figcaption></figure>
}

export function Share({title,path}) {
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
