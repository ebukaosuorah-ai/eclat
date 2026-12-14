import { mkdir, writeFile } from 'node:fs/promises'
import { photographs } from '../src/data/photographs.js'
await mkdir('dist/assets/photos',{recursive:true})
async function download({original,image}) {
  const sources=[original,original.replace('thumb.wikimedia.org','upload.wikimedia.org'),original.replace('thumb.wikimedia.org','upload.wikimedia.org').replace('/thumb/','/').split('/').slice(0,-1).join('/')]
  for(const url of sources){
    try {
      const r=await fetch(url,{signal:AbortSignal.timeout(6500),headers:{'User-Agent':'ECLATMagazine/1.0 (https://www.eclat.lifestyle; hello@eclat.lifestyle)'}})
      if(!r.ok) throw Error(String(r.status))
      const bytes=Buffer.from(await r.arrayBuffer())
      if(bytes.length<1500 || bytes[0]!==255 || bytes[1]!==216) throw Error('invalid jpeg')
      await writeFile('dist'+image,bytes)
      if(process.env.VERCEL_ENV==='preview') await writeFile('dist'+image+'.txt', bytes.toString('base64'))
      console.log('Photo',image,bytes.length)
      return
    } catch(e){console.warn('Photo',image,e.message,e.cause?.code)}
  }
}
for(let i=19;i<photographs.length;i+=3) await Promise.all(photographs.slice(i,i+3).map(download))
