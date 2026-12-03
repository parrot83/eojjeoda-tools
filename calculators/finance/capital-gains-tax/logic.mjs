export function fullYears(from,to){
 function parts(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('날짜를 YYYY-MM-DD 형식으로 입력하세요.');const d=new Date(s+'T00:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==s)throw Error('유효한 날짜를 입력하세요.');return s.split('-').map(Number);}
 const a=parts(from),b=parts(to);if(to<from)throw Error('양도일은 취득일 이후여야 합니다.');
 return b[0]-a[0]-Number(b[1]<a[1]||(b[1]===a[1]&&b[2]<a[2]));
}
export function estimate(x,p){
 const {buy,sell,expenses,acquired,sold,residence,eligible,unrelated}=x;
 if(eligible!==true||unrelated!==true)throw Error('1세대 1주택 비과세 요건 충족 및 특수관계인 외 정상거래를 확인한 경우만 계산합니다.');
 if(![buy,sell,expenses].every(v=>Number.isSafeInteger(v)&&v>=0&&v<=100000000000)||buy===0||sell===0)throw Error('가격은 0원 초과, 필요경비는 0원 이상, 각 1,000억원 이하로 입력하세요.');
 const holding=fullYears(acquired,sold);
 if(!['2026','2027'].includes(sold.slice(0,4)))throw Error('양도일은 2026~2027년으로 선택하세요.');
 if(holding<2||!Number.isInteger(residence)||residence<2||residence>holding)throw Error('2년 이상 보유·실거주한 일반 1세대 1주택만 지원합니다. 거주 만년수는 보유 만년수 이하여야 합니다.');
 const gain=sell-buy-expenses;
 const taxableGain=gain>0&&sell>p.exemptThreshold?Number(BigInt(gain)*BigInt(sell-p.exemptThreshold)/BigInt(sell)):0;
 const deductionRate=holding>=3?p.holdingRate*Math.min(holding,p.maxYears)+p.residenceRate*Math.min(residence,p.maxYears):0;
 const longDeduction=Math.floor(taxableGain*deductionRate/100),income=taxableGain-longDeduction;
 const enhanced= residence>=p.minResidenceForEnhanced&&sell<=p.maxSaleForEnhanced;
 function calc(deduction){
  const taxable=Math.max(0,income-deduction),b=p.brackets.find(([cap])=>cap===null||taxable<=cap);
  const national=Math.max(0,Math.floor(taxable*b[1]/100)-b[2]),local=Math.floor(national*p.localRate/100);
  return {deduction,taxable,national,local,total:national+local};
 }
 const old=calc(p.basic),next=calc(enhanced?p.enhanced:p.basic);
 return {holding,gain,taxableGain,deductionRate,longDeduction,income,enhanced,old,next,savings:old.total-next.total};
}
