import {readNumeric,setNumeric,bindNumericFields} from '../../../assets/js/numeric-input.mjs?v=1';
import {compare} from './logic.mjs?v=1';
bindNumericFields();
const $=id=>document.getElementById('mr-'+id),keys=['principal','oldRate','newRate','oldMonths','newMonths','fee','otherCost','horizon','changeMonth','oldDelta','newDelta'],selects=['oldMethod','newMethod'];
const defaults={principal:30000,oldRate:5.2,newRate:4.7,oldMonths:300,newMonths:300,fee:1000000,otherCost:0,horizon:60,changeMonth:7,oldDelta:0.5,newDelta:0};
const won=v=>(Math.round(v)||0).toLocaleString('ko-KR')+'원',signed=v=>(Math.round(v)>0?'+':'')+won(v),track=n=>window.eojjeodaTrack?.(n,'mortgage_refinance');
let state=null,share='';
function value(k){const el=$(k),raw=readNumeric(el);if(el.value.trim()===''||raw.trim()===''||!Number.isFinite(Number(raw)))throw new Error('비어 있거나 올바르지 않은 숫자 입력을 확인해 주세요.');return Number(raw);}
function make(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;}
function row(root,label,text){const el=make('div',undefined,'compare-top mr-result-row');el.append(make('span',label),make('strong',text));root.append(el);}
function metric(root,label,text,bad=false){const el=make('div',undefined,'mr-metric');el.append(make('small',label),make('div',text,'metric'+(bad?' mr-bad':'')));root.append(el);}
function section(root,label){root.append(make('h3',label,'mr-section-title'));}
function render(){
 state=null;share='';$('copy').disabled=$('share').disabled=$('csv').disabled=true;$('detail').hidden=true;$('results').replaceChildren();$('table').replaceChildren();$('fallback').hidden=true;$('fallback').value='';$('status').textContent='';$('amountHint').textContent='';$('shock').hidden=!$('scenario').checked;
 try{
 const scenario=$('scenario').checked;const x=Object.fromEntries(keys.filter(k=>scenario||!['changeMonth','oldDelta','newDelta'].includes(k)).map(k=>[k,value(k)]));x.principal*=10000;for(const k of selects)x[k]=$(k).value;x.scenario=scenario;
 if(x.principal%10000!==0)throw new Error('대출잔액은 만원 단위 정수로 입력해 주세요.');
 const r=compare(x);$('error').textContent='';$('amountHint').textContent=won(x.principal);const root=$('results'),m=make('div',undefined,'mr-metrics');
 metric(m,'기존 첫 달 납입액',won(r.old[0].payment));metric(m,'신규 첫 달 납입액',won(r.next[0].payment));metric(m,'첫 달 납입액 감소 (+) / 증가 (-)',signed(r.initialPaymentDelta),r.initialPaymentDelta<0);metric(m,`${x.horizon}개월 순절감액`,signed(r.selected.net),r.selected.net<0);root.append(m);
 section(root,'첫 달 및 첫 12개월 비교');row(root,'기존 / 신규 첫 달 이자',`${won(r.old[0].interest)} / ${won(r.next[0].interest)}`);row(root,'기존 누적 이자',won(r.year.oldInterest));row(root,'신규 누적 이자',won(r.year.newInterest));row(root,'첫 12개월 이자 절감액 (비용 제외)',signed(r.year.gross));row(root,'대환 비용 포함 순절감액',signed(r.year.net));
 section(root,`${x.horizon}개월 후 동일 시점 비교`);row(root,'기존 / 신규 누적 이자',`${won(r.selected.oldInterest)} / ${won(r.selected.newInterest)}`);row(root,'기존 / 신규 누적 납입액 (신규 비용 포함)',`${won(r.selected.oldPaid)} / ${won(r.selected.newPaid)}`);row(root,'기존 / 신규 남은 원금',`${won(r.selected.oldBalance)} / ${won(r.selected.newBalance)}`);row(root,'이자 차이 (비용 제외)',signed(r.selected.gross));row(root,'대환 비용',won(r.cost));row(root,'순절감액',signed(r.selected.net));
 section(root,'전체 만기 비교');row(root,'기존 / 신규 총이자',`${won(r.end.oldInterest)} / ${won(r.end.newInterest)}`);row(root,'총이자 차이 − 비용',signed(r.end.net));
 const recovery=r.firstRecovery===null?'비용 회수 또는 양의 이자 절감 없음':`${r.firstRecovery}개월`;
 row(root,r.cost===0?'양의 이자 절감 시작 (초기 비용 0원)':'최초 비용 회수 시점',recovery);row(root,'이후 만기까지 순손실 없는 시점',r.sustainedRecovery===null?'해당 없음':`${r.sustainedRecovery}개월`);
 if(r.firstRecoveryReversed)root.append(make('p','처음 비용을 회수한 뒤 다시 순손실 구간에 진입합니다. 만기 변경과 금리변동에 주의하세요.','notice'));
 if(x.newMonths!==x.oldMonths)root.append(make('p','만기가 다릅니다. 월 납입액 감소만으로 유리하다고 판단하지 말고 같은 시점의 잔액과 총이자를 함께 보세요.','notice'));
 if(x.scenario)root.append(make('p',`금리 변경 가정: ${x.changeMonth}개월 차, 기존 ${x.oldDelta}%p / 신규 ${x.newDelta}%p. 실제 금리 전망 아님.`,'muted'));
 const frag=document.createDocumentFragment();for(const t of r.rows){const tr=make('tr');for(const v of [t.month,won(t.oldPayment),won(t.newPayment),won(t.oldBalance),won(t.newBalance),signed(t.net)])tr.append(make('td',String(v)));frag.append(tr);}$('table').append(frag);$('detail').hidden=false;
 share=['어쩌다 생활정보 · 주담대 갈아타기 계산기',`대출잔액 ${won(x.principal)}`,`기존 ${x.oldRate}% / ${x.oldMonths}개월 / ${x.oldMethod==='equal_payment'?'원리금균등':'원금균등'}`,`신규 ${x.newRate}% / ${x.newMonths}개월 / ${x.newMethod==='equal_payment'?'원리금균등':'원금균등'}`,`대환 비용 ${won(r.cost)}`,`첫 달 기존 ${won(r.old[0].payment)} / 신규 ${won(r.next[0].payment)}`,`${x.horizon}개월 순절감액 ${signed(r.selected.net)}`,`같은 시점 잔액 기존 ${won(r.selected.oldBalance)} / 신규 ${won(r.selected.newBalance)}`,`전체 만기 순절감액 ${signed(r.end.net)}`,`${r.cost===0?'양의 이자 절감 시작 (비용 없음)':'최초 비용 회수'} ${recovery}`,`만기까지 순손실 없는 회수 ${r.sustainedRecovery===null?'해당 없음':r.sustainedRecovery+'개월'}`,x.scenario?`금리 변경 ${x.changeMonth}개월 차, 기존 ${x.oldDelta}%p / 신규 ${x.newDelta}%p`:'금리 유지 가정','가상 비교용 · 실제 은행 견적 아님'].join('\n');state={x,r};$('copy').disabled=$('share').disabled=$('csv').disabled=false;
 }catch(e){$('error').textContent=e.message;$('results').replaceChildren(make('p','입력값을 확인해 주세요.'));}
}
function preset(k,v){setNumeric($(k),v);render();if(state)track('preset_change');}
for(const k of [...keys,...selects,'scenario']){$(k).addEventListener('input',render);$(k).addEventListener('change',()=>{render();if(state)track('calculate_result');});}
for(const b of document.querySelectorAll('[data-amount]'))b.addEventListener('click',()=>preset('principal',Number(b.dataset.amount)));
for(const b of document.querySelectorAll('[data-months]'))b.addEventListener('click',()=>preset(b.closest('[data-term]').dataset.term,Number(b.dataset.months)));
$('sameTerm').addEventListener('click',()=>{try{preset('newMonths',value('oldMonths'));}catch{render();}});$('fullTerm').addEventListener('click',()=>{try{preset('horizon',Math.max(value('oldMonths'),value('newMonths')));}catch{render();}});
function load(example){for(const k of keys)setNumeric($(k),example?defaults[k]:({principal:0,oldRate:0,newRate:0,oldMonths:300,newMonths:300,horizon:60,changeMonth:7}[k]??0));for(const k of selects)$(k).value='equal_payment';$('scenario').checked=false;render();if(example&&state)track('preset_change');}
$('example').addEventListener('click',()=>load(true));$('reset').addEventListener('click',()=>load(false));
async function copy(){if(!share)return;const text=share;try{await navigator.clipboard.writeText(text);track('copy_result');$('status').textContent='복사했습니다.';}catch{if(share!==text)return;$('fallback').hidden=false;$('fallback').value=text;$('fallback').focus();$('fallback').select();$('status').textContent='직접 복사해 주세요.';}}
$('copy').addEventListener('click',copy);$('share').addEventListener('click',async()=>{if(!share)return;const text=share;if(!navigator.share){await copy();return;}try{await navigator.share({text});track('share_result');}catch(e){if(e.name!=='AbortError'&&share===text)await copy();}});
$('csv').addEventListener('click',()=>{if(!state)return;const {r}=state;const lines=['월,기존월납입액_원,신규월납입액_원,기존잔액_원,신규잔액_원,기존누적이자_원,신규누적이자_원,대환비용_원,누적순절감액_원',...r.rows.map(t=>[t.month,t.oldPayment,t.newPayment,t.oldBalance,t.newBalance,t.oldInterest,t.newInterest,r.cost,t.net].map(Math.round).join(','))];const url=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=make('a');a.href=url;a.download='mortgage-refinance-schedule.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
render();
