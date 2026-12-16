import assert from 'node:assert/strict';import {annualize,formulaEstimate,halfPayment,settle,settlementScenarios} from '../calculators/welfare/earned-income-credit/logic.mjs';
let n=0;function eq(a,b){assert.deepEqual(a,b);n++}function bad(fn){assert.throws(fn);n++}
for(const [t,m] of [['single',1650000],['singleEarn',2850000],['dual',3300000]]){eq(halfPayment(t,m,'none').basic,Math.round(m*35/100));eq(halfPayment(t,m,'expected').amount,0);eq(halfPayment(t,m,'unknown').amount,null);eq(halfPayment(t,400000,'none').amount,0);bad(()=>halfPayment(t,m+1,'none'));eq(settle(t,t,1000000,350000).diff,650000);eq(settle(t,t,200000,350000).diff,-150000);eq(settle(t,t,350000,350000).diff,0);bad(()=>settle(t,t,-1,0));}
eq(halfPayment('single',428571,'none').amount,null);eq(halfPayment('single',428572,'none').amount,150000);eq(halfPayment('single',0,'none').amount,0);eq(halfPayment('single',1000000,'none').amount,350000);eq(halfPayment('single',500000,'none').amount,175000);eq(annualize(4500000,'continuing',6),9000000);eq(annualize(4500000,'continuing',3),13500000);eq(annualize(4500000,'leftOrDaily'),9000000);bad(()=>annualize(4500000,'continuing',0));bad(()=>annualize(1,'other'));bad(()=>halfPayment('single',NaN,'none'));bad(()=>halfPayment('single',1.1,'none'));bad(()=>halfPayment('unknown',1,'none'));bad(()=>halfPayment('single',1000000,'x'));
for(const [t,lo,hi,cap,max] of [['single',4000000,9000000,22000000,1650000],['singleEarn',7000000,14000000,32000000,2850000],['dual',8000000,17000000,44000000,3300000]]){eq(formulaEstimate(t,lo,'full'),max);eq(formulaEstimate(t,hi,'full'),max);eq(formulaEstimate(t,lo,'half'),max/2);bad(()=>formulaEstimate(t,cap,'full'));bad(()=>formulaEstimate(t,lo,'unknown'));}
eq(formulaEstimate('single',2000000,'full'),825000);eq(formulaEstimate('single',15500000,'full'),825000);bad(()=>formulaEstimate('dual',5999999,'full'));bad(()=>settle('single','single',1000000,1155001));bad(()=>settle('single','single',0,1155000));

// Regression checks: exact cents near the 150,000 won threshold, independent household limits, unknown status.
for(const t of ['single','singleEarn','dual']){
 eq(halfPayment(t,428569,'none').amount,0);eq(halfPayment(t,428570,'none').amount,null);
 eq(halfPayment(t,428571,'none').amount,null);
 eq(halfPayment(t,428572,'none').amount,150000);
 eq(halfPayment(t,428571,'expected').amount,0);
 eq(halfPayment(t,428572,'unknown').amount,null);
 eq(halfPayment(t,0,'unknown').amount,0);
 eq(halfPayment(t,1000000,'none').amount,350000);
 for(const v of [-1,1.5,Infinity,NaN,'1000000'])bad(()=>halfPayment(t,v,'none'));
 for(const v of [0,150000,350000,Math.round(({single:1650000,singleEarn:2850000,dual:3300000})[t]*.35)]){eq(settle(t,t,0,v).diff,-v||0);eq(settle(t,t,1000000,v).diff,1000000-v);}
 eq(settlementScenarios(t,t,350000,[200000,1000000,1500000]).map(x=>x.diff),[-150000,650000,1150000]);
 bad(()=>settlementScenarios(t,t,350000,[]));bad(()=>settlementScenarios(t,t,350000,[1,2,3,4,5,6]));
}
eq(settle('single','dual',3300000,577500).diff,2722500);eq(settle('dual','single',1650000,1155000).diff,495000);
bad(()=>settle('single','single',1650001,1155000));bad(()=>settle('dual','dual',3300001,0));
// S1: all nine initial/final combinations, boundary and scenario checks.
const caps={single:1650000,singleEarn:2850000,dual:3300000};
for(const [initial,max] of Object.entries(caps))for(const [final,fmax] of Object.entries(caps)){
 const cap=Math.round(max*35/100);
 eq(settle(initial,final,fmax,cap).diff,fmax-cap);
 bad(()=>settle(initial,final,fmax,cap+1));
 bad(()=>settle(initial,final,fmax+1,cap));
 eq(settlementScenarios(initial,final,cap,[0,fmax]).map(r=>r.diff),[-cap,fmax-cap]);
 bad(()=>settlementScenarios(initial,final,cap+1,[0,fmax]));
}
bad(()=>settle('singleEarn','singleEarn',1000000,1155000));
console.log(`${n}/${n} assertions PASS`);
