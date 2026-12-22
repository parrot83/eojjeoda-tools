import {readNumeric, setNumeric, bindNumericFields} from '../../../assets/js/numeric-input.mjs?v=1';
import {estimate,map2026} from './logic.mjs?v=1.9';
bindNumericFields();
const $=id=>document.getElementById('sc-'+id),won=n=>n.toLocaleString('ko-KR')+'원',delta=n=>(n>0?'+':'')+won(n),node=(t,s='',c='')=>{const e=document.createElement(t);e.textContent=s;if(c)e.className=c;return e;},track=n=>window.eojjeodaTrack?.(n,'scholarship');
let policy,shareText='';
function number(id,mult=1){const v=readNumeric($(id));if(v.trim()==='')throw Error('빈 입력값을 확인하세요.');const n=Number(v)*mult;if(!Number.isFinite(n)||Math.abs(n-Math.round(n))>0.00001)throw Error('정수 또는 원 단위로 입력하세요.');return Math.round(n);}
function render(){
 shareText='';$('copy').disabled=$('share').disabled=true;$('fallback').hidden=true;$('status').textContent='';$('results').replaceChildren();for(const id of ['category','diff','extra'])$(id).textContent='';
 try{const r=estimate({oldGroup:$('old').value,newGroup:$('new').value,childCount:number('count'),birthOrder:number('order'),multiQualified:$('multi').checked,qualified:$('qualified').checked,semesters:[1,2].map(i=>({tuition:number('tuition'+i,10000),other:number('other'+i,10000)}))},policy);
 $('error').textContent='';const cat={general:'국가장학금 Ⅰ유형',firstSecond:'다자녀 첫째·둘째',third:'다자녀 셋째 이상'}[r.category];$('category').textContent=cat+' · '+($('qualified').checked?'기본 자격 충족 가정':'기본 자격 미충족 가정');
 const rows=[['2026년 '+($('old').value==='basic'?'기초·차상위':$('old').value+'구간'),r.previous],['2027년 '+policy.groups[r.current.group].label+(r.current.group==='basic'?'':' 구간'),r.current]];
 for(const [name,v] of rows){const box=node('article','','compare-row');box.append(node('strong',name),node('div',won(v.award)+' 예상 지원','metric'),node('p','학기당 한도 '+(v.cap===null?'등록금 범위 내 전액':won(v.cap))+' · 연간 남는 등록금 '+won(v.balance),'cost-detail'));for(const [i,s] of v.rows.entries())box.append(node('p',(i+1)+'학기: 지원 '+won(s.award)+' / 부담 '+won(s.balance),'cost-detail'));$('results').append(box);}
 $('diff').textContent='2027년 예상 지원액 변화 '+delta(r.difference);$('extra').textContent='2027년 일반 Ⅰ유형 대비 다자녀 추가 지원 '+won(r.multiExtra)+' (중복 수혜 아님)';
 shareText=['어쩌다 생활정보 · 국가장학금 예상액',cat,...rows.map(([k,v])=>k+': 지원 '+won(v.award)+' / 부담 '+won(v.balance)),'발표 단가 및 입력한 요건 충족 가정 · 2학기 동일 조건 가정','https://parrot83.github.io/eojjeoda-tools/calculators/welfare/scholarship/'].join('\n');$('copy').disabled=$('share').disabled=false;
 }catch(e){$('error').textContent=e.message;}
}
async function copy(){if(!shareText)return;try{await navigator.clipboard.writeText(shareText);track('copy_result');$('status').textContent='복사했습니다.';}catch{$('fallback').hidden=false;$('fallback').value=shareText;$('fallback').focus();$('fallback').select();$('status').textContent='아래 내용을 직접 복사하세요.';}}
try{const res=await fetch('./policy.json?v=1.21');if(!res.ok)throw Error();policy=await res.json();
 for(const id of ['old','new','count','order','multi','qualified','tuition1','tuition2','other1','other2']){$(id).addEventListener('input',render);$(id).addEventListener('change',()=>{if(shareText)track('calculate_result');});}
 $('map').addEventListener('click',()=>{$('new').value=map2026($('old').value,policy);render();if(shareText)track('preset_change');});
 $('reset').addEventListener('click',()=>{for(const [k,v] of Object.entries({old:'5',new:'na',count:2,order:1,tuition1:350,tuition2:350,other1:0,other2:0}))$(k).dataset.numeric?setNumeric($(k),v):$(k).value=v;$('multi').checked=false;$('qualified').checked=true;render();});
 $('copy').addEventListener('click',copy);$('share').addEventListener('click',async()=>{if(!shareText)return;if(!navigator.share){await copy();return;}try{await navigator.share({text:shareText});track('share_result');}catch(e){if(e.name!=='AbortError')await copy();}});render();
}catch(e){$('error').textContent='데이터를 불러오지 못했습니다. 새로고침해 주세요.';}
