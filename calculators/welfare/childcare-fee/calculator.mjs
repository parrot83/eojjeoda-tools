import {readNumeric, setNumeric, bindNumericFields} from '../../../assets/js/numeric-input.mjs?v=1';
import {calculate} from './logic.mjs?v=1.12';
bindNumericFields();
const $=id=>document.getElementById('cf-'+id),won=v=>v.toLocaleString('ko-KR')+'원',signed=v=>(v>0?'+':'')+won(v),track=n=>window.eojjeodaTrack?.(n,'childcare_fee');
let policy,share='';
function row(root,label,value){const d=document.createElement('div'),a=document.createElement('span'),b=document.createElement('strong');d.className='compare-top';a.textContent=label;b.textContent=value;d.append(a,b);root.append(d);}
function number(id){return $(id).value.trim()===''?NaN:Number(readNumeric($(id)));}
function render(){share='';$('copy').disabled=$('share').disabled=true;$('results').replaceChildren();$('total').replaceChildren();$('fallback').hidden=true;$('status').textContent='';
 try{const x={group:$('group').value,age:$('age').value,children:number('kids'),months:number('months')},r=calculate(x,policy);$('error').textContent='';
 for(const [k,v] of [['2026 보육료 바우처',r.current],['2027 예상 보육료 바우처',r.estimate],['2026 부모급여 현금 차액',r.cashBefore],['2027 예상 부모급여 현금 차액',r.cashAfter]])row($('results'),k,won(v));
 for(const [k,v] of [['월 보육료 증가',r.monthlyDelta],['월 현금 차액 변화',r.monthlyCashDelta],['월 보육료+현금 합계 변화',r.monthlyTotalDelta],[x.months+'개월 보육료 증가',r.periodDelta],[x.months+'개월 현금 차액 변화',r.periodCashDelta],[x.months+'개월 보육료+현금 합계 변화',r.periodTotalDelta]])row($('total'),k,signed(v));
 share=['어쩌다 생활정보 · 2027 어린이집 보육료 비교','6% 단순 예상 / 2026년 부모급여 유지 가정',x.group+'세반 · '+x.children+'명 · '+x.months+'개월 환산','월 보육료 증가 '+signed(r.monthlyDelta),'월 현금 차액 변화 '+signed(r.monthlyCashDelta),'기간 보육료 증가 '+signed(r.periodDelta),'기간 현금 차액 변화 '+signed(r.periodCashDelta),'기간 보육료+현금 합계 변화 '+signed(r.periodTotalDelta),'확정 지급액 아님 · 동일 조건 가정','https://parrot83.github.io/eojjeoda-tools/calculators/welfare/childcare-fee/'].join('\n');
 $('copy').disabled=$('share').disabled=false;
 }catch(e){$('error').textContent=e.message;}}
async function copy(){if(!share)return;try{await navigator.clipboard.writeText(share);track('copy_result');$('status').textContent='복사했습니다.';}catch{$('fallback').hidden=false;$('fallback').value=share;$('fallback').focus();$('fallback').select();$('status').textContent='직접 복사해 주세요.';}}
try{const res=await fetch('./policy.json?v=1.12');if(!res.ok)throw Error();policy=await res.json();
 for(const id of ['group','age','kids','months']){$(id).addEventListener('input',render);$(id).addEventListener('change',()=>{render();if(share)track('calculate_result');});}
 for(const [id,group,age,kids,months] of [['infant','0','under12',1,1],['twins','1','under24',2,12],['older','2','older',2,12]])$(id).addEventListener('click',()=>{$('group').value=group;$('age').value=age;setNumeric($('kids'),kids);setNumeric($('months'),months);render();track('preset_change');});
 $('copy').addEventListener('click',copy);$('share').addEventListener('click',async()=>{if(!share)return;if(!navigator.share){await copy();return;}try{await navigator.share({text:share});track('share_result');}catch(e){if(e.name!=='AbortError')await copy();}});render();
}catch{$('error').textContent='정책 데이터를 불러오지 못했습니다. 새로고침해 주세요.';}
