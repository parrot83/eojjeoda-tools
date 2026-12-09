import {readNumeric, setNumeric, bindNumericFields} from '../../assets/js/numeric-input.mjs?v=1';
import {calculate} from './logic.mjs?v=1.2.1';
bindNumericFields();
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString('ko-KR')+'원';
const ids=['rate','fixed','refund','monthly','annual','net','gg'];
try {
 const response=await fetch('./policy.json');
 if(!response.ok) throw Error('정책 데이터 불러오기 실패');
 const policy=await response.json();
 let shareText='';
 function render(){
  shareText='';$('copy-result').disabled=true;$('share-result').disabled=true;$('share-status').textContent='';$('share-fallback').hidden=true;
  const c=Number(readNumeric($('cost'))), n=Number(readNumeric($('count')));
  const invalidCost=$('cost').value===''||c>1000000||!Number.isSafeInteger(c)||c<0;
  const invalidCount=$('count').value===''||!Number.isInteger(n)||n<1||n>99;
  $('cost').setAttribute('aria-invalid',String(invalidCost));
  $('count').setAttribute('aria-invalid',String(invalidCount));
  if(invalidCost||invalidCount){
   $('error').textContent=invalidCost?'0~1,000,000원 사이의 정수 금액을 입력해 주세요.':'자녀 수는 1~99명 사이의 정수로 입력해 주세요.';
   for(const id of ids) $(id).textContent='—';
   $('method').textContent='';$('percent').textContent='';$('bar').value=0;return;
  }
  $('error').textContent='';
  const r=calculate(c,n,$('eligible').checked,policy);
  for(const id of ids.filter(x=>x!=='gg')) $(id).textContent=fmt(r[id]);
  $('gg').textContent=fmt(policy.gyeonggiQuarterCap*4*n);
  $('method').textContent=r.method;
  const percent=c?Math.round(r.refund/c*100):0;
  $('bar').value=percent;
  $('percent').textContent='예상 환급 '+percent+'% · 실부담 '+(c?100-percent:0)+'%';
  $('slider').value=Math.min(c,200000);
  shareText=['어쩌다 생활정보 · 청소년 교통비 환급액 계산기','월 인정 교통비(1명): '+fmt(c),'자녀 수: '+n+'명','가족 월 예상 환급: '+fmt(r.monthly),'가족 연 예상 환급: '+fmt(r.annual),'수도권 일반형 기본 기준 · 실제 지급액과 다를 수 있습니다.', 'https://parrot83.github.io/eojjeoda-tools/calculators/transport/'].join('\n');
  $('copy-result').disabled=false;$('share-result').disabled=false;
 }
 const track=name=>window.eojjeodaTrack?.(name,'transport');
 const interaction=()=>{if(shareText)track('calculate_result');};
 $('cost').addEventListener('input',render);
 $('cost').addEventListener('change',interaction);
 $('slider').addEventListener('change',interaction);
 $('slider').addEventListener('input',()=>{setNumeric($('cost'),$('slider').value);render()});
 $('count').addEventListener('input',render);
 $('count').addEventListener('change',interaction);
 $('eligible').addEventListener('change',()=>{render();interaction()});
 document.querySelectorAll('[data-cost]').forEach(b=>b.addEventListener('click',()=>{setNumeric($('cost'),b.dataset.cost);render();interaction()}));
 $('reset').addEventListener('click',()=>{setNumeric($('cost'),50000);setNumeric($('count'),2);$('eligible').checked=true;render()});
 async function copy(){
  if(!shareText)return;
  try{await navigator.clipboard.writeText(shareText);track('copy_result');$('share-status').textContent='계산 결과를 복사했습니다.';}
  catch{$('share-fallback').hidden=false;$('share-fallback').value=shareText;$('share-fallback').focus();$('share-fallback').select();$('share-status').textContent='아래 텍스트를 직접 복사해 주세요.';}
 }
 $('copy-result').addEventListener('click',copy);
 $('share-result').addEventListener('click',async()=>{if(!shareText)return;if(!navigator.share){await copy();return;}try{await navigator.share({text:shareText});track('share_result');}catch(e){if(e.name!=='AbortError')await copy();}});
 render();
} catch(e) {$('error').textContent='계산기를 불러오지 못했습니다. 페이지를 새로고침해 주세요.'}
