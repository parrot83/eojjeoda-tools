export function calculate(x,p){
 const {group,age,children,months}=x;
 if(!['0','1','2'].includes(group)||!['under12','under24','older'].includes(age)||!Number.isInteger(children)||children<1||children>99||!Number.isInteger(months)||months<1||months>12)throw Error('반·월령·자녀 수(1~99명)·기간(1~12개월)을 확인하세요.');
 const current=p.base[group],estimate=Math.round(current*(100+p.ratePercent)/100),parent=p.parent[age];
 const cashBefore=Math.max(0,parent-current),cashAfter=Math.max(0,parent-estimate);
 const delta=estimate-current,cashDelta=cashAfter-cashBefore;
 return {current,estimate,parent,cashBefore,cashAfter,delta,cashDelta,monthlyDelta:delta*children,periodDelta:delta*children*months,monthlyCashDelta:cashDelta*children,periodCashDelta:cashDelta*children*months,monthlyTotalDelta:(delta+cashDelta)*children,periodTotalDelta:(delta+cashDelta)*children*months};
}
