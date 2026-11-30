import {calculate} from './logic.mjs';
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString('ko-KR')+'원';
const ids=['rate','fixed','refund','monthly','annual','net','gg'];
try {
 const response=await fetch('./policy.json');
 if(!response.ok) throw Error('정책 데이터 불러오기 실패');
 const policy=await response.json();
 function render(){
  const c=Number($('cost').value), n=Number($('count').value);
  if($('cost').value===''||c>1000000||!Number.isSafeInteger(c)||c<0){
   $('error').textContent='0~1,000,000원 사이의 정수 금액을 입력해 주세요.';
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
 }
 $('cost').addEventListener('input',render);
 $('slider').addEventListener('input',()=>{$('cost').value=$('slider').value;render()});
 $('count').addEventListener('change',render);
 $('eligible').addEventListener('change',render);
 document.querySelectorAll('[data-cost]').forEach(b=>b.addEventListener('click',()=>{$('cost').value=b.dataset.cost;render()}));
 $('reset').addEventListener('click',()=>{$('cost').value=50000;$('count').value=2;$('eligible').checked=true;render()});
 render();
} catch(e) {$('error').textContent='계산기를 불러오지 못했습니다. 페이지를 새로고침해 주세요.'}
