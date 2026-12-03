import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {calculate} from '../calculators/welfare/childcare-fee/logic.mjs';
const p=JSON.parse(readFileSync(new URL('../calculators/welfare/childcare-fee/policy.json',import.meta.url),'utf8'));
for(const [group,age,estimate,delta,cashAfter,cashDelta] of [['0','under12',619040,35040,380960,-35040],['1','under24',545900,30900,0,0],['2','older',451560,25560,0,0],['0','under24',619040,35040,0,0]]){
 const r=calculate({group,age,children:2,months:12},p);
 assert.equal(r.estimate,estimate);assert.equal(r.delta,delta);assert.equal(r.cashAfter,cashAfter);assert.equal(r.cashDelta,cashDelta);assert.equal(r.periodDelta,delta*24);assert.equal(r.periodCashDelta,cashDelta*24);
}
assert.equal(calculate({group:'0',age:'under12',children:1,months:1},p).monthlyTotalDelta,0);
for(const patch of [{children:0},{children:1.5},{children:100},{months:0},{months:13},{group:'3'},{age:'unknown'}])assert.throws(()=>calculate({group:'1',age:'under24',children:2,months:12,...patch},p));
console.log('Childcare fee: 32 assertions passed');
