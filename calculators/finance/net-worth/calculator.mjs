import {readNumeric, setNumeric, bindNumericFields} from '../../../assets/js/numeric-input.mjs?v=1';
import {calculate} from './logic.mjs?v=1.14';
bindNumericFields();
const $=id=>document.getElementById('nw-'+id),keys=["property","deposit","savings","securities","otherFinancial","otherReal","loans","rentalDeposit","otherDebt"],won=v=>v.toLocaleString('ko-KR')+'만원',signed=v=>(v>0?'+':'')+won(v),track=n=>window.eojjeodaTrack?.(n,'net_worth');
let p,share='';
function row(root,label,value){const d=document.createElement('div'),a=document.createElement('span'),b=document.createElement('strong');d.className='compare-top';a.textContent=label;b.textContent=value;d.append(a,b);root.append(d);}
function render(){share='';$('copy').disabled=$('share').disabled=true;$('results').replaceChildren();$('band').replaceChildren();$('fallback').hidden=true;$('status').textContent='';
try{const x={age:$('age').value,...Object.fromEntries(keys.map(k=>[k,$(k).value.trim()===''?NaN:Number(readNumeric($(k)))]))},r=calculate(x,p);$('error').textContent='';
const root=$('results');for(const [k,v] of [['금융자산',r.financial],['실물자산',r.real],['총자산',r.assets],['총부채',r.debt],['우리 집 순자산',r.net],['전국 평균 순자산',p.national.net],['전국 평균과 차이',r.meanDelta],['전국 순자산 중앙값',p.national.median],['중앙값과 차이',r.medianDelta]])row(root,k,k.includes('차이')?signed(v):won(v));
row(root,'평균 대비 비율 (순위 아님)',r.meanRatio.toFixed(1)+'%');row(root,'자산 대비 부채 비율',r.debtRatio===null?'계산 불가 (자산 0)':r.debtRatio.toFixed(1)+'%');
if(r.age){row(root,r.age.label+' 평균 총자산',won(r.age.assets));row(root,r.age.label+' 평균 부채',won(r.age.debt));row(root,r.age.label+' 평균 순자산 (산술 계산)',won(r.ageNet));row(root,'동일 연령대 평균 순자산과 차이',signed(r.ageDelta));}
row($('band'),'해당 구간',r.band.label);row($('band'),'해당 구간의 가구 비중',r.band.share.toFixed(1)+'%');
row($('band'),'3억 원 미만','56.4%');row($('band'),'3억 이상~10억 미만','30.9% (차감 계산)');row($('band'),'10억 원 이상','12.7%');
share=['어쩌다 생활정보 · 우리 집 순자산 비교','순자산 '+won(r.net),'전국 평균과 차이 '+signed(r.meanDelta),'중앙값과 차이 '+signed(r.medianDelta),'해당 자산 구간 '+r.band.label+' (가구 비중 '+r.band.share.toFixed(1)+'%)','2026.03.31 기준 조사 비교, 개인 순위 아님','https://parrot83.github.io/eojjeoda-tools/calculators/finance/net-worth/'].join('\n');$('copy').disabled=$('share').disabled=false;
}catch(e){$('error').textContent=e.message;}}
async function copy(){if(!share)return;try{await navigator.clipboard.writeText(share);track('copy_result');$('status').textContent='복사했습니다.';}catch{$('fallback').hidden=false;$('fallback').value=share;$('fallback').focus();$('fallback').select();$('status').textContent='직접 복사해 주세요.';}}
try{const res=await fetch('./data.json?v=1.14');if(!res.ok)throw Error();p=await res.json();
for(const id of [...keys,'age']){$(id).addEventListener('input',render);$(id).addEventListener('change',()=>{render();if(share)track('calculate_result');});}
$('reset').addEventListener('click',()=>{for(const k of keys)setNumeric($(k),0);$('age').value='none';render();});
$('example').addEventListener('click',()=>{for(const k of keys)setNumeric($(k),0);setNumeric($('property'),60000);setNumeric($('savings'),5000);setNumeric($('securities'),5000);setNumeric($('loans'),20000);$('age').value='forties';render();track('preset_change');});
$('copy').addEventListener('click',copy);$('share').addEventListener('click',async()=>{if(!share)return;if(!navigator.share){await copy();return;}try{await navigator.share({text:share});track('share_result');}catch(e){if(e.name!=='AbortError')await copy();}});render();
}catch{$('error').textContent='통계 데이터를 불러오지 못했습니다. 새로고침해 주세요.';}
