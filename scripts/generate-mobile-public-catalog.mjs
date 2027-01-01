import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {buildPublicCatalog,serializeCatalog} from '../lib/mobile-public-catalog-builder.mjs';
import {validateCatalog} from '../lib/mobile-catalog-build6-validator.mjs';
import {withFreeArchiveCatalog} from '../lib/free-archive-catalog.mjs';

// Run at the website repository root, BEFORE committing a website-content publication.
// Existing revision remains unchanged if the published catalog data has not changed.
// This step performs only local file reads and writes and never deploys.
const root = resolve(dirname(fileURLToPath(import.meta.url)),'..');
const source = path => import(pathToFileURL(resolve(root,path)).href);
const {editions,books} = await source('src/data/content.js');
const {default:manifest} = await source('lib/mobile-editions.js');
const output = resolve(root,'lib/mobile-public-catalog-snapshot.mjs');
let previous;
try { previous=(await import(pathToFileURL(output).href)).default; } catch (error) {
  if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error;
}
function jpegInfo(path) {
  const b=readFileSync(resolve(root,path));
  if (b.length<4 || b[0]!==0xff || b[1]!==0xd8) throw new Error('Invalid JPEG: '+path);
  const frames=new Set([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf]);
  let i=2;
  while(i+8<b.length){
    if(b[i++]!==0xff) break;
    let marker=b[i++];
    while(marker===0xff&&i<b.length) marker=b[i++];
    if(marker===0xda||marker===0xd9)break;
    const length=b.readUInt16BE(i);
    if(length<2||i+length>b.length)break;
    if(frames.has(marker)&&length>=8) return {height:b.readUInt16BE(i+3),width:b.readUInt16BE(i+5)};
    i+=length;
  }
  throw new Error('Missing JPEG dimensions: '+path);
}
const baseRevision = previous?.revision || 1;
const catalog = withFreeArchiveCatalog(buildPublicCatalog({editions,books,manifest,revision:baseRevision,getImage:jpegInfo}));
validateCatalog(catalog);
if(previous && JSON.stringify(catalog)===JSON.stringify(previous)){
  console.log('Catalog unchanged. Revision '+baseRevision);
} else {
  catalog.revision=Math.max(Date.now(),baseRevision+1);
  validateCatalog(catalog);
  writeFileSync(output+'.tmp',serializeCatalog(catalog),'utf8');
  renameSync(output+'.tmp',output);
  console.log('Public catalog prepared: '+catalog.items.length+' entries, revision '+catalog.revision);
}
