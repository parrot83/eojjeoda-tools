function integer(v,min,max,label){if(!Number.isSafeInteger(v)||v<min||v>max)throw Error(label+' 범위를 확인하세요.');}
export function eligibility(birth,startYear,tier,p){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(birth))throw Error('출생일을 입력하세요.');
 const date=new Date(birth+'T00:00:00Z');if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==birth)throw Error('출생일이 올바르지 않습니다.');
 integer(startYear,p.launchYear,2100,'시작 연도');
 if(!Object.hasOwn(p.tiers,tier))throw Error('소득구간을 확인하세요.');
 const y=Number(birth.slice(0,4));if(y>startYear)throw Error('출생 연도보다 이른 시작 연도입니다.');
 // Calendar-year model: contract minimum ends Jan 1 of year turning 19.
 const years=Math.min(p.maxYears,y+19-startYear);
 if(years<=1)return {kind:'outside',years:0,cap:0}; // conservative: 18th birthday may precede launch; no new enrollment modeled
 const supported=birth>=p.cutoff&&tier!=='high';
 return {kind:supported?'support':'voluntary',years,cap:supported?p.tiers[tier].cap:p.annualLimit};
}
export function estimate({birth,startYear,tier,parent,children,years,rate,timing='begin'},p){
 const e=eligibility(birth,startYear,tier,p);
 if(e.kind==='outside')throw Error('가입 연령 경계 또는 초과: 공식 자격 확인이 필요합니다.');
 integer(parent,0,e.cap,'연 부모 납입액');integer(children,1,99,'자녀 수');integer(years,1,e.years,'적립 연수');
 if(!Number.isFinite(rate)||rate< -50||rate>30)throw Error('연 수익률은 -50~30% 범위로 입력하세요.');
 if(!['begin','end'].includes(timing))throw Error('납입 시점 확인');
 const t=p.tiers[tier],grant=e.kind==='support'?Math.min(t.grantCap,t.fixed+parent*t.match,p.annualLimit-parent):0,annual=parent+grant;
 let balance=0;const rows=[];for(let i=1;i<=years;i++){balance=timing==='begin'?(balance+annual)*(1+rate/100):balance*(1+rate/100)+annual;rows.push({year:i,balance});}
 const principal=annual*years;
 return {...e,grant,annual,parentTotal:parent*years,grantTotal:grant*years,principal,balance,profit:balance-principal,familyBalance:balance*children,familyParent:parent*years*children,familyGrant:grant*years*children,rows};
}
