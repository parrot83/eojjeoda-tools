function integer(n,min,max,label){if(!Number.isSafeInteger(n)||n<min||n>max)throw new RangeError(label+' 입력값을 확인하세요.');}
export function estimate({salary,income,rent,months,annualRent=null,youth=false,qualified=false,taxRoom=null},p){
 integer(salary,0,1000000000,'총급여');integer(income,0,1000000000,'종합소득금액');integer(rent,0,100000000,'월세');integer(months,0,12,'개월');
 if(annualRent!==null)integer(annualRent,0,1200000000,'연간 인정 월세');
 if(taxRoom!==null)integer(taxRoom,0,1000000000,'남은 소득세');
 const paid=annualRent===null?rent*months:annualRent,eligible=qualified&&salary>0&&salary<=p.salaryMax&&income<=p.incomeMax;
 const currentRate=eligible?(salary<=p.lowerSalary&&income<=p.lowerIncome?p.preferredRate:p.standardRate):0;
 const proposedRate=eligible?(youth?p.preferredRate:currentRate):0;
 function one(limit,rate){const base=eligible?Math.min(paid,limit):0;const credit=Math.floor(base*rate/100);return {base,rate,credit,usable:taxRoom===null?null:Math.min(credit,taxRoom)};}
 const current=one(p.currentLimit,currentRate),government=one(p.governmentLimit,proposedRate),proposed=one(p.proposedLimit,proposedRate);
 return {paid,eligible,current,government,proposed,difference:proposed.credit-current.credit,usableDifference:taxRoom===null?null:proposed.usable-current.usable};
}
