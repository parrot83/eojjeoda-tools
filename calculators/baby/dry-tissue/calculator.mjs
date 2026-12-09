import {bindNumeric, readNumeric, setNumeric, bindNumericFields} from '../../../assets/js/numeric-input.mjs?v=1';
import {consumption} from '../../../assets/js/unit-price.mjs?v=1.3';
bindNumericFields();
const $=id=>document.getElementById('dry-'+id);
const fmt=n=>Math.round(n).toLocaleString('ko-KR');
const won=n=>fmt(n)+'원';
const dec=n=>n.toLocaleString('ko-KR',{maximumFractionDigits:1,minimumFractionDigits:1});
const track=name=>window.eojjeodaTrack?.(name,'dry_tissue');
const node=(tag,text='',cls='')=>{const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;return el;};
let products=[],shareText='',nextId=0;
const blank=()=>({id:++nextId,name:'',quantity:'',price:'',shipping:0,usage:1,packSize:''});
function productFrom(p,coupon){return {id:++nextId,name:p.name,quantity:p.quantity,price:coupon?p.couponPrice:p.price,shipping:0,usage:p.usage,packSize:p.packSize??''};}
function field(p,key,label,opts={}){
 const wrap=node('div','',opts.wide?'wide':'');
 const id='prod-'+p.id+'-'+key;
 const lab=node('label',label);lab.htmlFor=id;
 const input=node('input');input.id=id;input.type='text';input.value=p[key];input.autocomplete='off';
 if(key==='name'){input.maxLength=80;input.placeholder='제품명 입력';}
 else{input.inputMode='numeric';input.min=opts.min??0;input.max=opts.max??100000000;input.step=1;bindNumeric(input,{grouping:['price','shipping'].includes(key)});}
 input.addEventListener('input',()=>{p[key]=readNumeric(input);render();});
 input.addEventListener('change',()=>{if(shareText)track('calculate_result');});
 wrap.append(lab,input);return wrap;
}
function drawProducts(){
 $('products').replaceChildren();
 for(const [i,p] of products.entries()){
  const card=node('fieldset','','product-card');card.append(node('legend','비교 제품 '+(i+1)));
  const grid=node('div','','product-fields');
  grid.append(field(p,'name','제품명',{wide:true}),field(p,'price','묶음 가격 (원)'),field(p,'quantity','묶음 총수량 (장)',{min:1,max:10000000}),field(p,'usage','1회 사용량 (장)',{min:1,max:100000}),field(p,'shipping','배송비 (원)'),field(p,'packSize','한 팩 수량 (선택)',{min:1,max:10000000,wide:true}));
  card.append(grid);
  const del=node('button','제품 삭제','btn secondary remove');del.type='button';del.disabled=products.length<=1;del.addEventListener('click',()=>{products=products.filter(x=>x.id!==p.id);drawProducts();render();if(shareText)track('calculate_result');});card.append(del);$('products').append(card);
 }
 $('add').disabled=products.length>=10;
}
function num(v,min,max,label){if(String(v).trim()==='')throw Error(label+'을(를) 입력하세요.');const n=Number(v);if(!Number.isSafeInteger(n)||n<min||n>max)throw Error(label+': '+min.toLocaleString('ko-KR')+'~'+max.toLocaleString('ko-KR')+' 사이 정수를 입력하세요.');return n;}
function render(){
 shareText='';$('copy').disabled=true;$('share').disabled=true;$('status').textContent='';$('fallback').hidden=true;$('results').replaceChildren();$('saving').textContent='';$('summary').textContent='';
 try{
 const people=num(readNumeric($('kids')),1,99,'아이 수'),usesPerDay=num(readNumeric($('times')),0,99,'배변 횟수');
 const rows=products.map((p,i)=>{
  const name=p.name.trim();if(!name)throw Error('비교 제품 '+(i+1)+'의 이름을 입력하세요.');
  const args={people,usesPerDay,quantity:num(p.quantity,1,10000000,name+' 총수량'),price:num(p.price,0,100000000,name+' 가격'),shipping:num(p.shipping,0,100000000,name+' 배송비'),usage:num(p.usage,1,100000,name+' 1회 사용량'),packSize:String(p.packSize).trim()===''?null:num(p.packSize,1,10000000,name+' 팩 수량')};
  return {name,...consumption(args)};
 }).sort((a,b)=>a.monthly-b.monthly);
 $('error').textContent='';$('summary').textContent='하루 총 '+fmt(people*usesPerDay)+'회 · 30일 총 '+fmt(people*usesPerDay*30)+'회';
 const low=rows[0].monthly,high=rows[rows.length-1].monthly;
 for(const row of rows){
  const box=node('article','','compare-row'),line=node('div','','compare-top');
  const title=node('strong',row.name);
  if(rows.length>1&&usesPerDay>0&&Math.abs(row.monthly-low)<1e-8){title.append(node('span',' · 최저비용','best-label'));}
  line.append(title,node('span',won(row.monthly),'metric'));box.append(line);
  box.append(node('div','장당 '+dec(row.unit)+'원 · 1회 '+dec(row.perUse)+'원 · 월 '+fmt(row.used)+'장','cost-detail'));
  box.append(node('div','연간 '+won(row.annual)+' · 새 묶음 '+fmt(row.orders)+'개 구매 시 '+won(row.orderCost),'cost-detail'));
  if(row.packDays!==null)box.append(node('div','한 팩 예상 사용 기간 '+dec(row.packDays)+'일','cost-detail'));
  const progress=node('progress');progress.max=100;progress.value=high?row.monthly/high*100:0;progress.setAttribute('aria-label',row.name+' 상대 월 비용');box.append(progress);$('results').append(box);
 }
 $('saving').textContent=rows.length>1?'최고·최저 비용 차이: 월 '+won(high-low)+' / 연 '+won((high-low)*12):'제품을 추가하면 비용 차이를 비교할 수 있습니다.';
 shareText=['어쩌다 생활정보 · 건티슈 비용 비교','아이 '+people+'명 · 1명당 하루 '+usesPerDay+'회',...rows.map(r=>r.name+': 월 '+won(r.monthly)+' / 연 '+won(r.annual)),'30일 × 12개월 소비비용 추정 · 실제 구매가격과 다를 수 있음','https://parrot83.github.io/eojjeoda-tools/calculators/baby/dry-tissue/'].join('\n');
 $('copy').disabled=false;$('share').disabled=false;
 }catch(e){$('error').textContent=e.message;}
}
async function copy(){if(!shareText)return;try{await navigator.clipboard.writeText(shareText);track('copy_result');$('status').textContent='계산 결과를 복사했습니다.';}catch{$('fallback').hidden=false;$('fallback').value=shareText;$('fallback').focus();$('fallback').select();$('status').textContent='아래 내용을 직접 복사해 주세요.';}}
try{
 const response=await fetch('./presets.json?v=1.3');if(!response.ok)throw Error('가격 데이터 로드 실패');const data=await response.json();
 function load(){
  const shop=$('shop').value;$('coupon').disabled=shop==='custom';
  products=shop==='custom'?[blank()]:data.shops[shop].products.map(p=>productFrom(p,$('coupon').checked));
  drawProducts();render();
 }
 $('shop').addEventListener('change',()=>{load();track('preset_change');});
 $('coupon').addEventListener('change',()=>{load();track('preset_change');});
 for(const id of ['kids','times']){$(id).addEventListener('input',render);$(id).addEventListener('change',()=>{if(shareText)track('calculate_result');});}
 $('add').addEventListener('click',()=>{if(products.length>=10)return;products.push(blank());drawProducts();render();track('product_added');document.getElementById('prod-'+products.at(-1).id+'-name').focus();});
 $('reset').addEventListener('click',()=>{setNumeric($('kids'),2);setNumeric($('times'),2);$('shop').value='naver';$('coupon').checked=true;load();});
 $('copy').addEventListener('click',copy);
 $('share').addEventListener('click',async()=>{if(!shareText)return;if(!navigator.share){await copy();return;}try{await navigator.share({text:shareText});track('share_result');}catch(e){if(e.name!=='AbortError')await copy();}});
 $('reset').disabled=false;load();
}catch(e){$('error').textContent='가격 데이터를 불러오지 못했습니다. 새로고침해 주세요.';}
