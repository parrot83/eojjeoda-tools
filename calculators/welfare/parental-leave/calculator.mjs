import {bindNumeric, readNumeric, bindNumericFields} from '../../../assets/js/numeric-input.mjs?v=1';
import {estimate} from './logic.mjs?v=1.5';
bindNumericFields();
const $=id=>document.getElementById('pl-'+id), won=n=>Math.round(n).toLocaleString('ko-KR')+'원';
const node=(t,s='',c='')=>{const e=document.createElement(t);e.textContent=s;if(c)e.className=c;return e;};
const track=n=>window.eojjeodaTrack?.(n,'parental_leave');
let state=[{wage:4500000,months:6,extended:false},{wage:4500000,months:6,extended:false}],policy,shareText='';
const count=()=>$('mode').value==='joint'?2:1;
function draw(){
 $('parents').replaceChildren();$('special-box').hidden=count()===1;
 for(let i=0;i<count();i++){const p=state[i],box=node('fieldset','','product-card');box.append(node('legend',count()===1?'신청자':i===0?'부모 A':'부모 B'));
 const grid=node('div','','product-fields');
 for(const [k,label,min,max] of [['wage','월 통상임금 (원)',0,100000000],['months','총 휴직 개월',count()===2?0:1,18]]){const wrap=node('div'),lab=node('label',label),input=node('input');input.id='pl-'+i+'-'+k;lab.htmlFor=input.id;input.type='text';input.inputMode='numeric';input.min=min;input.max=max;input.step=1;input.value=p[k];bindNumeric(input,{grouping:k==='wage'});input.addEventListener('input',()=>{p[k]=readNumeric(input);render();});input.addEventListener('change',()=>{if(shareText)track('calculate_result');});wrap.append(lab,input);grid.append(wrap);}
 const lab=node('label'),check=node('input');check.type='checkbox';check.checked=p.extended;check.addEventListener('change',()=>{p.extended=check.checked;render();if(shareText)track('calculate_result');});lab.append(check,document.createTextNode(' 13~18개월 사용 가능 법정 연장 자격 확인'));box.append(grid,lab);$('parents').append(box);}
}
function num(v){if(String(v).trim()==='')throw Error('빈 입력값을 확인하세요.');return Number(v);}
function render(){shareText='';$('copy').disabled=$('share').disabled=true;$('fallback').hidden=true;$('status').textContent='';$('results').replaceChildren();for(const id of ['total','ordinary','extra'])$(id).textContent='—';$('summary').textContent='';
 try{const mode=$('mode').value,r=estimate({mode,parents:state.slice(0,count()).map(p=>({...p,wage:num(p.wage),months:num(p.months)})),eligibleMonths:Number($('special').value)},policy);
 $('error').textContent='';$('total').textContent=won(r.total);$('ordinary').textContent=won(r.ordinary);$('extra').textContent=won(r.extra);$('summary').textContent=(count()===2?'부모 A '+won(r.totals[0])+' · 부모 B '+won(r.totals[1])+' · 6+6 특례 '+r.special+'개월':'신청자 총 '+won(r.totals[0]));
 const max=Math.max(1,...r.series.flat().map(x=>x.benefit));for(let i=0;i<Math.max(...r.series.map(s=>s.length));i++){const row=node('div','','compare-row');row.append(node('strong',(i+1)+'개월차'));for(let j=0;j<r.series.length;j++){const entry=r.series[j][i];if(!entry)continue;const line=node('div','','compare-top');line.append(node('span',count()===2?'부모 '+(j?'B':'A'):'신청자'),node('strong',won(entry.benefit)));row.append(line);const bar=node('progress');bar.max=max;bar.value=entry.benefit;bar.setAttribute('aria-label',(i+1)+'개월차 '+(j?'B':'A')+' 예상급여');row.append(bar);} $('results').append(row);}
 shareText=['어쩌다 생활정보 · 육아휴직 급여 예상','2026.11.30 확인 기준 / 2027 예상',...r.totals.map((v,i)=>'부모 '+(i?'B':'A')+' 총 '+won(v)),'합산 '+won(r.total),'특례 추가 '+won(r.extra),'실제 입금 일정과 다를 수 있음','https://parrot83.github.io/eojjeoda-tools/calculators/welfare/parental-leave/'].join('\n');$('copy').disabled=$('share').disabled=false;
 }catch(e){$('error').textContent=e.message;}}
async function copy(){if(!shareText)return;try{await navigator.clipboard.writeText(shareText);track('copy_result');$('status').textContent='복사했습니다.';}catch{$('fallback').hidden=false;$('fallback').value=shareText;$('fallback').focus();$('fallback').select();$('status').textContent='아래 내용을 직접 복사하세요.';}}
try{const res=await fetch('./policy.json?v=1.5');if(!res.ok)throw Error();policy=await res.json();draw();render();$('mode').addEventListener('change',()=>{draw();render();track('preset_change');});$('special').addEventListener('change',()=>{render();if(shareText)track('calculate_result');});
 function example(unequal){$('mode').value='joint';$('special').value=unequal?3:6;state=[{wage:4500000,months:unequal?12:6,extended:false},{wage:4500000,months:unequal?3:6,extended:false}];draw();render();track('preset_change');}
 $('example').addEventListener('click',()=>example(false));$('unequal').addEventListener('click',()=>example(true));$('copy').addEventListener('click',copy);$('share').addEventListener('click',async()=>{if(!shareText)return;if(!navigator.share){await copy();return;}try{await navigator.share({text:shareText});track('share_result');}catch(e){if(e.name!=='AbortError')await copy();}});
}catch(e){$('error').textContent='정책 데이터를 불러오지 못했습니다. 새로고침해 주세요.';}
