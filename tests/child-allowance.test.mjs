import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {compare} from '../calculators/welfare/child-allowance/logic.mjs';
const p=JSON.parse(readFileSync(new URL('../calculators/welfare/child-allowance/policy.json',import.meta.url),'utf8'));
const b={birth:'2025-08',children:2,firstOrder:1,region:'metro',priority:false,voucher:false,care:'home'},r=x=>compare({...b,...x},p);
for(const a of r({})){assert.equal(a.newPlan,false);assert.equal(a.child2027,2400000);assert.equal(a.care2027,7000000);assert.equal(a.recurring2027,9400000);assert.equal(a.birthTotal,5000000);assert.equal(a.total24,45800000);}
assert(r({birth:'2026-12'}).every(a=>!a.newPlan));
let a=r({birth:'2027-01'});assert.deepEqual(a.map(x=>x.newPlan),[false,false,true]);assert.equal(a[2].birthTotal,22000000);assert.equal(a[2].total24,46000000);assert.equal(a[2].recurring2027,12000000);assert.equal(a[2].total156,98800000);
assert.deepEqual(r({birth:'2027-06'}).map(x=>x.newPlan),[false,false,true]);assert.deepEqual(r({birth:'2027-07'}).map(x=>x.newPlan),[false,true,true]);
a=r({birth:'2027-07',children:1,priority:true,region:'decline_special',voucher:true});assert.equal(a[0].rate,130000);assert.equal(a[1].rate,300000);assert.equal(a[1].birthTotal,15000000);assert.equal(a[1].recurring2027,3600000);
a=r({birth:'2027-01',care:'daycare'});assert.equal(a[2].care24,0);assert.equal(a[0].care24,36000000);assert.equal(a[2].total24,31600000);
assert.equal(r({birth:'2027-12',children:1,firstOrder:3})[2].birthTotal,15000000);
for(const x of [{birth:'2027-13'},{birth:'2024-12'},{children:0},{firstOrder:0},{voucher:true},{region:'bad'}])assert.throws(()=>r(x));
console.log('Child allowance cohort, twins, regional amounts, birth order and no double-count tests passed');
