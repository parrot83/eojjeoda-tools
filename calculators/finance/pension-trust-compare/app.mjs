import {bindNumeric,readNumeric,setNumeric} from '../../../assets/js/numeric-input.mjs?v=1';
import {calculate,InputError} from './logic.mjs?v=2';
const $=id=>document.getElementById(id);
// Only a fixed calculator ID may reach the shared consent-gated tracker.
const TOOL='pension_trust_compare';
const CANONICAL='https://parrot83.github.io/eojjeoda-tools/calculators/finance/pension-trust-compare/';
const track=name=>window.eojjeodaTrack?.(name,TOOL);
function clearFallback(){ $('share-fallback').hidden=true;$('share-fallback').value=''; }
function manualCopy(text,message){$('share-fallback').hidden=false;$('share-fallback').value=text;$('share-fallback').focus();$('share-fallback').select();$('feedback').textContent=message;}
const defs=[['pension','pension_kind','연금액 출처',[['','선택'],['actual','실제 지급액'],['estimate','HF 예상 지급액']],''],['pension','P','월 주택연금 (원)','money',''],['rental','mode','임대수익 입력 방식',[['direct','공식 조회액 직접 입력'],['deposit','예치금으로 단순 계산']],'direct'],['rental','R_direct','HUG 월 임대수익 (원)','money',''],['rental','D','임차인 예치금 (원)','money',''],['rental','r','연 약정수익률 (%)','rate',''],['housing','housing','이주 후 주거 형태',[['jeonse','전세'],['monthly','월세'],['owned','자가(추가 자본비용 제외)']],'jeonse'],['housing','T','새 집 보증금 (원)','money','0'],['housing','i','자기자본 연 기회비용률 (%)','rate',''],['housing','W','새 집 월세 (원)','money','0'],['advanced','L','보증금 중 대출금 (원)','money','0'],['advanced','j','연 대출금리 (%)','rate',''],['advanced','C0','기존 월 주거비 (원)','money','0'],['advanced','C1','이주 후 기타 월비용 (원)','money','0']];
const fields={};let snapshot=null,example=false,generation=0;
const fmt=n=>n.toLocaleString('ko-KR')+'원';const signed=n=>(n>0?'+':'')+fmt(n);
for(const [group,key,label,type,initial] of defs){const wrap=document.createElement('div');wrap.className='field';const l=document.createElement('label');l.htmlFor=key;l.textContent=label;const el=document.createElement(Array.isArray(type)?'select':'input');el.id=key;el.name=key;el.autocomplete='off';if(Array.isArray(type))for(const [v,t] of type){const o=document.createElement('option');o.value=v;o.textContent=t;el.append(o);}el.value=initial;wrap.append(l,el);$(group+'-fields').append(wrap);fields[key]={el,type,initial,wrap};if(!Array.isArray(type)){bindNumeric(el,{grouping:type==='money',decimals:type==='rate'?3:0,strict:true});const h=document.createElement('small');h.id=key+'-unit';wrap.append(h);el.setAttribute('aria-describedby',[el.getAttribute('aria-describedby'),h.id,'error'].filter(Boolean).join(' '));}else el.setAttribute('aria-describedby','error');}
function invalidate(){generation++;snapshot=null;$('results').hidden=true;$('copy').disabled=true;$('share').disabled=true;clearFallback();$('feedback').textContent='';$('error').textContent='';for(const {el} of Object.values(fields))el.removeAttribute('aria-invalid');}
function value(k){const {el,type}=fields[k];return Array.isArray(type)?el.value:readNumeric(el);}
function active(k,on){const f=fields[k];f.el.disabled=!on;f.wrap.hidden=!on;}
// Read large amounts in Korean units without rounding away small remainders.
function amountHint(n){
  if(n<10000)return fmt(n);
  const eok=Math.floor(n/100000000),man=Math.floor(n%100000000/10000),won=n%10000;
  return [eok&&eok+'억',man&&man.toLocaleString('ko-KR')+'만',won&&won.toLocaleString('ko-KR')].filter(Boolean).join(' ')+'원';
}
function refresh(){const dep=value('mode')==='deposit',owned=value('housing')==='owned',monthly=value('housing')==='monthly';active('D',dep);active('r',dep);active('R_direct',!dep);active('T',!owned);active('L',!owned);active('W',monthly);const t=owned?0:Number(value('T')),l=owned?0:Number(value('L'));active('i',!owned&&Number.isFinite(t)&&Number.isFinite(l)&&t>l);active('j',!owned&&Number.isFinite(l)&&l>0);$('equity').textContent=Number.isFinite(t)&&Number.isFinite(l)&&t>=l?'보증금 중 자기자본: '+fmt(t-l):'보증금 및 대출액을 확인하세요.';for(const [k,f] of Object.entries(fields)){if(f.type!=='money')continue;const s=value(k),n=Number(s);$(k+'-unit').textContent=s!==''&&Number.isSafeInteger(n)?amountHint(n):'';}}
function changed(){invalidate();example=false;$('example-note').hidden=true;refresh();}
// Even rejected edits invalidate any earlier result.
for(const {el} of Object.values(fields)){for(const ev of ['beforeinput','paste','drop','compositionstart'])el.addEventListener(ev,changed,true);el.addEventListener('input',changed);el.addEventListener('change',changed);}
function fill(data,isExample){invalidate();for(const [k,f] of Object.entries(fields)){const v=data[k]??f.initial;if(Array.isArray(f.type))f.el.value=String(v);else setNumeric(f.el,v);}example=isExample;$('example-note').hidden=!example;$('advanced').open=false;refresh();}
$('reset').onclick=()=>fill({},false);
const rows=[['P','주택연금'],['R','안심신탁 임대수익'],['G','월 합산 수령액'],['T','새 집 보증금'],['L','대출 조달액'],['E','자기자본'],['C0','기존 월 주거비'],['W','이주 후 월세'],['C1','이주 후 기타 월비용'],['I','월 대출이자'],['O','월 기회비용 (실제 지출 아님)'],['cash_delta','기존 대비 월 현금흐름 차이'],['comparison_delta','기존 대비 비용 고려 차이'],['annual_cash_delta','현금흐름 차이 12개월 환산'],['annual_comparison_delta','비용 고려 차이 12개월 환산']];
const metrics=[['B','기존 월 현금흐름'],['H','이주 후 월 현금흐름'],['K','기회비용 고려 월 비교액'],['comparison_delta','기존 대비 비용 고려 차이']];
function show(input,result){const output={...result};for(const k of ['P','T','L','W','C0','C1'])output[k]=Number(input[k]);const values=[];$('metrics').replaceChildren();for(const [k,label] of metrics){const div=document.createElement('div');div.className='metric';const span=document.createElement('span');span.textContent=label;const strong=document.createElement('strong');strong.id='out-'+k;strong.textContent=k.endsWith('delta')?signed(output[k]):fmt(output[k]);div.append(span,strong);$('metrics').append(div);values.push(label+': '+strong.textContent);}$('breakdown').replaceChildren();for(const [k,label] of rows){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=k.endsWith('delta')?signed(output[k]):fmt(output[k]);dd.dataset.key=k;$('breakdown').append(dt,dd);values.push(label+': '+dd.textContent);}$('basis').textContent=(example?'정부 발표 예시 · ':'')+(input.pension_kind==='actual'?'실제 연금액':'예상 연금액')+' · '+(input.mode==='direct'?'임대수익 직접 입력':'예치금 단순산식');$('interpretation').textContent='비용 고려 차이는 '+(result.comparison_delta>0?'증가':result.comparison_delta<0?'감소':'동일')+'입니다. 이주 추천이나 가입 승인 결과가 아닙니다.';snapshot=['주택연금·안심신탁 이주비용 참고 비교',$('basis').textContent,...values,'세금·원금상환·일회성 비용 제외. 기회비용은 실제 지출 아님. 연간 값은 반올림 전 월값의 12개월 환산.'].join('\n');$('results').hidden=false;$('copy').disabled=false;$('share').disabled=false;$('result-title').focus();track('calculate_result');}
$('calc').addEventListener('submit',e=>{e.preventDefault();invalidate();const x=Object.fromEntries(Object.keys(fields).map(k=>[k,fields[k].el.disabled?0:value(k)]));try{show(x,calculate(x));}catch(err){const k=err instanceof InputError?err.field:'P';$('error').textContent=err instanceof InputError?err.message:'계산을 완료하지 못했습니다.';const el=fields[k]?.el;if(el){if(el.closest('details'))$('advanced').open=true;el.setAttribute('aria-invalid','true');el.focus();}else $('error').focus();}});
// Explicit copy includes values; link sharing NEVER includes them. No event on error or stale result.
$('copy').onclick=async()=>{if(!snapshot)return;const g=generation,text=snapshot;clearFallback();try{await navigator.clipboard.writeText(text);if(g===generation){$('feedback').textContent='결과를 복사했습니다.';track('copy_result');}}catch{if(g===generation)manualCopy(text,'자동 복사 실패. 선택된 결과를 직접 복사해 주세요.');}};
$('share').onclick=async()=>{if(!snapshot)return;const g=generation;clearFallback();try{if(navigator.share)await navigator.share({title:'주택연금·안심신탁 이주비용 비교 계산기',url:CANONICAL});else await navigator.clipboard.writeText(CANONICAL);if(g===generation){$('feedback').textContent='계산기 링크를 공유 또는 복사했습니다.';track('share_result');}}catch(e){if(g===generation&&e?.name!=='AbortError')manualCopy(CANONICAL,'링크 공유 실패. 선택된 계산기 주소를 직접 복사해 주세요.');}};
fill({},false);
// The manual calculator is ready before the optional example request starts.
// Failure or a stalled response must not reset inputs or block calculations.
async function loadExample(){
  const button=$('example'),status=$('example-status');
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),5000);
  try{
    const response=await fetch('./policy.json',{signal:controller.signal,cache:'no-cache'});
    if(!response.ok)throw Error('example response');
    const data=(await response.json())?.example;
    if(!data||typeof data!=='object'||Array.isArray(data)||!defs.every(([,key])=>Object.hasOwn(data,key)&&data[key]!=null))throw Error('example fields');
    // Validate the published example using the same input boundary as manual entry.
    calculate(data);
    button.onclick=()=>fill(data,true);
    button.disabled=false;
    status.textContent='';
    status.hidden=true;
  }catch{
    button.disabled=true;
    status.textContent='정부 발표 예시 데이터를 불러오지 못했습니다. 직접 입력하여 계산할 수 있습니다.';
    status.hidden=false;
  }finally{clearTimeout(timeout);}
}
void loadExample();
