import assert from 'node:assert/strict';
import {eventParams,safeReferrer,canonicalLocation,MEASUREMENT_ID,createGtag,pageId,classifySource,campaignFields,initAnalytics,CONSENT_KEY} from '../assets/js/analytics.mjs';
assert.equal(MEASUREMENT_ID,'G-329TV8DKJS');
const ids=['transport','dry_tissue','diaper','parental_leave','rent_tax_credit','salary','scholarship','child_fund','child_allowance','childcare_fee','capital_gains_tax','net_worth','youth_future_savings','mortgage_refinance','insurance_compare','auto_tax','earned_income_credit'];
for(const id of ids){for(const event of ['calculator_view','calculate_result','copy_result','share_result','preset_change','product_added'])assert.deepEqual(eventParams(event,id),{calculator_id:id});assert.deepEqual(eventParams('blog_click',id),{link_target:'naver_blog',page_id:id,calculator_id:id});}
assert.deepEqual(eventParams('blog_click'),{link_target:'naver_blog'});
assert.deepEqual(eventParams('calculator_link','root_home','diaper'),{page_id:'root_home',calculator_id:'diaper',link_target:'diaper'});
assert.equal(eventParams('unknown','transport'),null);assert.equal(eventParams('calculate_result','50000'),null);assert.equal(eventParams('calculator_link','root_home','salary=5000'),null);
assert.equal(pageId('/'),'root_home');assert.equal(pageId('/eojjeoda-tools/index.html'),'tools_home');assert.equal(pageId('/eojjeoda-tools/calculators/baby/diaper'),'diaper');
assert.equal(safeReferrer('https://blog.naver.com/parrot962?private=1'),'https://blog.naver.com/');assert.equal(safeReferrer('javascript:alert(1)'),'');
assert.equal(canonicalLocation('https://parrot83.github.io/eojjeoda-tools/?email=x#private'),'https://parrot83.github.io/eojjeoda-tools/');
const base='https://parrot83.github.io/eojjeoda-tools/';
for(const [ref,expected] of [['https://m.blog.naver.com/abc','naver_blog'],['https://search.naver.com/?query=private','naver_search'],['https://www.google.co.kr/search?q=private','google_search'],['https://parrot83.github.io/','internal'],['https://google.com.evil.test/','other_referral'],['','direct_or_unknown']])assert.equal(classifySource(ref,base),expected);
const tagged=base+'?utm_source=naver&utm_medium=blog&utm_campaign=eojjeoda_tools&secret=abc';
assert.equal(classifySource('',tagged),'naver_blog');assert.deepEqual(campaignFields('',tagged),{campaign_source:'naver',campaign_medium:'blog',campaign_name:'eojjeoda_tools'});assert.deepEqual(campaignFields('',base+'?utm_source=private'),{});
const queue=[];createGtag(queue)('event','calculate_result',{calculator_id:'transport'});assert.equal(Object.prototype.toString.call(queue[0]),'[object Arguments]');
function mock(saved=null,cookieSeed=[]){
 const scripts=[],buttons=['denied','granted'].map(choice=>({dataset:{choice},addEventListener(n,f){this[n]=f;}}));
 const element=()=>({hidden:false,textContent:'',setAttribute(){},addEventListener(n,f){this[n]=f;},querySelectorAll(){return buttons;},querySelector(){return buttons[0];},remove(){}});
 let value=saved;const d={referrer:'https://blog.naver.com/user?private=1',title:'Test',cookie:'',createElement:element,body:{append(){},insertBefore(){}},head:{append(s){scripts.push(s);}},querySelector(){return null;},querySelectorAll(){return [];}};
 const cookieWrites=[];const cookieNames=new Set(cookieSeed);
 Object.defineProperty(d,'cookie',{get(){return [...cookieNames].map(n=>n+'=test').join('; ');},set(v){cookieWrites.push(v);if(v.includes('Max-Age=0'))cookieNames.delete(v.split('=')[0]);}});
 const href=base+'calculators/baby/diaper/?salary=123&ga_debug=1',u=new URL(href);
 const w={location:u,localStorage:{getItem(){return value;},setItem(k,v){value=v;}},addEventListener(n,f){this[n]=f;}};
 initAnalytics(w,d);return {w,d,scripts,buttons,cookieWrites,cookieNames,events:()=>w.dataLayer.map(x=>Array.from(x)).filter(x=>x[0]==='event')};
}
let m=mock();assert.equal(m.scripts.length,0);m.w.eojjeodaTrack('calculate_result','diaper');assert.equal(m.events().length,0);
m.buttons[1].click();assert.equal(m.scripts.length,1);m.w.eojjeodaTrack('calculate_result','diaper');assert.equal(m.events().length,0);m.scripts[0].load();
assert.deepEqual(m.events().map(x=>x[1]),['page_view','calculator_view','calculate_result']);assert.equal(m.events()[0][2].entry_source,'naver_blog');assert.equal(m.events()[0][2].calculator_id,'diaper');assert(!JSON.stringify(m.w.dataLayer).includes('salary=123'));
m.buttons[0].click();assert.equal(m.w['ga-disable-'+MEASUREMENT_ID],true);m.w.eojjeodaTrack('calculate_result','diaper');assert.equal(m.events().length,3);m.buttons[1].click();assert.equal(m.events().length,3);assert.equal(m.scripts.length,1);m.w.eojjeodaTrack('copy_result','diaper');assert.equal(m.events().length,4);
m=mock('denied');assert.equal(m.scripts.length,0);m=mock('granted');assert.equal(m.scripts.length,1);m.buttons[0].click();m.scripts[0].load();assert.equal(m.events().length,0);
m=mock();m.buttons[1].click();m.scripts[0].error();m.buttons[1].click();assert.equal(m.scripts.length,2);m.scripts[1].load();assert.equal(m.events().length,2);
console.log('GA4 consent, retry, allowlist, source classification, page events and privacy tests passed');

assert.equal(pageId('/eojjeoda-tools/calculators/finance/salary/'),'salary');

assert.equal(pageId('/eojjeoda-tools/calculators/welfare/scholarship/'),'scholarship');

assert.equal(pageId('/eojjeoda-tools/calculators/welfare/child-fund/'),'child_fund');

assert.equal(pageId('/eojjeoda-tools/calculators/welfare/child-allowance/'),'child_allowance');

assert.equal(pageId('/eojjeoda-tools/calculators/welfare/childcare-fee/'),'childcare_fee');

assert.equal(pageId('/eojjeoda-tools/calculators/finance/capital-gains-tax/'),'capital_gains_tax');

assert.equal(pageId('/eojjeoda-tools/calculators/finance/net-worth/'),'net_worth');

assert.equal(pageId('/eojjeoda-tools/calculators/finance/youth-future-savings/'),'youth_future_savings');

assert.equal(pageId('/eojjeoda-tools/calculators/finance/mortgage-refinance/'),'mortgage_refinance');
assert.deepEqual(eventParams('calculate_result','mortgage_refinance'),{calculator_id:'mortgage_refinance'});
assert.equal(eventParams('calculate_result','mortgage_refinance:300000000'),null);

assert.equal(pageId('/eojjeoda-tools/calculators/finance/insurance-compare/'),'insurance_compare');
assert.deepEqual(eventParams('calculate_result','insurance_compare'),{calculator_id:'insurance_compare'});
assert.equal(eventParams('calculate_result','insurance_compare:100000'),null);

assert.equal(pageId('/eojjeoda-tools/calculators/finance/auto-tax/'),'auto_tax');
assert.deepEqual(eventParams('calculate_result','auto_tax'),{calculator_id:'auto_tax'});
assert.equal(eventParams('calculate_result','auto_tax:1998'),null);

// Regression: retain the live v17 cookie identity while the asset version advances.
// Model visible cookie names and capture expiration attempts (not a real browser cookie jar).
const ownedCookies=['eojjeoda_v17_ga','eojjeoda_v17_ga_329TV8DKJS','eojjeoda_ga','eojjeoda_ga_OLD'];
const unrelatedCookies=['_ga','other_ga','eojjeoda_v17_other','eojjeoda_v17_garbage'];
for(const saved of [null,'denied','granted']){
 const c=mock(saved,[...ownedCookies,...unrelatedCookies]);
 if(saved==='granted'){
  c.scripts[0].load();
  const config=c.w.dataLayer.map(x=>Array.from(x)).find(x=>x[0]==='config');
  assert.equal(config[2].cookie_prefix,'eojjeoda_v17','retain production cookie identity');
  assert(c.cookieNames.has(ownedCookies[0])&&c.cookieNames.has(ownedCookies[1]),'grant must not delete current cookies');
  assert(!c.cookieNames.has(ownedCookies[2])&&!c.cookieNames.has(ownedCookies[3]),'legacy cleanup on grant');
 }
 if(saved!=='denied')c.buttons[0].click();
 for(const name of ownedCookies){
  assert(!c.cookieNames.has(name),'owned cookie must be expired: '+name);
  const writes=c.cookieWrites.filter(x=>x.startsWith(name+'=;'));
  assert(writes.some(x=>x.includes('Max-Age=0; path=/;')));
  assert(writes.some(x=>x.includes('Max-Age=0; path=/eojjeoda-tools/;')));
 }
 for(const name of unrelatedCookies){assert(c.cookieNames.has(name),'unrelated cookie must be preserved: '+name);assert(!c.cookieWrites.some(x=>x.startsWith(name+'=')));}
}
console.log('GA4 existing v17 cookie identity and deny/withdraw regression passed');

// EITC: the identifier is allowed; input and calculated values are not.
assert.equal(pageId('/eojjeoda-tools/calculators/welfare/earned-income-credit/'),'earned_income_credit');
assert.deepEqual(eventParams('calculate_result','earned_income_credit'),{calculator_id:'earned_income_credit'});
assert.equal(eventParams('calculate_result','earned_income_credit:577500'),null);
assert.deepEqual(eventParams('calculator_link','tools_home','earned_income_credit'),{page_id:'tools_home',calculator_id:'earned_income_credit',link_target:'earned_income_credit'});
console.log('EITC analytics ID and parameter privacy assertions passed');
