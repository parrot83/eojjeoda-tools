import {readNumeric,setNumeric,bindNumericFields} from '../../../assets/js/numeric-input.mjs?v=1';
import {fromBase,fromSalary} from './logic.mjs?v=1.0';
bindNumericFields();
const $=id=>document.getElementById('tb-'+id),won=n=>Math.round(n).toLocaleString('ko-KR')+'원',man=n=>Math.round(n/10000).toLocaleString('ko-KR')+'만원';
const track=n=>window.eojjeodaTrack?.(n,'tax_bracket'),node=(t,s='')=>{const e=document.createElement(t);e.textContent=s;return e;};
let policy,shareText='';
function number(id,factor){const v=readNumeric($(id)),n=Number(v);if(v.trim()==='')throw Error('빈칸을 채워 주세요.');if(!Number.isFinite(n)||n<0)throw Error('입력값을 확인해 주세요.');return Math.floor(n*factor+1e-7);}
function table(rows){const t=node('table'),b=node('tbody');t.className='sa-table';for(const [k,v] of rows){const r=node('tr');r.append(node('th',k),node('td',v));b.append(r);}t.append(b);$('table').replaceChildren(t);}
function render(){
 shareText='';$('copy').disabled=$('share').disabled=true;$('fallback').hidden=true;$('status').textContent='';$('table').replaceChildren();
 for(const id of ['error','lead','cut','verdict','note'])$(id).textContent='';
 const bySalary=$('mode').value==='salary';$('salary-box').hidden=!bySalary;$('base-box').hidden=bySalary;
 try{
  const r=bySalary?fromSalary({salary:number('salary',10000),family:number('family',1),meal:$('meal').checked},policy):fromBase(number('base',10000));
  const rates=r.rateBefore===r.rateAfter?r.rateBefore+'% 그대로':r.rateBefore+'% → '+r.rateAfter+'%';
  $('lead').textContent='발표안대로면 1년에 줄어드는 세금';$('cut').textContent=won(r.cut);
  if(bySalary){
   $('verdict').textContent=r.cut===0?'이 조건에서는 줄어들 세금이 없습니다.':'한 달로 나누면 '+won(r.cut/12)+'입니다. '+(r.net>=0?'국민연금을 더 내고도 1년에 '+won(r.net)+' 남습니다.':'국민연금이 더 많이 올라 1년에 '+won(-r.net)+' 모자랍니다.');
   table([['추정 과세표준',man(r.base)],['내 마지막 세율',rates],['구간 상향으로 줄어드는 세금',won(r.bracketCut)],['식대 비과세로 줄어드는 세금',won(r.mealCut)],['2027년 국민연금 추가 부담',won(r.pensionUp)],['세금 감소 − 국민연금 추가',(r.net>0?'+':'')+won(r.net)]]);
   $('note').textContent=r.creditCutPending?'연봉 1억 2,000만원 초과자는 공제 축소가 함께 추진돼 실제로 줄어드는 세금은 이보다 적을 수 있습니다.':'지방소득세를 포함한 추정액입니다. 구간 상향으로 줄어든 세금은 월급이 아니라 2028년 초 연말정산에 반영됩니다.'+($('meal').checked?' 식대는 법이 바뀐 뒤 받는 달부터 월급에 바로 반영하고, 그 전 달은 연말정산에 반영할 계획입니다.':'');
  }else{
   $('verdict').textContent=r.cut===0?'과세표준 1,400만원 이하는 구간이 올라도 세금이 같습니다.':'한 달로 나누면 '+won(r.cut/12)+'입니다.';
   table([['과세표준',man(r.base)],['내 마지막 세율',rates],['세액공제 전 줄어드는 세금',won(r.cut)]]);$('note').textContent='지방소득세를 포함한 금액입니다.';
  }
  shareText=['어쩌다 생활정보 · 소득세 구간 상향 계산','1년에 줄어드는 세금: '+won(r.cut),...(bySalary?['2027년 국민연금 추가 부담: '+won(r.pensionUp)]:[]),'2026.12.29 정부 발표안 기준 추정','https://parrot83.github.io/eojjeoda-tools/calculators/finance/tax-bracket/'].join('\n');
  $('copy').disabled=$('share').disabled=false;
 }catch(e){$('error').textContent=e.message;}
}
async function copy(){if(!shareText)return;try{await navigator.clipboard.writeText(shareText);track('copy_result');$('status').textContent='복사했습니다.';}catch{$('fallback').hidden=false;$('fallback').value=shareText;$('fallback').focus();$('fallback').select();$('status').textContent='아래 내용을 직접 복사하세요.';}}
try{
 const res=await fetch('../salary/policy.json?v=1.8.1');if(!res.ok)throw Error();policy=await res.json();
 for(const id of ['salary','family','base']){$(id).addEventListener('input',render);$(id).addEventListener('change',()=>{if(shareText)track('calculate_result');});}
 for(const id of ['mode','meal'])$(id).addEventListener('change',()=>{render();track('preset_change');});
 document.querySelectorAll('[data-salary]').forEach(b=>b.addEventListener('click',()=>{setNumeric($('salary'),b.dataset.salary);render();track('preset_change');}));
 $('reset').addEventListener('click',()=>{$('mode').value='salary';$('meal').checked=false;setNumeric($('salary'),'5000');setNumeric($('family'),'1');setNumeric($('base'),'5300');render();});
 $('copy').addEventListener('click',copy);
 $('share').addEventListener('click',async()=>{if(!shareText)return;if(!navigator.share){await copy();return;}try{await navigator.share({text:shareText});track('share_result');}catch(e){if(e.name!=='AbortError')await copy();}});
 render();
}catch{$('error').textContent='정책 데이터를 불러오지 못했습니다. 새로고침해 주세요.';}
