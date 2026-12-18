import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculate,InputError} from '../calculators/finance/pension-trust-compare/logic.mjs';
const cases=JSON.parse(readFileSync(new URL('./pension-trust-compare-vectors.json',import.meta.url),'utf8')).cases;
for(const c of cases) test(`${c.id} ${c.description}`,()=>{
 if(c.expect.status==='ok') assert.deepEqual(calculate(c.input),c.expect.display_won);
 else {
  // Preserve all fixed vectors and additionally check the required rate messages.
  const field={V12:'j',V13:'i',V23:'r'}[c.id];
  if(field) assert.throws(()=>calculate(c.input),e=>e instanceof InputError&&e.field===field&&e.message==='연율을 입력해 주세요.');
  else assert.throws(()=>calculate(c.input),InputError);
 }
});

test('rate messages: blank, precision, range and zero remain distinct',()=>{
 const input=cases.find(c=>c.id==='T01').input;
 for(const [r,message] of [['   ','연율을 입력해 주세요.'],['4.3511','연율은 소수점 셋째 자리까지 입력해 주세요.'],['20.001','0~20% 범위로 입력해 주세요.']]){
  assert.throws(()=>calculate({...input,r}),e=>e instanceof InputError&&e.field==='r'&&e.message===message);
 }
 assert.equal(calculate({...input,r:'0'}).R,0);
});
