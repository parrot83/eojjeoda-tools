import {bindNumericFields,readNumeric,setNumeric} from '../../../assets/js/numeric-input.mjs?v=1';
import {POLICY,annualize,formulaEstimate,halfPayment,settle,settlementScenarios} from './logic.mjs?v=1';

const $=id=>document.getElementById(id);
const won=n=>n.toLocaleString('ko-KR')+'원';
const type=()=>$('type').value;
const finalType=()=>$('finalType').value;
const track=name=>window.eojjeodaTrack?.(name,'earned_income_credit');
const outputs=['o1','o2','o3','o4','o5'];
let current=new Map(),revision=0;
bindNumericFields();
function val(id){
 const input=$(id),s=readNumeric(input);
 if(!s.trim()||!Number.isSafeInteger(Number(s)))throw Error('입력값을 확인해 주세요. 원 단위 정수를 입력합니다.');
 const n=Number(s),min=input.min!==''?Number(input.min):-Infinity,max=input.max!==''?Number(input.max):Infinity;
 if(n<min||n>max)throw Error('입력값 범위를 확인해 주세요.');
 return n;
}
function updateShare(){const ready=current.size>0;$('copy').disabled=$('share').disabled=!ready;$('status').textContent='';$('share-fallback').hidden=true;$('share-fallback').value='';}
function invalidate(){revision++;current.clear();for(const id of outputs){$(id).textContent='입력이 변경되었습니다. 다시 계산해 주세요.';delete $(id).dataset.error;}updateShare();}
function setCaps(){const a=POLICY[type()],b=POLICY[finalType()];$('annual').max=String(a.max);$('paid').max=String(Math.round(a.max*35/100));for(const id of ['final','case1','case2','case3'])$(id).max=String(b.max);$('months').disabled=$('kind').value!=='continuing';}
function run(id,fn){revision++;try{const text=fn();$(id).textContent=text;delete $(id).dataset.error;current.set(id,text);updateShare();track('calculate_result');}catch(e){$(id).textContent=e.message;$(id).dataset.error='true';current.delete(id);updateShare();}}
$('b1').onclick=()=>run('o1',()=> '연간 환산액 참고: '+won(annualize(val('half'),$('kind').value,$('kind').value==='continuing'?val('months'):6)));
$('b2').onclick=()=>run('o2',()=>{if(!$('assume').checked)throw Error('가정을 확인해야 합니다.');return '산식 참고 연간 예상액: '+won(formulaEstimate(type(),val('gross'),$('band').value))+'\n법정 산정표 및 심사 결정액 아님';});
$('b3').onclick=()=>run('o3',()=>{const r=halfPayment(type(),val('annual'),$('hold').value);return '35% 기본 계산액: '+won(r.basic)+'\n'+r.status+'\n'+(r.amount===null?'지급 예시: 미확정':'12월 지급 예시: '+won(r.amount));});
$('b4').onclick=()=>run('o4',()=>{const r=settle(type(),finalType(),val('final'),val('paid'));return r.status+': '+won(Math.abs(r.diff))+'\n실제 정산과 다를 수 있습니다.';});
$('b5').onclick=()=>run('o5',()=>settlementScenarios(type(),finalType(),val('paid'),['case1','case2','case3'].map(val)).map(r=>won(r.finalAdjusted)+' 가정 → '+r.status+': '+won(Math.abs(r.diff))).join('\n'));
// All input edits invalidate every prior calculation, including common numeric input events.
for(const x of document.querySelectorAll('input,select'))for(const e of ['input','change'])x.addEventListener(e,()=>{setCaps();invalidate();});
$('reset').onclick=()=>{for(const id of ['type','kind','band','hold','finalType'])$(id).selectedIndex=0;$('assume').checked=false;for(const [id,v] of Object.entries({half:4500000,months:6,gross:9000000,annual:1000000,final:1000000,paid:350000,case1:200000,case2:1000000,case3:1500000}))setNumeric($(id),v);setCaps();invalidate();};
function shareText(){return current.size?['어쩌다 일상 · 2026 귀속 근로장려금 반기 지급·정산 참고 계산',...outputs.filter(id=>current.has(id)).map(id=>current.get(id)),'가정에 따른 산술 예시이며 국세청 결정액이 아닙니다.'].join('\n\n'):'';}
async function copy(){const text=shareText(),rev=revision;if(!text)return;try{await navigator.clipboard.writeText(text);if(rev===revision){$('status').textContent='복사했습니다.';track('copy_result');}}catch{if(rev===revision){$('share-fallback').hidden=false;$('share-fallback').value=text;$('share-fallback').focus();$('share-fallback').select();$('status').textContent='직접 복사해 주세요.';}}}
$('copy').onclick=copy;
$('share').onclick=async()=>{const text=shareText(),rev=revision;if(!text)return;if(!navigator.share){await copy();return;}try{await navigator.share({text});if(rev===revision)track('share_result');}catch(e){if(e.name!=='AbortError'&&rev===revision)await copy();}};
setCaps();updateShare();
