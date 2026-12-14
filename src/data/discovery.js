import { journal, pageAt } from './journal.js'
import { photographs } from './photographs.js'
import { lifestyleStories } from './the-edit.js'
import { SITE, articles, books, editions, writings } from './content.js'
import { publishedStories, editorialImage } from './editorial.js'
import { lagosWeekend } from './lagos-weekend.js'
import { featuredPainting } from './art-room.js'
import { iconFeatures } from './cultural-icons.js'

const pictureIds={time:18,tailoring:9,vine:15,coffee:17,motor:11,space:19,bikes:22}
const routes = {
  time: ['Watches', '/watches/patek-philippe-5270p'],
  couture: ['Style', '/style/gold-couture'],
  tailoring: ['Style', '/style/huntsman-savile-row'],
  vine: ['Dining', '/wine/klein-constantia'],
  coffee: ['Dining', '/dining/royal-copenhagen'],
  motor: ['Motoring', '/motoring/esther-mahlangu-phantom'],
  space: ['Living', '/living/rooms-that-invite-you-to-linger'],
  bikes: ['Living', '/living/road-bicycle-design'],
}
export const topics = ['People','Style','Travel','Culture','Living','Dining','Motoring','Watches','Magazine']
export const minutes = text => Math.max(1, Math.ceil(text.trim().split(/\s+/).length / 220))
export const features = lifestyleStories.map(original => {
  const photo=pictureIds[original.id]
  const s=photo==null?original:{...original,photo,image:photographs[photo].image,alt:photographs[photo].alt,caption:null}
  const [topic,path] = routes[s.id]
  const body = s.paragraphs.join(' ')
  const date = '2026-12-13'
  const description = body.slice(0,155).replace(/\s+\S*$/, '') + '…'
  return { ...s, topic, path, body, date, meta: {
    title: s.title + ' — ÉCLAT', description, type:'article', og:s.image,
    jsonLd: {
      '@context':'https://schema.org', '@type':'Article', headline:s.title, description,
      datePublished:date, image:SITE.url+s.image, mainEntityOfPage:SITE.url+path,
      author:{'@type':'Organization',name:'ÉCLAT Lifestyle Magazine',url:SITE.url}
    }
  }}
})
export const featureById = id => features.find(s=>s.id===id)
const archivedTopics = {
  'the-frequency-of-success':'People','the-legacy-ola-brown':'People',
  'kigali-after-dark-before-dawn':'Travel','the-green-heart-of-the-city':'Travel',
  'the-ride-home':'Living','cracked-open-chef-efi':'Dining','the-power-of-vision':'People'
}
const archive = articles.map(a=>({
  image:a.img, title:a.title, topic:archivedTopics[a.slug] || 'Culture', body:a.dek,
  path:'/editions/'+a.editionNo+'#'+a.slug, label:'Issue '+a.editionNo
}))
export const departments = [
  {topic:'Travel',...lagosWeekend, body:lagosWeekend.intro+' '+JSON.stringify(lagosWeekend.days)},
  {topic:'Culture',title:featuredPainting.title,body:featuredPainting.artist+' The Art Room',image:featuredPainting.image,path:'/art-room'},
  {topic:'Dining',title:'The ÉCLAT Table',body:'Chef Efi, lobster and lunch in Lagos',image:articles.find(a=>a.slug==='cracked-open-chef-efi')?.img,path:'/the-table'},
  {topic:'People',title:iconFeatures[0].title,body:iconFeatures.flatMap(f=>f.portraits.map(p=>p.name+' '+p.bio)).join(' '),path:'/cultural-icons'},
]
// Preserve the first editorial placement and omit repeat links or headlines.
export function distinct(items, reserved = []) {
  const links = new Set(), names = new Set()
  const add = item => {
    const name = normalize(item.title).replace(/[^a-z0-9]+/g,' ')
    if (links.has(item.path) || names.has(name)) return false
    links.add(item.path)
    names.add(name)
    return true
  }
  reserved.forEach(add)
  return items.filter(add)
}

export function todaysPicks(time) {
  const news = publishedStories(time)
  const monthly = news.filter((s,i)=>news.findIndex(t=>t.series===s.series)===i)
  const reserved = [...departments, ...['time','couture','coffee','motor'].map(featureById),
    ...monthly, ...archive.filter(a=>a.label==='Issue '+editions[0].no || a.path.endsWith('#cracked-open-chef-efi'))]
  const selected = ['vine','tailoring','space','bikes'].map(featureById)
  return distinct([selected[0],pageAt('/travel/cape-town'),selected[1],
    selected[2],pageAt('/list/african-hotels'),selected[3], ...archive].filter(Boolean), reserved).slice(0,6)
}

export function catalogue(time) {
  return distinct([
    ...publishedStories(time).map(s=>({...s,topic:({art:'Culture',travel:'Travel',influence:'People',bikes:'Living'})[s.series],body:s.dek+' '+s.sections.flat(2).join(' '),image:editorialImage(s)})),
    ...features,...departments,...journal,...archive,
    ...editions.map(e=>({topic:'Magazine',path:'/editions/'+e.no,title:'Issue '+e.no+' · '+e.title,body:e.blurb})),
    ...writings.map(w=>({topic:'Writings',title:w.title,path:'/writings/'+w.slug,body:w.dek})),
    ...books.map(b=>({topic:'Books',title:b.title,path:b.slug==='under-the-baobab'?'/books/under-the-baobab':'/books#'+b.slug,body:b.meta+' '+b.dek})),
    {topic:'Videos',title:'ÉCLAT Videos',path:'/videos'},
    {topic:'Magazine',title:'The magazine archive',path:'/archive'},
    {topic:'Living',title:'The ÉCLAT Edit',path:'/the-edit'}
  ])
}
export const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
export function matches(item, query) {
  const haystack = normalize([item.title,item.category,item.topic,item.body,item.label,item.path,...(item.aliases||[])].join(' '))
  if(item.city && [item.city,...(item.aliases||[])].some(n=>normalize(n).replace(/\s/g,'')===normalize(query).replace(/\s/g,'')))return true
  return normalize(query).trim().split(/\s+/).every(word=>haystack.includes(word))
}
