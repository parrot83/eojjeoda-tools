import {readNumeric, setNumeric, bindNumericFields} from '../../../assets/js/numeric-input.mjs?v=1';
import {estimate} from './logic.mjs?v=1.13';
bindNumericFields();
const $=id=>document.getElementById('cg-'+id),won=v=>v.toLocaleString('ko-KR')+'원',track=n=>window.eojjeodaTrack?.(n,'capital_gains_tax');
let p,share='';
function row(root,label,value){const d=document.createElement('div'),a=document.createElement('span'),b=document.createElement('strong');d.className='compare-top';a.textContent=label;b.textContent=value;d.append(a,b);root.append(d);}
function val(id){const v=readNumeric($(id));return v===''?NaN:Number(v);}
function render(){share='';$('copy').disabled=$('share').disabled=true;$('results').replaceChildren();$('fallback').hidden=true;$('status').textContent='';
 try{const x={buy:val('buy')*10000,sell:val('sell')*10000,expenses:val('expenses')*10000,acquired:$('acquired').value,sold:$('sold').value,residence:val('residence'),eligible:$('eligible').checked,unrelated:$('unrelated').checked};const r=estimate(x,p);$('error').textContent='';
 const root=$('results');
 for(const [k,v] of [['보유 만년수',r.holding+'년'],['전체 양도차익',won(r.gain)],['12억원 비과세 안분 후 차익',won(r.taxableGain)],['장기보유특별공제율',r.deductionRate+'%'],['장기보유특별공제',won(r.longDeduction)],['양도소득금액',won(r.income)],['2,500만원 공제 조건',r.enhanced?'충족 가정':'미충족']])row(root,k,v);
 for(const [label,s] of [['2026년 양도 기준',r.old],['2027년 양도 기준',r.next]]){const section=document.createElement('section');section.className='panel';const h=document.createElement('h3');h.textContent=label;section.append(h);for(const [k,v] of [['연간 기본공제',s.deduction],['과세표준',s.taxable],['양도소득세',s.national],['지방소득세',s.local],['예상 합계',s.total]])row(section,k,won(v));root.append(section);}
 row(root,'기본공제 개편 예상 세금 감소',won(r.savings));
 const note=document.createElement('p');note.className='muted';note.textContent='두 결과 모두 입력한 보유·거주기간을 그대로 적용한 비교입니다. 세율과 장기보유특별공제는 두 해가 같고 기본공제만 다릅니다. 실제로 양도하는 해에 따라 기간과 세액이 달라질 수 있습니다.';root.append(note);
 share=['어쩌다 생활정보 · 양도소득세 비교','2026년 양도 기준 '+won(r.old.total),'2027년 양도 기준 '+won(r.next.total),'세금 차이 '+won(r.savings),'일반 1주택 단독명의 · 입력한 보유·거주기간을 두 해에 똑같이 적용 · 2026.12.22 공포 소득세법 기준','https://parrot83.github.io/eojjeoda-tools/calculators/finance/capital-gains-tax/'].join('\n');$('copy').disabled=$('share').disabled=false;
 }catch(e){$('error').textContent=e.message;}}
async function copy(){if(!share)return;try{await navigator.clipboard.writeText(share);track('copy_result');$('status').textContent='복사했습니다.';}catch{$('fallback').hidden=false;$('fallback').value=share;$('fallback').focus();$('fallback').select();$('status').textContent='직접 복사해 주세요.';}}
try{const res=await fetch('./policy.json?v=1.21');if(!res.ok)throw Error();p=await res.json();
 for(const id of ['buy','sell','expenses','acquired','sold','residence','eligible','unrelated']){$(id).addEventListener('input',render);$(id).addEventListener('change',()=>{render();if(share)track('calculate_result');});}
 for(const [id,buy,sell] of [['p15',70000,150000],['p20',100000,200000],['p25',120000,250000]])$(id).addEventListener('click',()=>{setNumeric($('buy'),buy);setNumeric($('sell'),sell);setNumeric($('expenses'),0);$('acquired').value='2016-01-01';$('sold').value='2027-01-02';setNumeric($('residence'),10);render();track('preset_change');});
 $('copy').addEventListener('click',copy);$('share').addEventListener('click',async()=>{if(!share)return;if(!navigator.share){await copy();return;}try{await navigator.share({text:share});track('share_result');}catch(e){if(e.name!=='AbortError')await copy();}});render();
}catch{$('error').textContent='정책 데이터를 불러오지 못했습니다. 새로고침해 주세요.';}
