import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {estimate,map2026} from '../calculators/welfare/scholarship/logic.mjs';
const p=JSON.parse(readFileSync(new URL('../calculators/welfare/scholarship/policy.json',import.meta.url),'utf8'));
const base={oldGroup:'5',newGroup:'na',childCount:2,birthOrder:1,multiQualified:true,qualified:true,semesters:[{tuition:3500000,other:0},{tuition:3500000,other:0}]};
const c=x=>estimate({...base,...x},p);
for(const [old,group] of Object.entries(p.mapping)){assert.equal(map2026(old,p),group);assert.equal(c({oldGroup:old,newGroup:group}).difference,0);}
const rates={ga:[6000000,6100000,7000000],na:[4400000,5050000,7000000],da:[3600000,4650000,7000000],ra:[1000000,1350000,2000000],ma:[0,0,0],basic:[7000000,7000000,7000000]};
for(const [group,[general,first,third]] of Object.entries(rates)){assert.equal(c({newGroup:group}).current.award,general);assert.equal(c({newGroup:group,childCount:3}).current.award,first);assert.equal(c({newGroup:group,childCount:3,birthOrder:3}).current.award,third);}
assert.equal(c({childCount:3,multiQualified:false}).current.award,4400000);assert.equal(c({qualified:false}).current.award,0);
assert.equal(c({childCount:3,birthOrder:3}).multiExtra,2600000);assert.equal(c({newGroup:'ga'}).difference,1600000);
const capped=c({newGroup:'ga',semesters:[{tuition:2000000,other:1000000},{tuition:5000000,other:0}]});assert.equal(capped.current.award,4000000);assert.equal(capped.current.balance,2000000);
assert.equal(c({newGroup:'ra',semesters:[{tuition:2000000,other:0},{tuition:0,other:0}]}).current.award,500000);
for(const patch of [{childCount:0},{birthOrder:3},{newGroup:'bad'},{oldGroup:'bad'},{semesters:[{tuition:0,other:1},{tuition:0,other:0}]}])assert.throws(()=>c(patch));
console.log('Scholarship mapping, all rate classes, tuition caps, no stacking, eligibility and semester limits passed');
