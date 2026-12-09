import {bindNumeric, readNumeric, setNumeric, bindNumericFields} from '../../../assets/js/numeric-input.mjs?v=1';
import {diaperPlan} from './logic.mjs?v=1.4';
bindNumericFields();
const $=id=>document.getElementById('dp-'+id);
const node=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e;};
const fmt=n=>Math.round(n).toLocaleString('ko-KR'),won=n=>fmt(n)+'원',dec=n=>n.toLocaleString('ko-KR',{maximumFractionDigits:2,minimumFractionDigits:2});
const track=name=>window.eojjeodaTrack?.(name,'diaper');
let presets=[],plans=[],shareText='';
const custom=()=>({name:'',packs:1,perPack:'',price:'',shipping:0,note:'직접 입력한 구매 조건'});
const preset=id=>({...presets.find(p=>p.id===id)});
function num(v,min,max,label){if(String(v).trim()==='')throw Error(label+'을(를) 입력하세요.');const n=Number(v);if(!Number.isSafeInteger(n)||n<min||n>max)throw Error(label+'은(는) '+min+'~'+max+' 사이의 정수로 입력하세요.');return n;}
function option(value,text){const e=node('option',text);e.value=value;return e;}
function defaults(){return [{name:'A',mode:'single',dayProduct:preset('naver'),nightProduct:preset('naver')},{name:'B',mode:'single',dayProduct:preset('kakao'),nightProduct:preset('kakao')}];}
function productFields(plan,key,title){
 const p=plan[key],wrap=node('fieldset','','product-card');wrap.append(node('legend',title));
 const select=node('select');select.setAttribute('aria-label',plan.name+' '+title+' 가격 예시');
 select.append(option('naver','네이버 라이브 실구매 예시'),option('kakao','카카오쇼핑 예시 (48매 가정)'),option('custom','직접 입력 / 다른 브랜드'));
 select.value=p.id||'custom';
 select.addEventListener('change',()=>{plan[key]=select.value==='custom'?custom():preset(select.value);draw();render();track('preset_change');});
 wrap.append(select,node('small',p.note||'직접 입력한 구매 조건'));
 const grid=node('div','','product-fields');
 for(const [field,label,min,max] of [['name','제품명',0,0],['packs','구매 팩 수',1,1000],['perPack','팩당 매수',1,10000],['price','할인 후 상품 결제금액 (원)',0,100000000],['shipping','별도 배송비 (원)',0,100000000]]){
  const box=node('div','',field==='name'?'wide':'');const id='dp-'+plan.name+'-'+key+'-'+field;const lab=node('label',label);lab.htmlFor=id;
  const input=node('input');input.id=id;input.type='text';input.value=p[field];input.autocomplete='off';
  if(field==='name')input.maxLength=100;else{input.inputMode='numeric';input.min=min;input.max=max;input.step=1;bindNumeric(input,{grouping:['price','shipping'].includes(field)});}
  input.addEventListener('input',()=>{p[field]=readNumeric(input);render();});input.addEventListener('change',()=>{if(shareText)track('calculate_result');});box.append(lab,input);grid.append(box);
 }
 wrap.append(grid);return wrap;
}
function draw(){
 $('plans').replaceChildren();
 for(const plan of plans){
  const box=node('section','','dp-plan');box.append(node('h3','비교 '+plan.name));
  const label=node('label','기저귀 사용 방식');label.htmlFor='dp-mode-'+plan.name;const select=node('select');select.id=label.htmlFor;select.append(option('single','낮·밤 동일 기저귀'),option('split','낮·밤 다른 기저귀'));select.value=plan.mode;
  select.addEventListener('change',()=>{plan.mode=select.value;draw();render();track('preset_change');});
  box.append(label,select,productFields(plan,'dayProduct',plan.mode==='single'?'공용 제품':'낮 기저귀'));
  if(plan.mode==='split')box.append(productFields(plan,'nightProduct','밤 기저귀'));$('plans').append(box);
 }
}
function inputProduct(p){return {name:p.name,packs:num(p.packs,1,1000,'팩 수'),perPack:num(p.perPack,1,10000,'팩당 매수'),price:num(p.price,0,100000000,'결제금액'),shipping:num(p.shipping,0,100000000,'배송비')};}
function render(){
 shareText='';$('copy').disabled=true;$('share').disabled=true;$('status').textContent='';$('fallback').hidden=true;$('results').replaceChildren();$('saving').textContent='';$('summary').textContent='';
 try{
  const people=num(readNumeric($('kids')),1,99,'아이 수'),day=num(readNumeric($('day')),0,99,'낮 사용량'),night=num(readNumeric($('night')),0,99,'밤 사용량');
  if(day+night>99)throw Error('1명당 하루 총 사용량은 99장 이하로 입력하세요.');
  $('summary').textContent='하루 '+fmt(people*(day+night))+'장 · 한 달 '+fmt(people*(day+night)*30)+'장';
  const rows=plans.map(p=>({name:p.name,...diaperPlan({people,day,night,mode:p.mode,dayProduct:inputProduct(p.dayProduct),nightProduct:p.mode==='split'?inputProduct(p.nightProduct):null})}));
  $('error').textContent='';
  const max=Math.max(...rows.map(r=>r.monthly)),min=Math.min(...rows.map(r=>r.monthly));
  for(const row of rows){
   const box=node('article','','compare-row'),line=node('div','','compare-top'),title=node('strong','비교 '+row.name);
   if(row.monthly===min&&max>min)title.append(node('span',' · 낮은 소비비용','best-label'));
   line.append(title,node('span',won(row.monthly)+'/월','metric'));box.append(line);
   box.append(node('p','하루 '+won(row.dailyCost)+' · 연 '+won(row.annual)+' · 월 '+fmt(row.used)+'장','cost-detail'));
   box.append(node('p','평균 장당 '+(row.averageUnit===null?'—':dec(row.averageUnit)+'원')+' · 재고 없이 새 묶음 구매 시 '+won(row.orderCost),'cost-detail'));
   for(const item of row.items){
    const detail=node('div','','dp-item');detail.append(node('strong',item.period+' · '+item.name),node('p','장당 '+dec(item.unit)+'원 · 월 '+fmt(item.used)+'장 / '+won(item.monthly)+' · '+fmt(item.quantity)+'장 묶음 '+won(item.bundlePrice),'cost-detail'),node('p','한 묶음 사용 기간 '+(item.bundleDays===null?'—':dec(item.bundleDays)+'일')+' · 새 구매 '+fmt(item.orders)+'묶음','cost-detail'));box.append(detail);
   }
   const progress=node('progress');progress.max=100;progress.value=max?row.monthly/max*100:0;progress.setAttribute('aria-label','비교 '+row.name+' 상대 월 비용');box.append(progress);$('results').append(box);
  }
  $('saving').textContent='월 비용 차이 '+won(max-min)+' · 연 '+won((max-min)*12);
  shareText=['어쩌다 생활정보 · 기저귀 비용 비교','아이 '+people+'명 · 하루 낮 '+day+'장 / 밤 '+night+'장 (1명)',...rows.flatMap(r=>['비교 '+r.name+': 월 '+won(r.monthly)+' / 연 '+won(r.annual),...r.items.map(i=>i.period+' '+i.name+' · 장당 '+dec(i.unit)+'원')]),'월 30일·연 360일 소비비용 추정','https://parrot83.github.io/eojjeoda-tools/calculators/baby/diaper/'].join('\n');
  $('copy').disabled=false;$('share').disabled=false;
 }catch(e){$('error').textContent=e.message;}
}
async function copy(){if(!shareText)return;try{await navigator.clipboard.writeText(shareText);track('copy_result');$('status').textContent='계산 결과를 복사했습니다.';}catch{$('fallback').hidden=false;$('fallback').value=shareText;$('fallback').focus();$('fallback').select();$('status').textContent='아래 내용을 직접 복사해 주세요.';}}
try{
 const response=await fetch('./presets.json?v=1.4');if(!response.ok)throw Error('가격 데이터 로드 실패');presets=(await response.json()).products;plans=defaults();draw();render();
 for(const id of ['kids','day','night']){$(id).addEventListener('input',render);$(id).addEventListener('change',()=>{if(shareText)track('calculate_result');});}
 document.querySelectorAll('[data-usage]').forEach(b=>b.addEventListener('click',()=>{setNumeric($('day'),Number(b.dataset.usage)-1);setNumeric($('night'),1);render();if(shareText)track('calculate_result');}));
 $('reset').disabled=false;$('reset').addEventListener('click',()=>{setNumeric($('kids'),2);setNumeric($('day'),7);setNumeric($('night'),1);plans=defaults();draw();render();});
 $('copy').addEventListener('click',copy);$('share').addEventListener('click',async()=>{if(!shareText)return;if(!navigator.share){await copy();return;}try{await navigator.share({text:shareText});track('share_result');}catch(e){if(e.name!=='AbortError')await copy();}});
}catch(e){$('error').textContent='계산기를 불러오지 못했습니다. 새로고침해 주세요.';}
