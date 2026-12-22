import {readNumeric, setNumeric, bindNumericFields} from '../../../assets/js/numeric-input.mjs?v=1';
import {eligibility,estimate} from './logic.mjs?v=1.10';
bindNumericFields();
const $=id=>document.getElementById('cf-'+id),won=v=>Math.round(v).toLocaleString('ko-KR')+'원',node=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e;},track=n=>window.eojjeodaTrack?.(n,'child_fund');
let policy,shareText='';
function n(id){if($(id).value.trim()==='')throw Error('입력값을 확인하세요.');return Number(readNumeric($(id)));}
function inputs(){return {birth:$('birth').value,startYear:n('start'),tier:$('tier').value,parent:n('parent'),children:n('kids'),years:n('years'),rate:n('rate'),timing:$('timing').value};}
function conditions(){return eligibility($('birth').value,n('start'),$('tier').value,policy);}
function adjust(){try{const e=conditions();$('years').max=e.years;$('parent').max=e.cap;if(n('years')>e.years)setNumeric($('years'),e.years);if(n('parent')>e.cap)setNumeric($('parent'),e.cap);}catch{}render();}
function render(){
 shareText='';$('copy').disabled=$('share').disabled=true;$('fallback').hidden=true;$('status').textContent='';$('total').textContent='—';for(const id of ['results','scenarios','chart'])$(id).replaceChildren();$('elig').textContent='';$('cap').textContent='';
 try{const x=inputs(),e=eligibility(x.birth,x.startYear,x.tier,policy);$('elig').textContent=e.kind==='support'?'정부지원 대상 예상 (정부안)':e.kind==='voluntary'?'정부지원 없음 · 임의가입 검토 대상':'가입 연령 경계 또는 초과 · 공식 확인 필요';$('cap').textContent='부모 연 한도 '+won(e.cap)+' · 모델 최대 '+e.years+'년';const r=estimate(x,policy);$('error').textContent='';$('total').textContent=won(r.balance);
 for(const [label,value] of [['연 정부지원금 (1명)',r.grant],['연 합산 적립금 (1명)',r.annual],['누적 부모 납입금 (1명)',r.parentTotal],['누적 정부지원금 (1명)',r.grantTotal],['누적 투자손익 (1명)',r.profit],['자녀 '+x.children+'명 부모 납입 합계',r.familyParent],['자녀 '+x.children+'명 지원금 합계',r.familyGrant],['자녀 '+x.children+'명 예상 평가액',r.familyBalance]]){const row=node('div','','compare-top');row.append(node('span',label),node('strong',won(value)));$('results').append(row);}
 for(const rate of [-5,0,3,6,9]){const v=estimate({...x,rate},policy);const row=node('div','','compare-top');row.append(node('span','연 '+rate+'%'),node('strong',won(v.balance)));$('scenarios').append(row);}
 const max=Math.max(1,...r.rows.map(a=>a.balance));for(const a of r.rows){const row=node('div','','compare-row'),line=node('div','','compare-top');line.append(node('span',a.year+'년차'),node('strong',won(a.balance)));const bar=node('progress');bar.max=max;bar.value=a.balance;bar.setAttribute('aria-label',a.year+'년차 평가액');row.append(line,bar);$('chart').append(row);}
 shareText=['어쩌다 생활정보 · 우리아이자립펀드 예상','정부지원금은 정부안 기준 / 미확정 · 원금 손실 가능','자녀 '+x.children+'명 · '+x.years+'년 · 연 '+x.rate+'%','1명 예상 '+won(r.balance),'합산 '+won(r.familyBalance),'연 정부지원(1명) '+won(r.grant),'납입시점: '+(x.timing==='begin'?'연초':'연말'),'https://parrot83.github.io/eojjeoda-tools/calculators/welfare/child-fund/'].join('\n');$('copy').disabled=$('share').disabled=false;
 }catch(e){$('error').textContent=e.message;}
}
async function copy(){if(!shareText)return;try{await navigator.clipboard.writeText(shareText);track('copy_result');$('status').textContent='복사했습니다.';}catch{$('fallback').hidden=false;$('fallback').value=shareText;$('fallback').focus();$('fallback').select();$('status').textContent='직접 복사해 주세요.';}}
try{const res=await fetch('./policy.json?v=1.10');if(!res.ok)throw Error();policy=await res.json();
 for(const id of ['birth','start','tier'])$(id).addEventListener('change',()=>{adjust();track('preset_change');});
 for(const id of ['kids','parent','years','rate','timing']){$(id).addEventListener('input',render);$(id).addEventListener('change',()=>{if(shareText)track('calculate_result');});}
 function example(twin){$('birth').value=twin?'2025-08-01':'2027-01-01';setNumeric($('kids'),twin?2:1);setNumeric($('start'),2027);$('tier').value='mid';setNumeric($('parent'),1000000);setNumeric($('years'),twin?17:19);setNumeric($('rate'),6);$('timing').value='begin';adjust();track('preset_change');}
 $('new').addEventListener('click',()=>example(false));$('twins').addEventListener('click',()=>example(true));$('max').addEventListener('click',()=>{try{setNumeric($('parent'),conditions().cap);render();if(shareText)track('calculate_result');}catch{render();}});$('copy').addEventListener('click',copy);$('share').addEventListener('click',async()=>{if(!shareText)return;if(!navigator.share){await copy();return;}try{await navigator.share({text:shareText});track('share_result');}catch(e){if(e.name!=='AbortError')await copy();}});adjust();
}catch(e){$('error').textContent='정책 데이터를 불러오지 못했습니다. 새로고침해 주세요.';}
