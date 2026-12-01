// Semester limits, not an eligibility or income assessment. null cap means full remaining tuition.
function int(n,min,max,label){if(!Number.isSafeInteger(n)||n<min||n>max)throw new RangeError(label+' 입력 범위를 확인하세요.');}
export function map2026(group,p){if(!Object.hasOwn(p.mapping,group))throw new RangeError('2026년 구간을 선택하세요.');return p.mapping[group];}
export function estimate(input,p){
 const {oldGroup,newGroup,childCount,birthOrder,multiQualified,qualified,semesters}=input;
 int(childCount,1,99,'자녀 수');int(birthOrder,1,childCount,'출생 순서');
 if(!Array.isArray(semesters)||semesters.length!==2)throw new RangeError('학기 입력');
 const old=map2026(oldGroup,p);if(!Object.hasOwn(p.groups,newGroup))throw new RangeError('2027년 구간을 선택하세요.');
 const category=childCount>=3&&multiQualified?(birthOrder>=3?'third':'firstSecond'):'general';
 for(const s of semesters){int(s.tuition,0,100000000,'등록금');int(s.other,0,s.tuition,'기타 등록금 장학금');}
 function one(group,kind){
  const cap=qualified?p.groups[group][kind]:0;
  const rows=semesters.map(s=>{const remaining=s.tuition-s.other,award=cap===null?remaining:Math.min(cap,remaining);return {...s,award,balance:remaining-award};});
  return {group,cap,rows,award:rows.reduce((a,s)=>a+s.award,0),balance:rows.reduce((a,s)=>a+s.balance,0)};
 }
 const previous=one(old,category),current=one(newGroup,category),general=one(newGroup,'general');
 return {category,previous,current,general,difference:current.award-previous.award,multiExtra:current.award-general.award};
}
