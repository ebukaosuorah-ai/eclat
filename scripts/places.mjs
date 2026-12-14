import { inflateRawSync } from 'node:zlib'
import { mkdir,writeFile } from 'node:fs/promises'
import { cityKey,bucket } from '../src/data/cityKeys.js'
async function get(name){
  let r
  for(let attempt=0;attempt<3;attempt++){
    try{
      r=await fetch('https://download.geonames.org/export/dump/'+name,{signal:AbortSignal.timeout(40000)})
      if(r.ok)break
    }catch(e){if(attempt===2)throw e}
    await new Promise(resolve=>setTimeout(resolve,1500*(attempt+1)))
  }
  if(!r.ok)throw Error(name+' '+r.status)
  if(!name.endsWith('.zip')) return r.text()
  const buf=Buffer.from(await r.arrayBuffer())
  if(buf.readUInt32LE(0)!==0x04034b50||buf.readUInt16LE(8)!==8)throw Error('Unexpected city archive')
  return inflateRawSync(buf.subarray(30+buf.readUInt16LE(26)+buf.readUInt16LE(28)),{maxOutputLength:250000000}).toString()
}
const [data,countries,states]=await Promise.all(['cities500.zip','countryInfo.txt','admin1CodesASCII.txt'].map(get))
const country=new Map(),admin=new Map()
for(const line of countries.split('\n')){
  const x=line.split('\t')
  if(x[0].length===2)country.set(x[0],[x[4],x[8],x[10]])
}
for(const line of states.split('\n')){
  const [id,name]=line.split('\t')
  admin.set(id,name)
}
const parts=Array.from({length:256},()=>[])
let count=0
for(const line of data.split('\n')){
  const x=line.split('\t')
  if(!country.has(x[8])||x[6]!=='P') continue
  const [nation,region,currency]=country.get(x[8])
  const state=admin.get(x[8]+'.'+x[10])||''
  const keys=[...new Set([x[1],x[2],...x[3].split(',').filter(n=>/[^\x00-\x7f]/.test(n)).slice(0,5)].map(cityKey).filter(Boolean))]
  const ids=new Set(keys.map(k=>parseInt(bucket(k),10)))
  for(const id of ids)parts[id].push([x[1],state,nation,region,x[4],x[5],+x[14],keys,x[8],x[10],x[17],currency])
  count++
}
if(count<150000)throw Error('Incomplete city data '+count)
await mkdir('dist/places',{recursive:true})
for(const [i,rows] of parts.entries())await writeFile('dist/places/'+i+'.json',JSON.stringify(rows.sort((a,b)=>b[6]-a[6])))
await writeFile('dist/places/info.json',JSON.stringify({count,countries:country.size}))
console.log('Passport city records',count)
