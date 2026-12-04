export function calculate(x,p){
 if(!Number.isSafeInteger(x.monthly)||x.monthly<1000||x.monthly>p.maxMonthly)throw Error("월 납입액은 1천~50만원 정수로 입력하세요.");
 if(!Number.isFinite(x.rate)||x.rate<0||x.rate>20)throw Error("연 금리는 0~20%로 입력하세요.");
 if(![0,15.4].includes(x.tax))throw Error("과세 가정을 확인하세요.");
 if(!["exclude","estimate"].includes(x.contributionInterest))throw Error("기여금 이자 가정을 선택하세요.");
 if(!Number.isSafeInteger(x.pastPaid)||x.pastPaid<0||x.pastPaid>x.monthly*36)throw Error("소급 대상 누적 납입액은 0~36개월 가정 총원금 이내로 입력하세요.");
 const old=p.tracks.find(t=>t.id===x.old),next=p.tracks.find(t=>t.id===x.next);
 if(!old||!next||!old.id.endsWith("26")||!next.id.endsWith("27"))throw Error("비교 유형을 확인하세요.");
 const principal=x.monthly*36,interest=Math.round(x.monthly*x.rate/100*666/12);
 const results=p.tracks.map(t=>{const contribution=Math.round(principal*t.rate/100);const supportInterest=x.contributionInterest==="estimate"?Math.round(x.monthly*t.rate/100*p.baseRate/100*630/12):0;const tax=Math.round((interest+supportInterest)*x.tax/100);return {...t,principal,interest,contribution,supportInterest,tax,total:principal+interest+contribution+supportInterest-tax};});
 const retro=Math.max(0,Math.round(x.pastPaid*(next.rate-old.rate)/100));
 return {results,retro,old:old.label,next:next.label,delta:results.find(t=>t.id===next.id).total-results.find(t=>t.id===old.id).total};
}
