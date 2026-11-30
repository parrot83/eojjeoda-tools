import {calculate} from '../calculators/transport/logic.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const policy=JSON.parse(readFileSync(new URL('../calculators/transport/policy.json',import.meta.url),'utf8'));
const cases=[[0,1,true,0],[30000,1,true,6000],[50000,2,true,10000],[62000,1,true,12400],[70000,1,true,14000],[77500,1,true,15500],[80000,1,true,18000],[100000,4,true,38000],[100000,1,false,0]];
for(const [cost,count,eligible,expected] of cases){const r=calculate(cost,count,eligible,policy);assert.equal(r.refund,expected);assert.equal(r.monthly,expected*count);assert.equal(r.annual,expected*count*12);assert.equal(r.net,(cost-expected)*count);}
assert.throws(()=>calculate(-1,1,true,policy));
assert.throws(()=>calculate(10000,0,true,policy));
assert.equal(calculate(77499,1,true,policy).refund,15499);
assert.equal(calculate(77501,1,true,policy).refund,15501);
assert.throws(()=>calculate(1.2,1,true,policy));
for(const count of [5,6,10,20,99]){
 const result=calculate(50000,count,true,policy);
 assert.equal(result.monthly,10000*count);
 assert.equal(result.annual,120000*count);
 assert.equal(result.net,40000*count);
}
assert.throws(()=>calculate(10000,100,true,policy));
assert.throws(()=>calculate(10000,1.5,true,policy));
assert.throws(()=>calculate(10000,-1,true,policy));
assert.throws(()=>calculate(10000,NaN,true,policy));
console.log('All transport calculation tests passed');
