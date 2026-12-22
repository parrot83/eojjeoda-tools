// Wording that must stay true on both sides of 2027-01-01.
// Sources: 소득세법 법률 제22151호, 조세특례제한법 법률 제22152호 (2026-12-22 공포, 2027-01-01 시행),
// 전월세 안심신탁-주택연금 연계 공동 보도자료 (2026-12-17).
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const files=['index.html',...readdirSync(new URL('calculators/',root),{recursive:true}).map(p=>'calculators/'+String(p).replaceAll('\\','/')).filter(p=>/\.(html|mjs|json)$/.test(p))];
const page=dir=>readdirSync(new URL(dir,root)).filter(p=>/\.(html|mjs|json)$/.test(p)).map(p=>read(dir+p)).join('\n');
const finance='calculators/finance/',INCOME_TAX=/법률 제22151호/,SPECIAL_TAX=/법률 제22152호/;

test('no page uses a year relative to the reading date',()=>{
  assert.ok(files.length>50);
  for(const p of files)assert.doesNotMatch(read(p),/내년|올해|작년|지난해/,p);
});
test('auto tax names 2027 prepayment explicitly',()=>assert.match(read(finance+'auto-tax/index.html'),/2026년과 2027년 자동차세/));
test('pension trust states the start date without calling it upcoming',()=>{
  for(const s of [read('index.html'),page(finance+'pension-trust-compare/')])assert.doesNotMatch(s,/시행 예정|NOT_STARTED/);
  assert.match(read(finance+'pension-trust-compare/index.html'),/2027\.01\.01부터 시행/);
});
test('rent credit is presented as enacted law',()=>{
  const s=page(finance+'rent-tax-credit/');
  assert.doesNotMatch(s,/상임위 수정안|확정 세법이 아닙니다|공포 필요|미확정|적용 예정|not_enacted|2026 현행/);
  assert.match(s,SPECIAL_TAX);assert.doesNotMatch(read('index.html'),/상임위 수정안/);
  const p=JSON.parse(read(finance+'rent-tax-credit/policy.json'));
  assert.equal(p.effective,'2027-01-01');assert.equal(p.promulgated,'2026-12-22');
});
test('capital gains deduction is presented as enacted law',()=>{
  const s=page(finance+'capital-gains-tax/');
  assert.doesNotMatch(s,/개정안|부칙 미확인|공포 미확인|unverified|2026 현행/);
  assert.match(s,INCOME_TAX);assert.match(s,/2026년에 양도하면 2026년 기준/);
});
test('salary separates enacted dependent rules from the pending insurance rate',()=>{
  const s=read(finance+'salary/index.html');
  assert.doesNotMatch(s,/미확정 세제 개정안/);assert.match(s,INCOME_TAX);
  assert.match(s,/100만원에서 300만원/);assert.match(s,/500만원에서 750만원/);
  assert.match(read(finance+'salary/calculator.mjs'),/고용보험 1% 인상안 \(미확정\)/);
});
test('child fund separates the enacted tax rule from the undecided grant',()=>{
  const s=read('calculators/welfare/child-fund/index.html');
  assert.doesNotMatch(s,/본회의 최종 의결·공포/);assert.match(s,SPECIAL_TAX);assert.match(s,/정부지원금 미확정/);
});
test('result labels name a year instead of "현행"',()=>{
  const s=read(finance+'salary/calculator.mjs');
  assert.doesNotMatch(s,/현행/);assert.match(s,/'2026년 대비 2027년 \(고용보험 0\.9% 유지\): 월 '\+delta\(b\.averageNet-a\.averageNet\)/);
  assert.doesNotMatch(page('calculators/welfare/parental-leave/'),/2026 현행|2026년 현행/);
  assert.doesNotMatch(page('calculators/welfare/childcare-fee/'),/현행 부모급여/);
});
test('capital gains result and share text say both columns use the entered dates',()=>{
  assert.equal(read(finance+'capital-gains-tax/calculator.mjs').split('입력한 보유·거주기간').length-1,2);
  assert.match(read(finance+'capital-gains-tax/calculator.mjs'),/세율과 장기보유특별공제는 두 해가 같고 기본공제만 다릅니다/);
});
test('year-end tax treats the 14m won cap as enacted but not applicable to 2026 rent',()=>{
  const s=read(finance+'year-end-tax/index.html');
  assert.doesNotMatch(s,/최종 공포|1,400만원 개정안|국회 의결안/);
  assert.match(s,/1,400만원 한도는 2027년 1월 1일 이후 지급하는 월세부터/);
});
test('scholarship shows the published 2027 bracket limits and refreshes its cached files',()=>{
  const dir='calculators/welfare/scholarship/',s=read(dir+'index.html');
  assert.doesNotMatch(page(dir),/추후 확정/);
  assert.match(s,/가 4,850,920원, 나 9,008,851원, 다 13,859,770원, 라 20,789,655원 이하/);
  assert.match(s,/calculator\.mjs\?v=1\.21/);assert.match(read(dir+'calculator.mjs'),/policy\.json\?v=1\.21/);
});
test('earned income credit names the enacted 2027 change',()=>{
  const s=read('calculators/welfare/earned-income-credit/index.html');
  assert.doesNotMatch(s,/개편안/);assert.match(s,/2027년 귀속분부터 오르는 소득 기준과 지급액\(2026\.12\.22 공포\)/);
});
