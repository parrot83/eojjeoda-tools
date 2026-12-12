// Reference model: monthly nominal annual rate / 12. Amounts in KRW, no per-period rounding.
export const LIMITS=Object.freeze({principal:1e10,rate:20,months:600,cost:1e10});
const finite=(v,min,max,label,integer=false)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max||(integer&&!Number.isInteger(v)))throw new RangeError(`${label}: ${min.toLocaleString('ko-KR')}~${max.toLocaleString('ko-KR')}${integer?' 정수':''} 범위로 입력해 주세요.`);return v;};
export function payment(p,annual,n){
 finite(p,0,LIMITS.principal,'잔액');finite(annual,0,LIMITS.rate,'연 금리');finite(n,1,LIMITS.months,'개월',true);
 const r=annual/1200;return r===0?p/n:p*r/(-Math.expm1(-n*Math.log1p(r)));
}
export function schedule({principal,rate,months,method,changeMonth=1,delta=0}){
 finite(principal,1,LIMITS.principal,'대출잔액',true);finite(rate,0,LIMITS.rate,'연 금리');finite(months,1,LIMITS.months,'만기',true);finite(changeMonth,1,LIMITS.months,'금리 변경 월',true);finite(delta,-LIMITS.rate,LIMITS.rate,'금리 증감');
 if(!['equal_payment','equal_principal'].includes(method))throw new RangeError('상환 방식을 확인해 주세요.');
 if(changeMonth<=months)finite(rate+delta,0,LIMITS.rate,'변경 후 연 금리');
 let balance=principal,annual=rate,installment=payment(principal,rate,months),sumInterest=0,sumPaid=0;const fixedPrincipal=principal/months,rows=[];
 for(let m=1;m<=months;m++){
  if(m===changeMonth){annual=rate+delta;if(method==='equal_payment')installment=payment(balance,annual,months-m+1);}
  const interest=balance*annual/1200;
  const principalPaid=m===months?balance:Math.min(balance,method==='equal_principal'?fixedPrincipal:Math.max(0,installment-interest));
  const paid=principalPaid+interest;balance=m===months?0:balance-principalPaid;sumInterest+=interest;sumPaid+=paid;
  rows.push({month:m,rate:annual,principal:principalPaid,interest,payment:paid,balance,cumulativeInterest:sumInterest,cumulativePaid:sumPaid});
 }
 return rows;
}
function at(rows,m){if(m===0)return {cumulativeInterest:0,cumulativePaid:0,balance:rows[0].balance+rows[0].principal};return rows[Math.min(m,rows.length)-1];}
export function compare(input){
 const {principal,oldRate,newRate,oldMonths,newMonths,oldMethod,newMethod,fee,otherCost,horizon,scenario=false,changeMonth=1,oldDelta=0,newDelta=0}=input;
 finite(fee,0,LIMITS.cost,'중도상환수수료',true);finite(otherCost,0,LIMITS.cost,'기타 비용',true);finite(horizon,1,LIMITS.months,'비교기간',true);
 const cost=fee+otherCost;
 const common={principal,changeMonth:scenario?changeMonth:1};
 const old=schedule({...common,rate:oldRate,months:oldMonths,method:oldMethod,delta:scenario?oldDelta:0});
 const next=schedule({...common,rate:newRate,months:newMonths,method:newMethod,delta:scenario?newDelta:0});
 const maxMonths=Math.max(oldMonths,newMonths),rows=[];let firstRecovery=null,lastNegative=0;
 for(let m=1;m<=maxMonths;m++){
  const a=at(old,m),b=at(next,m),gross=a.cumulativeInterest-b.cumulativeInterest,net=gross-cost;
  if(net< -1e-6)lastNegative=m;
  if(firstRecovery===null&&net>=-1e-6&&(cost>0||gross>1e-6))firstRecovery=m;
  rows.push({month:m,oldPayment:m<=old.length?a.payment:0,newPayment:m<=next.length?b.payment:0,oldBalance:a.balance,newBalance:b.balance,oldInterest:a.cumulativeInterest,newInterest:b.cumulativeInterest,oldPaid:a.cumulativePaid,newPaid:b.cumulativePaid+cost,gross,net});
 }
 const point=m=>({...rows[Math.min(m,maxMonths)-1],month:m,...(m>maxMonths?{oldPayment:0,newPayment:0}:{})});
 const end=point(maxMonths),selected=point(horizon),year=point(12);
 const sustainedRecovery=firstRecovery!==null&&end.net>=-1e-6?Math.max(firstRecovery,lastNegative+1):null;
 return {cost,old,next,rows,selected,year,end,firstRecovery,sustainedRecovery,initialPaymentDelta:old[0].payment-next[0].payment,firstRecoveryReversed:firstRecovery!==null&&lastNegative>firstRecovery};
}
