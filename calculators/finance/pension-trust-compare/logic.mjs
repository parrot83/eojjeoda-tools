// All amounts are KRW, rates are annual percentage points. Exact monthly
// numerators share denominator 1,200,000; round only at the output boundary.
const DEN = 1200000n;
const MONTH_MAX = 100000000;
const CAPITAL_MAX = 10000000000;
export class InputError extends Error {
  constructor(field, message) { super(message); this.field = field; }
}
function reject(field, msg) { throw new InputError(field, msg); }
function amount(v, field, max=MONTH_MAX) {
  if (typeof v !== 'number' && typeof v !== 'string') reject(field,'금액을 입력해 주세요.');
  const s=String(v).trim();
  if (!/^(?:0|[1-9]\d*|[1-9]\d{0,2}(?:,\d{3})+)$/.test(s)) reject(field,'0 이상의 정수 금액을 입력해 주세요.');
  const n=Number(s.replaceAll(',',''));
  if (!Number.isSafeInteger(n)||n<0||n>max) reject(field,`0~${max.toLocaleString('ko-KR')}원 범위로 입력해 주세요.`);
  return BigInt(n);
}
function rate(v, field) {
  if (typeof v !== 'number' && typeof v !== 'string') reject(field,'연율을 입력해 주세요.');
  const s=String(v).trim();
  if(s==='')reject(field,'연율을 입력해 주세요.');
  if (!/^(?:0|[1-9]\d*)(?:\.\d{0,3})?$/.test(s)) reject(field,'연율은 소수점 셋째 자리까지 입력해 주세요.');
  const [a,b='']=s.split('.'); const q=BigInt(a)*1000n+BigInt(b.padEnd(3,'0'));
  if(q>20000n) reject(field,'0~20% 범위로 입력해 주세요.');
  return q;
}
function choice(v, field, options) {if(!options.includes(v)) reject(field,'항목을 선택해 주세요.');return v;}
function round(n) {const a=n<0n?-n:n;const q=(a+DEN/2n)/DEN;return Number(n<0n?-q:q);}
export function calculate(x) {
  if (!x||typeof x!=='object'||Array.isArray(x)) reject('P','입력 형식을 확인해 주세요.');
  choice(x.pension_kind,'pension_kind',['actual','estimate']);
  const mode=choice(x.mode,'mode',['direct','deposit']);
  const housing=choice(x.housing,'housing',['owned','jeonse','monthly']);
  const P=amount(x.P,'P');const C0=amount(x.C0,'C0');const C1=amount(x.C1,'C1');
  const T=amount(x.T,'T',CAPITAL_MAX);const L=amount(x.L,'L',CAPITAL_MAX);const W=amount(x.W,'W');
  if(L>T)reject('L','대출액은 보증금을 초과할 수 없습니다.');
  if(housing==='owned'&&(T||L||W))reject('T','자가 모드는 보증금·대출·월세가 0이어야 합니다.');
  if(housing!=='monthly'&&W)reject('W','전세 및 자가 모드는 월세가 0이어야 합니다.');
  const E=T-L;
  const R=mode==='direct'?amount(x.R_direct,'R_direct')*DEN:amount(x.D,'D',CAPITAL_MAX)*rate(x.r,'r');
  const I=L?L*rate(x.j,'j'):0n;
  const O=E?E*rate(x.i,'i'):0n;
  const G=P*DEN+R;const B=(P-C0)*DEN;
  // Opportunity cost is not cash expenditure. Borrowed capital incurs only interest.
  const H=G-(W+C1)*DEN-I;const K=H-O;
  const cash_delta=H-B,comparison_delta=K-B;
  const values={E:E*DEN,R,G,I,O,B,H,K,cash_delta,comparison_delta,annual_cash_delta:cash_delta*12n,annual_comparison_delta:comparison_delta*12n};
  return Object.fromEntries(Object.entries(values).map(([k,n])=>[k,round(n)]));
}
