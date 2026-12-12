// Hypothetical cash-cost comparison only. No eligibility or reimbursement model.
export const LIMITS=Object.freeze({premium:10000000,medical:100000000,rateMin:-50,rateMax:100,months:60});
function integer(n,min,max,name){if(!Number.isSafeInteger(n)||n<min||n>max)throw Error(`${name}: ${min.toLocaleString('ko-KR')}~${max.toLocaleString('ko-KR')} 범위의 정수를 입력하세요.`);return n;}
function rate(n,name){if(typeof n!=='number'||!Number.isFinite(n)||n<LIMITS.rateMin||n>LIMITS.rateMax||Math.abs(n*1000-Math.round(n*1000))>1e-7)throw Error(`${name}: -50~100%, 소수점 셋째 자리까지 입력하세요.`);return Math.round(n*1000);}
// Premium renewed once at month 1 (old only), then each 12 months. Round at each renewal to won.
function renew(p,r){return Math.floor((p*(100000+r)+50000)/100000);}
function monthlyMedical(annual,m){const i=(m-1)%12;return Math.floor(annual*(i+1)/12)-Math.floor(annual*i/12);}
export function compare(x){
 const old=integer(x.oldPremium,0,LIMITS.premium,'현재 월 보험료'), next=integer(x.newPremium,0,LIMITS.premium,'할인 전 월 전환 견적');
 const om=integer(x.oldMedical,0,LIMITS.medical,'유지 연 의료비'),nm=integer(x.newMedical,0,LIMITS.medical,'전환 연 의료비');
 const first=rate(x.firstRate,'첫 갱신 인상률'),later=rate(x.oldRate,'이후 유지 연 갱신률'),nr=rate(x.newRate,'전환 연 갱신률');
 if(typeof x.discount!=='boolean')throw Error('할인 적용 여부를 확인하세요.');
 const dm=x.discount?integer(x.discountMonths,1,36,'할인 적용 개월'):0;
 let op=renew(old,first),np=next,oldP=0,newP=0,oldM=0,newM=0,rows=[];
 for(let m=1;m<=60;m++){
  if(m>1&&(m-1)%12===0){op=renew(op,later);np=renew(np,nr);}
  const npaid=m<=dm?Math.floor((np+1)/2):np, a=monthlyMedical(om,m),b=monthlyMedical(nm,m);
  oldP+=op;newP+=npaid;oldM+=a;newM+=b;
  const oldTotal=oldP+oldM,newTotal=newP+newM;
  rows.push({month:m,oldPremium:op,newBasePremium:np,newPremium:npaid,oldMedical:a,newMedical:b,discount:m<=dm,oldPremiumTotal:oldP,newPremiumTotal:newP,oldMedicalTotal:oldM,newMedicalTotal:newM,oldTotal,newTotal,saving:oldTotal-newTotal});
 }
 const firstEqualOrBetter=rows.find(r=>r.saving>=0)?.month??null;
 const firstCheaper=rows.find(r=>r.saving>0)?.month??null;
 const lastNotCheaper=rows.findLastIndex(r=>r.saving<=0);
 const sustainedCheaper=lastNotCheaper===59?null:lastNotCheaper+2;
 const reversal=firstCheaper===null?null:rows.find(r=>r.month>firstCheaper&&r.saving<=0)?.month??null;
 const firstEqual=rows.find(r=>r.saving===0)?.month??null;
 const periods=[12,36,60].map(m=>({...rows[m-1],premiumSaving:rows[m-1].oldPremiumTotal-rows[m-1].newPremiumTotal,medicalIncrease:rows[m-1].newMedicalTotal-rows[m-1].oldMedicalTotal}));
 return {rows,periods,discountMonths:dm,firstEqualOrBetter,firstCheaper,sustainedCheaper,reversal,firstEqual,allEqual:rows.every(r=>r.saving===0)};
}
