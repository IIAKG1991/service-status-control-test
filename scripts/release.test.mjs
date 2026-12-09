import test from 'node:test';
import assert from 'node:assert/strict';
import {guard} from './release.mjs';
const id='11111111-1111-4111-8111-111111111111';
test('first release requires confirmed missing script',()=>{
 assert.doesNotThrow(()=>guard('absent',null));
 assert.throws(()=>guard('absent',[{version_id:id,percentage:100}]));
});
test('update requires exact sole 100% version',()=>{
 assert.doesNotThrow(()=>guard(id,[{version_id:id,percentage:100}]));
 for(const v of [null,[],[{version_id:id,percentage:50}],[{version_id:'other',percentage:100}]])assert.throws(()=>guard(id,v));
});
