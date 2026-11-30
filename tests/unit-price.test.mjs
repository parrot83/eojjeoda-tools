import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {consumption} from '../assets/js/unit-price.mjs';
const data=JSON.parse(readFileSync(new URL('../calculators/baby/dry-tissue/presets.json',import.meta.url),'utf8'));
const expected={naver:{coupon:[8597,12625,9160],regular:[9859,12625,9160]},welfare:{coupon:[6486,6363],regular:[7050,6560]}};
for(const [shop,group] of Object.entries(data.shops)){
 for(const coupon of [true,false]){
  const rows=group.products.map(p=>consumption({people:2,usesPerDay:2,quantity:p.quantity,price:coupon?p.couponPrice:p.price,usage:p.usage,packSize:p.packSize}));
  assert.deepEqual(rows.map(r=>Math.round(r.monthly)),expected[shop][coupon?'coupon':'regular']);
  for(const row of rows){assert.equal(row.events,120);assert.equal(row.annual,row.monthly*12);}
  assert.equal(rows.at(-1).packDays,37.5);
 }
}
const args={people:6,usesPerDay:3,quantity:100,price:10000,shipping:2000,usage:2,packSize:50};
const r=consumption(args);assert.equal(r.unit,120);assert.equal(r.used,1080);assert.equal(r.monthly,129600);assert.equal(r.orders,11);assert.equal(r.orderCost,132000);
assert.equal(consumption({...args,usesPerDay:0}).monthly,0);
assert.equal(consumption({...args,usesPerDay:0}).packDays,null);
assert.equal(consumption({...args,price:0,shipping:0}).monthly,0);
for(const patch of [{quantity:0},{price:-1},{shipping:-1},{people:0},{people:100},{usesPerDay:-1},{usage:0},{usage:Infinity},{packSize:0}])assert.throws(()=>consumption({...args,...patch}));
console.log('Unit price, Blogger preset parity and validation tests passed');
