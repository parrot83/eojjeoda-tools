import assert from 'node:assert/strict';
import {eventParams,safeReferrer,canonicalLocation,MEASUREMENT_ID,createGtag} from '../assets/js/analytics.mjs';
assert.equal(MEASUREMENT_ID,'G-329TV8DKJS');
assert.deepEqual(eventParams('calculate_result','transport'),{calculator_id:'transport'});
assert.deepEqual(eventParams('copy_result','transport'),{calculator_id:'transport'});
assert.deepEqual(eventParams('blog_click'),{link_target:'naver_blog'});
assert.equal(eventParams('unknown','transport'),null);
assert.equal(eventParams('calculate_result','50000'),null);
assert.equal(safeReferrer('https://blog.naver.com/parrot962?private=1'),'https://blog.naver.com/');
assert.equal(safeReferrer('javascript:alert(1)'),'');
assert.equal(canonicalLocation('https://parrot83.github.io/eojjeoda-tools/?email=x#private'),'https://parrot83.github.io/eojjeoda-tools/');
const queue=[];
const gtag=createGtag(queue);
gtag('consent','default',{analytics_storage:'denied'});
gtag('config',MEASUREMENT_ID,{send_page_view:false});
gtag('event','calculate_result',{calculator_id:'transport'});
assert.equal(queue.length,3);
for(const command of queue){
 assert.equal(Object.prototype.toString.call(command),'[object Arguments]');
 assert.equal(Array.isArray(command),false);
}
assert.deepEqual(Array.from(queue[2]),['event','calculate_result',{calculator_id:'transport'}]);
console.log('Analytics privacy and Google tag command tests passed');

for(const event of ['calculator_view','calculate_result','copy_result','share_result','preset_change','product_added'])assert.deepEqual(eventParams(event,'dry_tissue'),{calculator_id:'dry_tissue'});
assert.equal(eventParams('product_added','제품 이름 123'),null);

for(const event of ['calculator_view','calculate_result','copy_result','share_result','preset_change'])assert.deepEqual(eventParams(event,'diaper'),{calculator_id:'diaper'});

assert.deepEqual(eventParams('calculate_result','parental_leave'),{calculator_id:'parental_leave'});

for(const event of ['calculator_view','calculate_result','copy_result','share_result'])assert.deepEqual(eventParams(event,'rent_tax_credit'),{calculator_id:'rent_tax_credit'});
