import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {calculate} from '../calculators/finance/net-worth/logic.mjs';
const p=JSON.parse(readFileSync(new URL('../calculators/finance/net-worth/data.json',import.meta.url),'utf8'));
const e={"property":0,"deposit":0,"savings":0,"securities":0,"otherFinancial":0,"otherReal":0,"loans":0,"rentalDeposit":0,"otherDebt":0,"age":"none"};
for(const [v,label,share] of [[0,'3억 원 미만',56.4],[29999,'3억 원 미만',56.4],[30000,'3억 원 이상~10억 원 미만',30.9],[99999,'3억 원 이상~10억 원 미만',30.9],[100000,'10억 원 이상',12.7],[200000,'10억 원 이상',12.7]]){const r=calculate({...e,property:v},p);assert.equal(r.band.label,label);assert.equal(r.band.share,share);assert.equal(r.net,v);}
for(const [age,net] of [['under40',22793],['forties',52021],['fifties',58847],['sixtyPlus',55833]])assert.equal(calculate({...e,age},p).ageNet,net);
const r=calculate({...e,property:60000,deposit:2000,savings:5000,securities:10000,otherReal:3000,loans:20000,rentalDeposit:1000,otherDebt:500,age:'forties'},p);
assert.equal(r.assets,80000);assert.equal(r.debt,21500);assert.equal(r.net,58500);assert.equal(r.ageDelta,6479);assert.equal(calculate({...e,loans:1000},p).net,-1000);assert.equal(calculate(e,p).debtRatio,null);assert.equal(calculate({...e,property:24260},p).medianDelta,0);assert.equal(calculate({...e,property:49799},p).meanDelta,0);
for(const patch of [{property:-1},{savings:NaN},{loans:1.5},{otherReal:1000000001},{age:'bad'}])assert.throws(()=>calculate({...e,...patch},p));
assert.equal(p.national.assets-p.national.debt,p.national.net);assert.equal(Math.round((p.distribution.under3+30.9+p.distribution.atLeast10)*10),1000);
assert.equal(Object.hasOwn(r,'percentile'),false);
console.log('Net worth: 38 checks passed');
