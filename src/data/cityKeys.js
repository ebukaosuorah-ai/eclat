export function cityKey(value) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]/gu,'')
}
export const regionNames={AF:'Africa',AS:'Asia',EU:'Europe',NA:'North America',SA:'South America',OC:'Oceania',AN:'Antarctica'}
export function bucket(key) {
  return ((key.charCodeAt(0)*31+(key.charCodeAt(1)||0))%256)+'.json'
}
export const alias = key=>['nyc','newyorkcity','newyorkny','newyorkusa'].includes(key)?'newyork':key
