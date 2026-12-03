export function calculate(x,p){
 const keys=['property','deposit','savings','securities','otherFinancial','otherReal','loans','rentalDeposit','otherDebt'];
 if(!keys.every(k=>Number.isSafeInteger(x[k])&&x[k]>=0&&x[k]<=1000000000))throw Error('각 금액을 0 이상 10억 만원 이하의 정수(만원 단위)로 입력하세요.');
 if(!Object.prototype.hasOwnProperty.call(p.ages,x.age)&&x.age!=='none')throw Error('가구주 연령대를 확인하세요.');
 const financial=x.deposit+x.savings+x.securities+x.otherFinancial,real=x.property+x.otherReal,assets=financial+real,debt=x.loans+x.rentalDeposit+x.otherDebt,net=assets-debt;
 const d=p.distribution,middle=Math.round((100-d.under3-d.atLeast10)*10)/10;
 const band=net<d.threshold3?{label:'3억 원 미만',share:d.under3}:net<d.threshold10?{label:'3억 원 이상~10억 원 미만',share:middle}:{label:'10억 원 이상',share:d.atLeast10};
 const age=x.age==='none'?null:p.ages[x.age];
 const ageNet=age?age.assets-age.debt:null;
 return {financial,real,assets,debt,net,band,age,ageNet,meanDelta:net-p.national.net,medianDelta:net-p.national.median,ageDelta:age?net-ageNet:null,meanRatio:net/p.national.net*100,debtRatio:assets>0?debt/assets*100:null};
}
