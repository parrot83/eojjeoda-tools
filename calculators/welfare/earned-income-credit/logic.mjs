// BH-20261213-03-CALC v0.3: 2026 귀속 반기 산술 시제품. 자격 판정/법정 산정표 대체 아님.
export const POLICY=Object.freeze({single:Object.freeze({max:1650000,lo:4000000,hi:9000000,limit:22000000}),singleEarn:Object.freeze({max:2850000,lo:7000000,hi:14000000,limit:32000000}),dual:Object.freeze({max:3300000,lo:8000000,hi:17000000,limit:44000000})});
function integer(v,lo,hi){if(!Number.isSafeInteger(v)||v<lo||v>hi)throw Error('입력 범위를 확인하세요. 원 단위 정수로 입력합니다.');return v;}
function household(t){if(!Object.hasOwn(POLICY,t))throw Error('가구 유형을 확인하세요.');return POLICY[t];}
export function annualize(half,kind,months=6){integer(half,0,1000000000);if(kind==='continuing'){integer(months,1,6);return Math.round(half*(months+6)/months);}if(kind==='leftOrDaily')return half*2;throw Error('근무형태를 확인하세요.');}
// Gross income formula ONLY as simplified scenario (not statutory interval table).
export function formulaEstimate(type,gross,propertyBand){const p=household(type);integer(gross,0,1000000000);if(!['full','half','unknown'].includes(propertyBand))throw Error('재산 구간을 확인하세요.');if(propertyBand==='unknown')throw Error('감액 여부를 확인한 뒤 계산하세요.');if(type==='dual'&&gross<6000000)throw Error('맞벌이 합산 총급여액 등은 600만원 이상이어야 합니다. 각자 300만원 이상인지 별도로 확인하세요.');if(gross>=p.limit)throw Error('선택 가구의 소득 상한 이상입니다. 실제 자격 및 지급은 홈택스에서 확인하세요.');const raw=gross<p.lo?p.max*gross/p.lo:gross<p.hi?p.max:p.max*(p.limit-gross)/(p.limit-p.hi);return Math.round(raw*(propertyBand==='half'?0.5:1));}
export function halfPayment(type,annualAdjusted,hold){const p=household(type);integer(annualAdjusted,0,p.max);if(!['none','expected','unknown'].includes(hold))throw Error('환수 예상 여부를 확인하세요.');const basic=Math.round(annualAdjusted*35/100); // 원 단위 반올림은 시뮬레이션 가정
if(annualAdjusted===0)return {basic,amount:0,status:'연간 입력액 0원 — 결정 결과 별도 확인'};
if(hold==='expected')return {basic,amount:0,status:'환수 예상: 유보 가정'};
if(annualAdjusted*35<150000*100&&basic>=150000)return {basic,amount:null,status:'15만원 경계: 원 단위 처리에 따라 달라질 수 있어 결정액 확인 필요'};
if(annualAdjusted*35<150000*100)return {basic,amount:0,status:'15만원 미만: 유보 가정'};
if(hold==='unknown')return {basic,amount:null,status:'환수 예상 여부 미확인 — 실제 지급액 판단 불가'};
return {basic,amount:basic,status:'다른 유보·충당 없음 가정'};}
export function settle(initialType,finalType,finalAdjusted,paid){const initial=household(initialType),final=household(finalType);integer(finalAdjusted,0,final.max);integer(paid,0,Math.round(initial.max*35/100));const diff=finalAdjusted-paid;return {diff,status:diff>0?'추가 지급 차액 예시':diff<0?'환수 대상 차액 예시':'정산 차액 0원'};}

// Final household can differ from the initial household. The paid amount is the confirmed amount before offsets.
export function settlementScenarios(initialType,finalType,paid,finalValues){if(!Array.isArray(finalValues)||finalValues.length<1||finalValues.length>5)throw Error("비교 사례는 1~5개로 입력합니다.");return finalValues.map(finalAdjusted=>({finalAdjusted,...settle(initialType,finalType,finalAdjusted,paid)}));}
