import {readNumeric, setNumeric, bindNumericFields} from '../../../assets/js/numeric-input.mjs?v=1';
import {compare} from './logic.mjs?v=1.11';
bindNumericFields();
const $=id=>document.getElementById('ca-'+id),won=v=>Math.round(v).toLocaleString('ko-KR')+'원',el=(tag,t='',cls='')=>{const e=document.createElement(tag);e.textContent=t;if(cls)e.className=cls;return e;},track=n=>window.eojjeodaTrack?.(n,'child_allowance');
let p,share='';
const labels=['현행 유지 가정','9월 정부안 (7월생부터)','12월 소위 보도 시나리오 (1월생부터)'];
function val(id){if($(id).value.trim()==='')throw Error('입력값을 확인하세요.');return Number(readNumeric($(id)));}
function render(){
 share='';$('copy').disabled=$('share').disabled=true;$('results').replaceChildren();$('months').replaceChildren();$('fallback').hidden=true;$('status').textContent='';
 $('voucher').disabled=!$('region').value.startsWith('decline_');if($('voucher').disabled)$('voucher').checked=false;
 try{const x={birth:$('birth').value,children:val('kids'),firstOrder:val('order'),region:$('region').value,priority:$('priority').checked,voucher:$('voucher').checked,care:$('care').value},r=compare(x,p);$('error').textContent='';
 r.forEach((a,i)=>{const sec=el('section','','panel');sec.append(el('h3',labels[i]),el('p',a.newPlan?'신제도 적용 가정 · 미확정':'종전 제도 유지 가정'),el('p','월 아동수당 (1명) '+won(a.rate)));
 for(const [k,v] of [['2027년 아동수당 합계',a.child2027],['2027년 부모급여 또는 가정보육 가산',a.care2027],['2027년 정기급여 합계',a.recurring2027],['출생지원금 총액 (첫만남/아이맞이)',a.birthTotal],['출생~24개월 총 지원액',a.total24],['출생~13세 미만 총 지원액',a.total156],['현행 대비 24개월 차이',a.total24-r[0].total24],['현행 대비 13세 미만 차이',a.total156-r[0].total156]]){const row=el('div','','compare-top');row.append(el('span',k),el('strong',won(v)));sec.append(row);}
 $('results').append(sec);});
 for(const row of r[2].rows){const line=el('div','','compare-top');line.append(el('span',row.month+'월 · 아동 '+won(row.child)+' / 보육 '+won(row.care)),el('strong',won(row.total)));$('months').append(line);}
 share=['어쩌다 생활정보 · 2027 아동수당 비교','미확정 정책 시나리오 · 현금/바우처 포함','자녀 '+x.children+'명',...r.map((a,i)=>labels[i]+': 2027 정기급여 '+won(a.recurring2027)+' / 첫 24개월 '+won(a.total24)), '소급 실입금액 아님','https://parrot83.github.io/eojjeoda-tools/calculators/welfare/child-allowance/'].join('\n');$('copy').disabled=$('share').disabled=false;
 }catch(e){$('error').textContent=e.message;}
}
async function copy(){if(!share)return;try{await navigator.clipboard.writeText(share);track('copy_result');$('status').textContent='복사했습니다.';}catch{$('fallback').hidden=false;$('fallback').value=share;$('fallback').focus();$('fallback').select();$('status').textContent='직접 복사해 주세요.';}}
try{const res=await fetch('./policy.json?v=1.11');if(!res.ok)throw Error();p=await res.json();
 for(const id of ['birth','kids','order','region','priority','voucher','care']){$(id).addEventListener('input',render);$(id).addEventListener('change',()=>{render();if(share)track('calculate_result');});}
 for(const [id,birth] of [['twins','2025-08'],['jan','2027-01'],['jul','2027-07']])$(id).addEventListener('click',()=>{$('birth').value=birth;setNumeric($('kids'),2);setNumeric($('order'),1);$('region').value='metro';$('voucher').checked=$('priority').checked=false;$('care').value='home';render();track('preset_change');});
 $('copy').addEventListener('click',copy);$('share').addEventListener('click',async()=>{if(!share)return;if(!navigator.share){await copy();return;}try{await navigator.share({text:share});track('share_result');}catch(e){if(e.name!=='AbortError')await copy();}});render();
}catch{$('error').textContent='정책 데이터를 불러오지 못했습니다. 새로고침해 주세요.';}
