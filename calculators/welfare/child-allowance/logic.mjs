export function monthIndex(s){if(typeof s!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(s))throw Error('출생 연월을 확인하세요.');const [y,m]=s.split('-').map(Number);return y*12+m-1;}
function int(v,min,max){if(!Number.isSafeInteger(v)||v<min||v>max)throw Error('자녀 수와 출생순위 범위를 확인하세요.');}
export function compare(x,p){
 const b=monthIndex(x.birth);if(b<monthIndex('2025-01')||b>monthIndex('2027-12'))throw Error('2025~2027년생 전용 계산기입니다.');
 int(x.children,1,10);int(x.firstOrder,1,99);
 if(!Object.hasOwn(p.legacy.monthly,x.region)||typeof x.priority!=='boolean'||typeof x.voucher!=='boolean'||!['home','daycare'].includes(x.care))throw Error('지역 및 보육 조건을 확인하세요.');
 if(x.voucher&&!x.region.startsWith('decline_'))throw Error('지역상품권 추가 지원은 해당 인구감소지역만 선택하세요.');
 const legacyRate=p.legacy.monthly[x.region]+(x.voucher?p.legacy.localVoucherExtra:0);
 const details=[];
 for(const [key,cutoff] of [['legacy',null],['government',p.governmentCutoff],['reported',p.reportedCutoff]]){
  const newPlan=cutoff!==null&&b>=monthIndex(cutoff),rate=newPlan?(x.priority?p.proposal.priorityMonthly:p.proposal.monthly):legacyRate;
  let birthTotal=0;for(let i=0;i<x.children;i++){const order=x.firstOrder+i;birthTotal+=newPlan?(order===1?p.proposal.first:order===2?p.proposal.second:p.proposal.later)+(x.priority?p.proposal.priorityBirthExtra:0):order===1?p.legacy.first:p.legacy.later;}
  let recurring2027=0,child2027=0,care2027=0,care24=0,rows=[];
  for(let i=0;i<156;i++){const care=newPlan?(i<24&&x.care==='home'?p.proposal.homeExtra:0):i<12?p.legacy.parent0:i<24?p.legacy.parent1:0;
   if(i<24)care24+=care*x.children;
   const month=b+i;if(month>=2027*12&&month<2028*12){child2027+=rate*x.children;care2027+=care*x.children;rows.push({month:month%12+1,child:rate*x.children,care:care*x.children,total:(rate+care)*x.children});}
  }
  recurring2027=child2027+care2027;const child24=rate*24*x.children,child156=rate*156*x.children;
  details.push({key,newPlan,rate,birthTotal,child2027,care2027,recurring2027,child24,care24,total24:child24+care24+birthTotal,total156:child156+care24+birthTotal,rows});
 }
 return details;
}
