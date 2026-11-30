import {consumption} from '../../../assets/js/unit-price.mjs';
function int(value,min,max,label){if(!Number.isSafeInteger(value)||value<min||value>max)throw new RangeError(label+' 입력 범위를 확인하세요.');return value;}
export function diaperPlan({people,day,night,mode,dayProduct,nightProduct}){
 int(people,1,99,'아이 수');int(day,0,99,'낮 사용량');int(night,0,99,'밤 사용량');
 if(day+night>99)throw new RangeError('하루 총 사용량은 99장 이하로 입력하세요.');
 if(!['single','split'].includes(mode))throw new RangeError('사용 방식');
 function item(product,usesPerDay,period){
  const packs=int(product.packs,1,1000,'팩 수'),perPack=int(product.perPack,1,10000,'팩당 수량');
  const name=String(product.name??'').trim();if(!name)throw new RangeError('제품명을 입력하세요.');
  const result=consumption({people,usesPerDay,quantity:packs*perPack,price:product.price,shipping:product.shipping,usage:1});
  return {name,period,quantity:packs*perPack,bundlePrice:product.price+product.shipping,...result,bundleDays:result.dailyUses?packs*perPack/result.dailyUses:null};
 }
 const items=mode==='single'?[item(dayProduct,day+night,'낮·밤 공용')]:[item(dayProduct,day,'낮'),item(nightProduct,night,'밤')];
 const monthly=items.reduce((sum,r)=>sum+r.monthly,0),used=people*(day+night)*30;
 return {items,used,dailyUses:people*(day+night),monthly,annual:monthly*12,dailyCost:monthly/30,averageUnit:used?monthly/used:null,orderCost:items.reduce((sum,r)=>sum+r.orderCost,0)};
}
