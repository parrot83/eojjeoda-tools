import {readNumeric, setNumeric, bindNumericFields} from '../../../assets/js/numeric-input.mjs?v=1';
import {estimate} from './logic.mjs?v=1.8.1';
bindNumericFields();
const $=id=>document.getElementById('sa-'+id),won=n=>Math.round(n).toLocaleString('ko-KR')+'원',delta=n=>(n>0?'+':'')+won(n),node=(t,s='',c='')=>{const e=document.createElement(t);e.textContent=s;if(c)e.className=c;return e;},track=n=>window.eojjeodaTrack?.(n,'salary');
let policy,shareText='',lastMode='annual';
function num(id,optional=false){const v=readNumeric($(id));if(v.trim()===''){if(optional)return null;throw Error('빈 입력값을 확인하세요.');}const n=Number(v);if(!Number.isFinite(n)||n<0)throw Error('입력값을 확인하세요.');return n;}
function money(id,factor=10000){const n=num(id)*factor;if(n>1200000000)throw Error('급여 입력 범위를 확인하세요.');return Math.floor(n+1e-7);}
function render(){shareText='';$('copy').disabled=$('share').disabled=true;$('fallback').hidden=true;$('status').textContent='';$('results').replaceChildren();$('breakdown').replaceChildren();
try{const factor=$('mode').value==='annual'?10000/12:10000,common={exempt:money('exempt'),family:num('family')},a=estimate({...common,children:num('children26'),gross:money('gross26',factor),manualTax:num('tax26',true)},policy,'2026'),b=estimate({...common,children:num('children27'),gross:money('gross27',factor),manualTax:num('tax27',true)},policy,'2027'),c=estimate({...common,children:num('children27'),gross:money('gross27',factor),manualTax:num('tax27',true)},policy,'2027',true);
$('error').textContent='';const rows=[['2026년 추정',a],['2027년 고용보험 0.9% 유지 가정',b],['2027 고용보험 1% 인상안 (미확정)',c]];
for(const [name,r] of rows){const box=node('article','','compare-row');box.append(node('strong',name),node('div',won(r.averageNet)+'/월','metric'),node('p','연간 '+won(r.annualNet)+' · 1~6월 '+won(r.first.net)+' · 7~12월 '+won(r.second.net),'cost-detail'),node('p','세전 월급 '+won(r.gross)+' · '+(r.manual?'직접 입력 소득세':'연간 단순 세금 추정'),'cost-detail'));$('results').append(box);}
$('results').append(node('p','2026년 대비 2027년 (고용보험 0.9% 유지): 월 '+delta(b.averageNet-a.averageNet)+' / 연 '+delta(b.annualNet-a.annualNet),'metric'),node('p','고용보험 인상안 추가 영향: 월 '+delta(c.averageNet-b.averageNet)+' / 연 '+delta(c.annualNet-b.annualNet),'cost-detail'));
const table=node('table','','sa-table'),thead=node('thead'),tr=node('tr');for(const t of ['공제 항목','2026','2027 유지','2027 인상안'])tr.append(node('th',t));thead.append(tr);table.append(thead);const body=node('tbody');
for(const [key,label] of [['pension','국민연금'],['health','건강보험'],['care','장기요양'],['employment','고용보험'],['accident','산재보험'],['total','보험료 합계'],['incomeTax','소득세'],['localTax','지방소득세']]){const line=node('tr');line.append(node('th',label));for(const r of [a,b,c])line.append(node('td',won((r.first[key]+r.second[key])/2)));body.append(line);}
table.append(body);const wrap=node('div','','sa-table-wrap');wrap.append(table);$('breakdown').append(wrap);
shareText=['어쩌다 생활정보 · 2027 연봉 실수령액 예상','2026년 세율 기반 단순 세금 추정 또는 직접 입력',...rows.map(([k,r])=>k+': 월 '+won(r.averageNet)+' / 연 '+won(r.annualNet)),'2027 미확정 항목 포함 · 실제 급여명세서와 다를 수 있음','https://parrot83.github.io/eojjeoda-tools/calculators/finance/salary/'].join('\n');$('copy').disabled=$('share').disabled=false;
}catch(e){$('error').textContent=e.message;}}
async function copy(){if(!shareText)return;try{await navigator.clipboard.writeText(shareText);track('copy_result');$('status').textContent='복사했습니다.';}catch{$('fallback').hidden=false;$('fallback').value=shareText;$('fallback').focus();$('fallback').select();$('status').textContent='아래 내용을 직접 복사하세요.';}}
try{const res=await fetch('./policy.json?v=1.8.1');if(!res.ok)throw Error();policy=await res.json();
for(const id of ['gross26','gross27','exempt','family','children26','children27','tax26','tax27']){$(id).addEventListener('input',render);$(id).addEventListener('change',()=>{if(shareText)track('calculate_result');});}
$('mode').addEventListener('change',()=>{
 const next=$('mode').value;
 if(next!==lastMode){
  const factor=next==='monthly'?1/12:12;
  for(const id of ['gross26','gross27']){
   const input=$(id),raw=readNumeric(input),value=Number(raw);
   if(raw==='')continue;
   setNumeric(input,Number.isFinite(value)?String(Number((value*factor).toFixed(8))):'');
  }
  lastMode=next;
 }
 render();track('preset_change');
});
document.querySelectorAll('[data-salary]').forEach(b=>b.addEventListener('click',()=>{const v=Number(b.dataset.salary);for(const id of ['gross26','gross27'])setNumeric($(id),$('mode').value==='annual'?v:(v/12).toFixed(8));setNumeric($('tax26'),'');setNumeric($('tax27'),'');render();track('preset_change');}));
$('reset').addEventListener('click',()=>{$('mode').value=lastMode='annual';for(const [k,v] of Object.entries({gross26:5000,gross27:5000,exempt:20,family:1,children26:0,children27:0,tax26:'',tax27:''}))setNumeric($(k),v);render();});
$('copy').addEventListener('click',copy);$('share').addEventListener('click',async()=>{if(!shareText)return;if(!navigator.share){await copy();return;}try{await navigator.share({text:shareText});track('share_result');}catch(e){if(e.name!=='AbortError')await copy();}});render();
}catch(e){$('error').textContent='정책 데이터를 불러오지 못했습니다. 새로고침해 주세요.';}
