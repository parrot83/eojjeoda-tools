import assert from 'node:assert/strict';import{readFileSync}from'node:fs';import{calculate}from'../calculators/finance/youth-future-savings/logic.mjs';
const p=JSON.parse(readFileSync(new URL('../calculators/finance/youth-future-savings/policy.json',import.meta.url),'utf8'));const e={"monthly":500000,"rate":7,"tax":0,"contributionInterest":"exclude","pastPaid":3000000,"old":"preferred26","next":"preferred27"};const a=calculate(e,p);
for(const [id,c,total] of [["none26",0,19942500],["general26",1080000,21022500],["preferred26",2160000,22102500],["general27",1080000,21022500],["preferred27",2700000,22642500],["regional27",4500000,24442500]]){const r=a.results.find(t=>t.id===id);assert.equal(r.contribution,c);assert.equal(r.total,total);}
assert.equal(a.retro,90000);assert.equal(a.delta,540000);assert.equal(calculate({...e,next:"regional27"},p).retro,390000);
assert.equal(calculate({...e,rate:8},p).results[5].total,24720000);assert.equal(calculate({...e,rate:5},p).results[5].total,23887500);
assert.equal(calculate({...e,contributionInterest:"estimate"},p).results[5].supportInterest,328125);assert.equal(calculate({...e,tax:15.4},p).results[5].tax,299145);
assert.equal(calculate({...e,monthly:1000,pastPaid:0,rate:0},p).results[5].total,45000);
for(const patch of [{monthly:999},{monthly:500001},{monthly:1.5},{rate:NaN},{rate:21},{rate:-1},{tax:1},{pastPaid:-1},{pastPaid:18000001},{old:"regional27"},{next:"preferred26"},{contributionInterest:"bad"}])assert.throws(()=>calculate({...e,...patch},p));
console.log('Youth future savings: 32 checks passed');