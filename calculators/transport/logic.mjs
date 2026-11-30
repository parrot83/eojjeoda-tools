export function calculate(cost, count, eligible, policy) {
  if(!Number.isSafeInteger(cost)||cost<0||!Number.isInteger(count)||count<1||count>99) throw new RangeError("입력값을 확인해 주세요.");
  const rate=eligible?Math.floor(cost*policy.rate):0;
  const fixed=eligible?Math.max(0,cost-policy.threshold):0;
  const refund=Math.max(rate,fixed);
  return {rate,fixed,refund,monthly:refund*count,annual:refund*count*12,net:(cost-refund)*count,method:!eligible?"조건 미충족":rate===fixed?"동일":rate>fixed?"정률형":"정액형"};
}
