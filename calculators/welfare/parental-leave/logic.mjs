function integer(v,min,max,name){if(!Number.isSafeInteger(v)||v<min||v>max)throw new RangeError(name+' 입력 범위를 확인하세요.');}
export function estimate({mode,parents,eligibleMonths=0},policy){
 if(!['general','joint','single_parent'].includes(mode))throw new RangeError('지원 유형');
 if(parents.length!==(mode==='joint'?2:1))throw new RangeError('인원');
 for(const p of parents){integer(p.wage,0,100000000,'월 통상임금');integer(p.months,mode==='joint'?0:1,18,'휴직 개월');if(p.months>12&&!p.extended)throw new RangeError('13~18개월은 연장 자격 확인이 필요합니다.');}
 if(!parents.some(p=>p.months>0))throw new RangeError('최소 1개월을 입력하세요.');
 integer(eligibleMonths,0,6,'특례 대상 개월');
 const special=mode==='joint'?Math.min(eligibleMonths,...parents.map(p=>p.months)):0;
 const series=parents.map(p=>Array.from({length:p.months},(_,i)=>{
 const rate=i<6?1:policy.laterRate;
 const ordinaryCap=i<6?policy.generalCaps[i]:policy.laterCap;
 const cap=i<special?policy.specialCaps[i]:mode==='single_parent'&&i<3?policy.singleParentCap:ordinaryCap;
 const ordinary=Math.max(policy.minimum,Math.min(ordinaryCap,Math.floor(p.wage*rate)));
 const benefit=Math.max(policy.minimum,Math.min(cap,Math.floor(p.wage*rate)));
 return {month:i+1,benefit,ordinary,cap,rate,extra:benefit-ordinary};
 }));
 const totals=series.map(s=>s.reduce((a,r)=>a+r.benefit,0));
 return {special,series,totals,total:totals.reduce((a,b)=>a+b,0),extra:series.flat().reduce((a,r)=>a+r.extra,0),ordinary:series.flat().reduce((a,r)=>a+r.ordinary,0)};
}
