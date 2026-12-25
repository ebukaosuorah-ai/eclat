import {hash,valid,equal} from './mobile-protocol.js';

// Only the configured, Google-verified address can claim the singleton grant.
// The resulting entitlement belongs to the existing stable reader user ID,
// and can be disabled by removing the configured digest.
export async function grantPublisherAccess(sql,userId,payload,digest){
  if(!valid(digest)||payload?.email_verified!==true||typeof payload.email!=='string'||typeof payload.sub!=='string'||!payload.sub||!equal(hash(payload.email.trim().toLowerCase()),digest))return false;
  await sql`INSERT INTO mobile_publisher_access (grant_key,user_id,email_digest)
    SELECT 'publisher',id,${digest} FROM users WHERE id=${userId} AND google_sub=${payload.sub}
    ON CONFLICT (grant_key) DO NOTHING`;
  return hasPublisherAccess(sql,userId,digest);
}
export async function hasPublisherAccess(sql,userId,digest){
  if(!valid(digest))return false;
  const {rows}=await sql`SELECT 1 FROM mobile_publisher_access WHERE grant_key='publisher' AND user_id=${userId} AND email_digest=${digest} LIMIT 1`;
  return rows.length>0;
}
