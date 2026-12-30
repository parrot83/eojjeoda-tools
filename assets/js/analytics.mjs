// v1.14 — consent-first, shared root/project analytics.
export const MEASUREMENT_ID='G-329TV8DKJS';
export const CONSENT_KEY='eojjeoda-tools.analytics-consent.v1';
export const VERSION='1.20';
const PREFIX='eojjeoda_v17';
const ROOT='/eojjeoda-tools/';
const HOST='parrot83.github.io';
const tools=new Map([['calculators/transport/','transport'],['calculators/baby/dry-tissue/','dry_tissue'],['calculators/baby/diaper/','diaper'],['calculators/welfare/parental-leave/','parental_leave'],['calculators/finance/rent-tax-credit/','rent_tax_credit'],['calculators/finance/salary/','salary'],['calculators/welfare/scholarship/','scholarship'],['calculators/welfare/child-fund/','child_fund'],['calculators/welfare/child-allowance/','child_allowance'],['calculators/welfare/childcare-fee/','childcare_fee'],['calculators/finance/capital-gains-tax/','capital_gains_tax'],['calculators/finance/net-worth/','net_worth'],['calculators/finance/youth-future-savings/','youth_future_savings'],['calculators/finance/mortgage-refinance/','mortgage_refinance'],['calculators/finance/insurance-compare/','insurance_compare'],['calculators/finance/auto-tax/','auto_tax'],['calculators/welfare/earned-income-credit/','earned_income_credit'],['calculators/finance/pension-trust-compare/','pension_trust_compare'],['calculators/finance/tax-bracket/','tax_bracket']]);
const ids=new Set(tools.values());
const allowed=new Set(['calculator_view','calculate_result','copy_result','share_result','blog_click','preset_change','product_added','calculator_link']);
const pageIds=new Set(['root_home','tools_home','privacy',...ids]);
export function pageId(path){
 const p=path.replace(/index\.html$/,'').replace(/\/?$/,'/');
 if(p==='/')return 'root_home';
 if(p===ROOT)return 'tools_home';
 if(p===ROOT+'privacy/')return 'privacy';
 return tools.get(p.startsWith(ROOT)?p.slice(ROOT.length):'')||'unknown';
}
export function eventParams(name,tool,target){
 if(!allowed.has(name))return null;
 const page=pageIds.has(tool)?tool:null;
 if(name==='blog_click')return {link_target:'naver_blog',...(page?{page_id:page}:{}),...(ids.has(tool)?{calculator_id:tool}:{})};
 if(name==='calculator_link')return page&&ids.has(target)?{page_id:page,calculator_id:target,link_target:target}:null;
 return ids.has(tool)?{calculator_id:tool}:null;
}
export function safeReferrer(raw){
 try{const u=new URL(raw);return ['http:','https:'].includes(u.protocol)?u.origin+'/':'';}catch{return '';}
}
export function canonicalLocation(raw){const u=new URL(raw);return u.origin+u.pathname;}
export function classifySource(ref,href){
 // Only one known, fixed campaign is recognized. Never pass raw UTM or search terms.
 try{const u=new URL(href),q=u.searchParams;if(q.get('utm_source')==='naver'&&q.get('utm_medium')==='blog'&&q.get('utm_campaign')==='eojjeoda_tools')return 'naver_blog';}catch{}
 if(!ref)return 'direct_or_unknown';
 try{const u=new URL(ref),h=u.hostname.toLowerCase();
 if(u.protocol==='android-app:'&&h==='com.nhn.android.blog')return 'naver_blog';
 if(!['https:','http:'].includes(u.protocol))return 'direct_or_unknown';
 if(h===HOST)return 'internal';
 if(['blog.naver.com','m.blog.naver.com','naver.me'].includes(h))return h==='naver.me'?'naver_other':'naver_blog';
 if(['search.naver.com','m.search.naver.com'].includes(h))return 'naver_search';
 if(h==='naver.com'||h.endsWith('.naver.com'))return 'naver_other';
 if(/^(?:www\.|m\.)?google\.(?:com|co\.kr|kr|co\.jp|co\.uk|de|fr|ca|com\.au|co\.in)$/.test(h))return 'google_search';
 return 'other_referral';
 }catch{return 'direct_or_unknown';}
}
export function campaignFields(ref,href){
 try{const q=new URL(href).searchParams;if(q.get('utm_source')==='naver'&&q.get('utm_medium')==='blog'&&q.get('utm_campaign')==='eojjeoda_tools')return {campaign_source:'naver',campaign_medium:'blog',campaign_name:'eojjeoda_tools'};}catch{}
 return {};
}
export function createGtag(layer){return function gtag(){layer.push(arguments);};}
export function initAnalytics(w,d){
 if(w.eojjeodaAnalyticsInitialized)return;
 w.eojjeodaAnalyticsInitialized=true;
 const loc=w.location,id=pageId(loc.pathname),tool=ids.has(id)?id:null,source=classifySource(d.referrer,loc.href);
 const disableKey='ga-disable-'+MEASUREMENT_ID,debug=new URLSearchParams(loc.search).get('ga_debug')==='1';
 let choice=null,configured=false,loading=false,loaded=false,viewSent=false,pending=[],sent=0,diagnostic='분석 동의 대기';
 try{const saved=w.localStorage.getItem(CONSENT_KEY);if(saved==='granted'||saved==='denied')choice=saved;}catch{}
 w[disableKey]=true;w.dataLayer=w.dataLayer||[];const gtag=w.gtag=createGtag(w.dataLayer);
 const denied={analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
 const granted={...denied,analytics_storage:'granted'};
 const context={page_location:canonicalLocation(loc.href),page_referrer:safeReferrer(d.referrer),page_title:d.title,page_id:id,entry_source:source,...(debug?{debug_mode:true}:{})};
 let diagnostics=null;
 function show(message){diagnostic=message;if(diagnostics)diagnostics.textContent='GA4 '+MEASUREMENT_ID+' · v'+VERSION+' · '+diagnostic+' · 분류 '+source+' · 태그에 전달한 이벤트 '+sent+'건 (서버 수신 확인 아님)';}
 if(debug){diagnostics=d.createElement('p');diagnostics.setAttribute('role','status');diagnostics.className='notice';d.body.insertBefore(diagnostics,d.querySelector('main'));show(choice==='denied'?'분석 거부':diagnostic);}
 function emit(name,params){if(choice!=='granted'||!configured||!loaded)return;gtag('event',name,{...context,...params});sent++;show('Google 태그 로드 완료');}
 function track(name,requested=tool,target){
  const params=eventParams(name,requested,target);
  if(choice!=='granted'||!params)return;
  if(loaded&&configured)emit(name,params);else if(pending.length<30)pending.push([name,params]);
 }
 w.eojjeodaTrack=track;
 function clearCookies(legacyOnly=false){
  for(const name of d.cookie.split(';').map(x=>x.trim().split('=')[0])){
   if(!(legacyOnly?/^eojjeoda_+ga(?:_|$)/:/^(?:eojjeoda_v17|eojjeoda)_+ga(?:_|$)/).test(name))continue;
   for(const path of ['/',ROOT,ROOT.slice(0,-1)])for(const domain of ['',loc.hostname,'.'+loc.hostname])d.cookie=name+'=; Max-Age=0; path='+path+'; SameSite=Lax; Secure'+(domain?'; domain='+domain:'');
  }
 }
 function activate(){
  if(choice!=='granted'||!loaded)return;
  w[disableKey]=false;
  if(!configured){
   clearCookies(true);
   gtag('consent','update',granted);gtag('js',new Date());
   gtag('config',MEASUREMENT_ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_prefix:PREFIX,cookie_domain:'none',cookie_path:'/',...context,...campaignFields(d.referrer,loc.href)});
   configured=true;
  }else gtag('consent','update',granted);
  if(!viewSent){viewSent=true;emit('page_view',tool?{calculator_id:tool}:{});if(tool)emit('calculator_view',{calculator_id:tool});}
  for(const [name,params] of pending.splice(0))emit(name,params);
  show('Google 태그 로드 완료');
 }
 function start(){
  if(choice!=='granted')return;
  if(loaded){activate();return;}if(loading)return;
  loading=true;show('Google 태그 로딩 중');
  gtag('consent','default',denied);
  const script=d.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+MEASUREMENT_ID;
  script.addEventListener('load',()=>{loaded=true;loading=false;if(choice==='granted')activate();else show('분석 거부 · 이벤트 전송 중지');});
  script.addEventListener('error',()=>{loading=false;script.remove();if(choice==='granted')show('태그 로드 실패 · 분석 설정에서 허용을 다시 선택하거나 차단 설정 확인');});
  d.head.append(script);
 }
 function updateState(){
  const status=d.querySelectorAll('[data-analytics-state]');
  status.forEach(el=>{el.textContent=choice==='granted'?'분석 허용 중':choice==='denied'?'분석 거부 중':'분석 미선택';});
 }
 function choose(value,persist=true){
  choice=value;if(persist)try{w.localStorage.setItem(CONSENT_KEY,value);}catch{}
  banner.hidden=true;updateState();
  if(value==='granted'){start();return;}
  w[disableKey]=true;pending=[];if(configured)gtag('consent','update',denied);
  clearCookies();show('분석 거부 · 이벤트 전송 중지');
 }
 const banner=d.createElement('section');banner.className='analytics-banner';banner.setAttribute('aria-label','선택적 방문 분석 설정');
 banner.innerHTML='<div><strong>방문 분석을 허용하시겠어요?</strong><p>계산기 개선을 위해 방문 및 버튼 이용 통계를 수집합니다. 허용하지 않아도 모든 계산기를 무료로 이용할 수 있으며 입력한 금액·자녀 수 등은 전송하지 않습니다. <a href="/eojjeoda-tools/privacy/">개인정보 안내</a></p></div><div class="analytics-buttons"><button type="button" class="btn consent-choice" data-choice="denied">분석 거부</button><button type="button" class="btn consent-choice" data-choice="granted">분석 허용</button></div>';
 banner.hidden=choice!==null;d.body.append(banner);
 banner.querySelectorAll('[data-choice]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.choice)));
 d.querySelectorAll('[data-analytics-settings]').forEach(b=>b.addEventListener('click',()=>{banner.hidden=false;banner.querySelector('button')?.focus();}));
 d.querySelectorAll('a[href]').forEach(a=>a.addEventListener('click',()=>{
  try{const u=new URL(a.href,loc.href);if(u.hostname==='blog.naver.com'&&u.pathname.replace(/\/$/,'')==='/parrot962')track('blog_click',id);
  else if(u.hostname===HOST&&ids.has(pageId(u.pathname))&&id!==pageId(u.pathname))track('calculator_link',id,pageId(u.pathname));}catch{}
 }));
 w.addEventListener('storage',e=>{if(e.key===CONSENT_KEY||e.key===null){let next=null;try{next=w.localStorage.getItem(CONSENT_KEY);}catch{}if(next==='granted'||next==='denied')choose(next,false);else{choose(null,false);banner.hidden=false;}}});
 updateState();if(choice==='granted')start();else if(choice==='denied')clearCookies();
}
if(typeof window!=='undefined'&&typeof document!=='undefined')initAnalytics(window,document);
