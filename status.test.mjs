import test from 'node:test';
import assert from 'node:assert/strict';
import worker,{fields} from './worker.mjs';
test('API returns a renderable service record',async()=>{
 const r=await worker.fetch(new Request('https://unit.invalid/api/status'));
 assert.equal(r.status,200);assert.match(r.headers.get('content-type'),/json/);
 const values=fields(await r.json());assert.ok(values.every(x=>x!=='Нет данных'));assert.match(values[2],/ UTC$/);
});
test('missing is not null or invalid',()=>{
 assert.deepEqual(fields({extra:true,errors:null}),['Нет данных','Нет данных','Нет данных','Ошибок нет']);
 for(const v of [[],null,42,{status:'down'},{updatedAt:'2026-02-30T12:00:00Z'},{errors:12},{name:' '}])assert.throws(()=>fields(v));
 for(const status of ['ok','warning','error'])assert.equal(fields({status,errors:'Сбой'})[1],status);
});
