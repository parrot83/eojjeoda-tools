// 2026-12-29 정부 발표안(6% 1,400→1,500만원, 15% 5,000→5,300만원, 식대 비과세 월 20→25만원) 비교 계산.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CURRENT,PLAN,tax,rate,fromBase,fromSalary} from '../calculators/finance/tax-bracket/logic.mjs';
import {progressiveTax} from '../calculators/finance/salary/logic.mjs';
import {pageId,eventParams} from '../assets/js/analytics.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const policy=JSON.parse(read('calculators/finance/salary/policy.json'));
const salary=(man,patch={})=>fromSalary({salary:man*10000,family:1,meal:false,...patch},policy);

test('current brackets match the salary calculator',()=>{
  for(const b of [0,14e6,14000001,3e7,5e7,53e6,88e6,2e8,12e8])assert.equal(Math.round(tax(b,CURRENT)),Math.round(progressiveTax(b)));
});
test('announced examples by tax base',()=>{
  assert.equal(tax(5e7,CURRENT),6240000);assert.equal(tax(5e7,PLAN),6150000);
  for(const [b,cut] of [[14e6,0],[15e6,90000],[5e7,90000],[53e6,360000],[1e8,360000],[2e9,360000]])assert.equal(fromBase(b).incomeCut,cut,String(b));
  assert.equal(fromBase(53e6).cut,396000);
});
test('rate boundaries belong to the lower bracket',()=>{
  assert.equal(rate(14e6,CURRENT),6);assert.equal(rate(14000001,CURRENT),15);assert.equal(rate(14000001,PLAN),6);
  assert.equal(rate(53e6,CURRENT),24);assert.equal(rate(53e6,PLAN),15);assert.equal(rate(53000001,PLAN),24);assert.equal(rate(2e9,PLAN),45);
});
test('salary results reproduce the government examples',()=>{
  assert.equal(salary(5000).bracketCut,99000);
  const a=salary(5000,{meal:true});assert.ok(a.cut>185000&&a.cut<200000,a.cut); // 약 19만원
  const b=salary(8500,{meal:true});assert.ok(b.cut>540000&&b.cut<555000,b.cut); // 최대 약 55만원
  assert.equal(salary(8500).mealCut,0);assert.equal(b.cut,b.bracketCut+b.mealCut);
});
test('pension increase is the 0.25%p rate change on the same salary',()=>{
  assert.equal(salary(5000).pensionUp,125040);assert.equal(salary(8000).pensionUp,salary(12000).pensionUp);
  assert.ok(salary(5000).net<0);assert.ok(salary(8000).net>0);
});
test('no cut when there is no tax or the base stays in the 6% bracket',()=>{
  const none=salary(500);assert.equal(none.before,0);assert.equal(none.cut,0);
  const low=salary(2400);assert.ok(low.before>0&&low.base<14e6);assert.equal(low.cut,0);
});
test('high salary flag and input limits',()=>{
  assert.equal(salary(12000).creditCutPending,false);assert.equal(salary(12001).creditCutPending,true);
  for(const bad of [{salary:0},{salary:-1},{salary:1.5},{family:0},{family:31},{salary:2e9}])assert.throws(()=>fromSalary({salary:5e7,family:1,meal:false,...bad},policy),RangeError);
  for(const bad of [-1,NaN,3e9])assert.throws(()=>fromBase(bad),RangeError);
});
test('page states that the figures are a proposal and is linked from home',()=>{
  const s=read('calculators/finance/tax-bracket/index.html');
  assert.match(s,/2026\.12\.29 정부 발표안/);assert.match(s,/국회/);assert.match(s,/공제 축소/);
  assert.match(read('index.html'),/href="calculators\/finance\/tax-bracket\/"/);
  assert.equal(pageId('/eojjeoda-tools/calculators/finance/tax-bracket/'),'tax_bracket');
  assert.deepEqual(eventParams('calculate_result','tax_bracket'),{calculator_id:'tax_bracket'});assert.equal(eventParams('calculate_result','tax_bracket:5000'),null);
});
