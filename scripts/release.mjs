import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const name='service-status-control-test';
export function guard(previous,versions){
 if(previous==='absent'){assert.equal(versions,null,'Worker name occupied');return}
 assert.match(previous,/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);
 assert.equal(versions?.length,1);assert.equal(versions[0].percentage,100);assert.equal(versions[0].version_id,previous);
}
async function release(){
 const {CF_ACCOUNT,CF_TOKEN,PREVIOUS,DIGEST}=process.env;
 assert.equal(process.env.PREFLIGHT, [CF_ACCOUNT,name,PREVIOUS,DIGEST].join(':'),'Missing protected preflight attestation');
 assert.match(CF_ACCOUNT,/^[0-9a-f]{32}$/);assert.ok(CF_TOKEN);assert.match(DIGEST,/^[0-9a-f]{64}$/);
 const root='https://api.cloudflare.com/client/v4/accounts/'+CF_ACCOUNT+'/workers/scripts/'+name;
 async function api(path,options={},allowMissing=false){
  const r=await fetch(root+path,{...options,redirect:'error',headers:{Authorization:'Bearer '+CF_TOKEN,...options.headers}});
  const body=await r.json();
  if(allowMissing && r.status===404 && body.errors?.some(e=>e.code===10007))return null;
  assert.ok(r.ok && body.success,'Cloudflare request failed: HTTP '+r.status);return body.result;
 }
 const settings=await api('/settings',{},true);
 async function active(){return (await api('/deployments')).deployments[0].versions}
 guard(PREVIOUS,settings===null?null:await active());
 const form=new FormData();
 form.append('metadata',JSON.stringify({main_module:'worker.mjs',compatibility_date:'2026-12-09',annotations:{'workers/message':DIGEST}}));
 form.append('worker.mjs',new Blob([await readFile('candidate/accepted.mjs')],{type:'application/javascript+module'}),'worker.mjs');
 await api('',{method:'PUT',body:form});
 const versions=await active();
 const id=versions[0]?.version_id;
 guard(id,versions);assert.notEqual(id,PREVIOUS);
 const version=await api('/versions/'+id);
 assert.equal(version.annotations?.['workers/message'],DIGEST);
 console.log('Verified active version:',id,'package SHA-256:',DIGEST);
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)await release();
