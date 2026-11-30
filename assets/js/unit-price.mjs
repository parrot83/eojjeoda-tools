// Shared consumption cost engine: quantities must use the same unit (sheets, pieces, grams, etc.).
function integer(v,min,max,label){if(!Number.isSafeInteger(v)||v<min||v>max)throw new RangeError(label);return v;}
export function consumption({people,usesPerDay,days=30,quantity,price,shipping=0,usage,packSize=null}){
 integer(people,1,99,"사용 인원");integer(usesPerDay,0,99,"하루 사용 횟수");integer(days,1,366,"기간");integer(quantity,1,10000000,"구매 수량");integer(price,0,100000000,"가격");integer(shipping,0,100000000,"배송비");
 if(!Number.isFinite(usage)||usage<=0||usage>100000)throw new RangeError("1회 사용량");
 if(packSize!==null)integer(packSize,1,10000000,"팩 수량");
 const dailyUses=people*usesPerDay, events=dailyUses*days, used=events*usage, total=price+shipping, unit=total/quantity, perUse=unit*usage, monthly=used*unit, orders=Math.ceil(used/quantity);
 return {dailyUses,events,used,unit,perUse,monthly,annual:monthly*12,orders,orderCost:orders*total,packDays:packSize!==null&&dailyUses>0?packSize/(dailyUses*usage):null};
}
