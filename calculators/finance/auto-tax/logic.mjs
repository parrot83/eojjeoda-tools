// Standard-rate private passenger vehicles held throughout the selected year.
// Source: Local Tax Act §§127,128,151; Enforcement Decree §§122,125.
export const POLICY={asOf:'2026-12-13',years:[2026,2027],rate:5,education:30};
function integer(n,min,max,label){if(!Number.isSafeInteger(n)||n<min||n>max)throw new Error(`${label}: ${min}~${max} 범위의 정수를 입력해 주세요.`);return n;}
function halfUp(n,d){return Math.floor((2*n+d)/(2*d));}
function relief(age){return Math.min(50,Math.max(0,(age-2)*5));}
// raw principal in units of 1/200 won; independently round principal and education tax to won for illustration.
function parts(raw,n=1,d=1){const main=halfUp(raw*n,200*d),education=halfUp(raw*n*3,2000*d);return {main,education,total:main+education};}
function add(a,b){return {main:a.main+b.main,education:a.education+b.education,total:a.total+b.total};}
function sub(a,b){return {main:a.main-b.main,education:a.education-b.education,total:a.total-b.total};}
export function estimate(x){
 const year=integer(x.year,2026,2027,'과세연도');if(!['engine','electric'].includes(x.type))throw Error('차량 구분을 선택하세요.');
 const isEngine=x.type==='engine';let cc=null,unit=null,age1=null,age2=null,relief1=0,relief2=0,base=100000;
 if(isEngine){cc=integer(x.cc,1,10000,'배기량');const baseYear=integer(x.baseYear,1900,year-1,'차령 기산연도');const half=integer(x.baseHalf,1,2,'차령 기산 반기');unit=cc<=1000?80:cc<=1600?140:200;base=cc*unit;age1=year-baseYear+(half===1?1:0);age2=year-baseYear+1;relief1=relief(age1);relief2=relief(age2);}
 const a=base*(100-relief1),b=base*(100-relief2),annualRaw=a+b;
 const first=parts(a),second=parts(b),annual=add(first,second);
 const low=annualRaw<=100000*200;
 // Statutory month-end reference, not actual online availability or deadline extension.
 // 1/3: annual × days/365 × 5%; 6: second half × 5%; 9: second half × 92/184 × 5%.
 const rows=[{month:1,raw:annualRaw,n:334,d:365*20,prior:0},{month:3,raw:annualRaw,n:275,d:365*20,prior:0},{month:6,raw:b,n:1,d:20,prior:0},{month:9,raw:b,n:92,d:184*20,prior:first.total}].map(v=>{const saving=parts(v.raw,v.n,v.d);const paid=sub(annual,saving);return {month:v.month,saving,paid,atPayment:paid.total-v.prior,prior:v.prior,effective:100*v.raw*v.n/(annualRaw*v.d),comparison:'미연납·정기분 분할 기준'};});
 const juneFull=low?rows[2].paid:null;
 return {year,type:x.type,cc,unit,base,age1,age2,relief1,relief2,first,second,annual,low,rows,juneFull,extraVsJune:low?juneFull.total-rows[0].paid.total:null};
}
