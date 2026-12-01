// Ordinary employee, 12 equal salary payments. Rates stored as integer ratios.
const floor10=n=>Math.floor((n+1e-8)/10)*10;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function int(n,min,max,label){if(!Number.isSafeInteger(n)||n<min||n>max)throw new RangeError(label+' 입력 범위를 확인하세요.');}
export function earnedDeduction(g){return Math.min(20000000,g<=5000000?g*.7:g<=15000000?3500000+(g-5000000)*.4:g<=45000000?7500000+(g-15000000)*.15:g<=100000000?12000000+(g-45000000)*.05:14750000+(g-100000000)*.02);}
export function progressiveTax(g){const limits=[14000000,50000000,88000000,150000000,300000000,500000000,1000000000,Infinity],rates=[.06,.15,.24,.35,.38,.4,.42,.45];let sum=0,lo=0;for(let i=0;i<limits.length;i++){sum+=Math.max(0,Math.min(g,limits[i])-lo)*rates[i];if(g<=limits[i])break;lo=limits[i];}return sum;}
export function earnedCredit(g,t){const cap=g<=33000000?740000:g<=70000000?Math.max(660000,740000-(g-33000000)*.008):g<=120000000?Math.max(500000,660000-(g-70000000)*.5):Math.max(200000,500000-(g-120000000)*.5);return Math.min(cap,t<=1300000?t*.55:715000+(t-1300000)*.3);}
export function insurance(taxable,p,half,proposal=false){
 const [lo,hi]=half===1?p.pensionFirst:p.pensionSecond;
 const pension=floor10(clamp(Math.floor(taxable/1000)*1000,lo,hi)*p.pension/10000);
 const health=floor10(clamp(taxable*p.health/100000,p.healthMin,p.healthMax));
 const care=floor10(health*p.care/10000);
 const employment=floor10(taxable*(proposal?p.employmentProposal:p.employment)/10000);
 return {pension,health,care,employment,accident:0,total:pension+health+care+employment};
}
export function estimate({gross,exempt,family,children,manualTax=null},policy,year,proposal=false){
 int(gross,1,100000000,'월 급여');int(exempt,0,gross-1,'월 비과세');int(family,1,30,'공제 대상 가족 수');int(children,0,family-1,'해당 연도 자녀세액공제 대상 수');if(manualTax!==null)int(manualTax,0,gross,'월 소득세');
 const p=policy.years[year];if(!p||proposal&&!p.employmentProposal)throw new RangeError('연도 또는 고용보험 조건');
 const taxable=gross-exempt,first=insurance(taxable,p,1,proposal),second=insurance(taxable,p,2,proposal),annualInsurance=(first.total+second.total)*6,annualTaxable=taxable*12;
 // Annual simplified tax model: actual estimated statutory insurance deductions, no other deductions.
 const taxBase=Math.max(0,annualTaxable-earnedDeduction(annualTaxable)-family*1500000-annualInsurance);
 const calculated=progressiveTax(taxBase),childCredit=children===0?0:children===1?250000:children===2?550000:550000+(children-2)*400000;
 const annualTax=Math.max(0,calculated-earnedCredit(annualTaxable,calculated)-childCredit);
 const incomeTax=manualTax===null?floor10(annualTax/12):manualTax,localTax=floor10(incomeTax/10);
 const month=(ins)=>({...ins,incomeTax,localTax,net:gross-ins.total-incomeTax-localTax});
 const a=month(first),b=month(second),annualNet=(a.net+b.net)*6;
 return {gross,taxable,exempt,first:a,second:b,annualNet,averageNet:annualNet/12,annualInsurance,annualIncomeTax:incomeTax*12,annualLocalTax:localTax*12,taxBase,manual:manualTax!==null};
}
