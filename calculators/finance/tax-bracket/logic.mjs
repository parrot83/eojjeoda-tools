// 2026-12-29 정부 발표안과 지금 세율 구간의 비교. 세율은 같고 아래 두 구간의 상한만 다르다.
import {earnedDeduction,earnedCredit,insurance} from '../salary/logic.mjs?v=1.8.1';
export const CURRENT=[14000000,50000000],PLAN=[15000000,53000000];
export const MEAL_EXTRA=600000; // 식대 비과세 월 5만원 × 12
const UPPER=[88000000,150000000,300000000,500000000,1000000000,Infinity],RATES=[6,15,24,35,38,40,42,45];
function int(n,min,max,label){if(!Number.isSafeInteger(n)||n<min||n>max)throw new RangeError(label+' 입력 범위를 확인하세요.');}
export function tax(base,low){let sum=0,from=0;[...low,...UPPER].forEach((to,i)=>{sum+=Math.max(0,Math.min(base,to)-from)*RATES[i];from=to;});return sum/100;}
export function rate(base,low){return RATES[[...low,...UPPER].findIndex(to=>base<=to)];}
const withLocal=n=>Math.round(n*1.1);
export function fromBase(base){
 int(base,0,2000000000,'과세표준');
 const incomeCut=Math.round(tax(base,CURRENT)-tax(base,PLAN));
 return {base,incomeCut,cut:withLocal(incomeCut),before:withLocal(tax(base,CURRENT)),rateBefore:rate(base,CURRENT),rateAfter:rate(base,PLAN)};
}
export function fromSalary({salary,family,meal},policy){
 int(salary,1,1200000000,'연봉');int(family,1,30,'공제 대상 가족 수');
 const month=salary/12,y26=insurance(month,policy.years['2026'],2),y27=insurance(month,policy.years['2027'],2);
 const taxBase=g=>Math.max(0,Math.round(g-earnedDeduction(g)-family*1500000-y27.total*12));
 const due=(g,low)=>{const t=tax(taxBase(g),low);return withLocal(Math.max(0,t-earnedCredit(g,t)));};
 const before=due(salary,CURRENT),bracketCut=before-due(salary,PLAN);
 const cut=meal?before-due(Math.max(0,salary-MEAL_EXTRA),PLAN):bracketCut,base=taxBase(salary);
 const pensionUp=(y27.pension-y26.pension)*12;
 return {base,rateBefore:rate(base,CURRENT),rateAfter:rate(base,PLAN),before,bracketCut,mealCut:cut-bracketCut,cut,pensionUp,net:cut-pensionUp,creditCutPending:salary>120000000};
}
