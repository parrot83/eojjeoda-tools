// GA4: optional analytics; no external tag is loaded before opt-in.
export const MEASUREMENT_ID='G-329TV8DKJS';
export const CONSENT_KEY='eojjeoda-tools.analytics-consent.v1';
const allowed=new Set(['calculator_view','calculate_result','copy_result','share_result','blog_click']);
export function eventParams(name,tool){
 if(!allowed.has(name))return null;
 if(name==='blog_click')return {link_target:'naver_blog'};
 return tool==='transport'?{calculator_id:'transport'}:null;
}
export function safeReferrer(raw){
 try{const u=new URL(raw);return ['http:','https:'].includes(u.protocol)?u.origin+'/':'';}catch{return '';}
}
export function canonicalLocation(raw){
 const u=new URL(raw);return u.origin+u.pathname;
}
if(typeof window!=='undefined'&&typeof document!=='undefined'){
 const w=window,d=document;
 const pageTool=location.pathname.includes('/calculators/transport')?'transport':null;
 const disableKey='ga-disable-'+MEASUREMENT_ID;
 let choice=null,started=false;
 try{const saved=localStorage.getItem(CONSENT_KEY);if(saved==='granted'||saved==='denied')choice=saved;}catch{}
 w[disableKey]=true;
 w.dataLayer=w.dataLayer||[];
 const gtag=(...args)=>{w.dataLayer.push(args);};
 const defaults={analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
 function track(name,tool=pageTool){
  const params=eventParams(name,tool);
  if(choice==='granted'&&started&&params)gtag('event',name,params);
 }
 w.eojjeodaTrack=track;
 function start(){
  if(started||choice!=='granted')return;
  started=true;w[disableKey]=false;
  gtag('consent','default',defaults);
  gtag('consent','update',{...defaults,analytics_storage:'granted'});
  gtag('js',new Date());
  gtag('config',MEASUREMENT_ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_prefix:'eojjeoda',cookie_path:'/eojjeoda-tools/',page_location:canonicalLocation(location.href),page_referrer:safeReferrer(d.referrer)});
  gtag('event','page_view',{page_location:canonicalLocation(location.href),page_referrer:safeReferrer(d.referrer),page_title:d.title});
  if(pageTool)track('calculator_view');
  const script=d.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+MEASUREMENT_ID;
  d.head.append(script);
 }
 function clearAnalyticsCookies(){
  for(const name of d.cookie.split(';').map(x=>x.trim().split('=')[0])){
   if(!/^eojjeoda_(?:_?ga)(?:_|$)/.test(name))continue;
   for(const domain of ['',location.hostname,'.'+location.hostname]){
    d.cookie=name+'=; Max-Age=0; path=/eojjeoda-tools/; SameSite=Lax; Secure'+(domain?'; domain='+domain:'');
   }
  }
 }
 function choose(value){
  choice=value;
  try{localStorage.setItem(CONSENT_KEY,value);}catch{}
  banner.hidden=true;
  if(value==='granted'){if(started){w[disableKey]=false;gtag('consent','update',{...defaults,analytics_storage:'granted'});}else start();return;}
  w[disableKey]=true;
  if(started){gtag('consent','update',defaults);clearAnalyticsCookies();}
 }
 const banner=d.createElement('section');banner.className='analytics-banner';banner.setAttribute('aria-label','선택적 방문 분석 설정');
 banner.innerHTML='<div><strong>선택적 방문 분석</strong><p>서비스 개선을 위해 Google Analytics를 사용할 수 있습니다. 동의하지 않아도 계산기는 동일하게 이용할 수 있습니다. 계산 입력값은 분석에 보내지 않습니다. <a href="/eojjeoda-tools/privacy/">자세히 보기</a></p></div><div class="analytics-buttons"><button type="button" class="btn secondary" data-choice="denied">거부</button><button type="button" class="btn" data-choice="granted">분석 허용</button></div>';
 banner.hidden=choice!==null;
 d.body.append(banner);
 banner.querySelectorAll('[data-choice]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.choice)));
 d.querySelectorAll('[data-analytics-settings]').forEach(b=>b.addEventListener('click',()=>{banner.hidden=false;banner.querySelector('button').focus();}));
 d.querySelectorAll('a[href^="https://blog.naver.com/parrot962"]').forEach(a=>a.addEventListener('click',()=>track('blog_click')));
 if(choice==='granted')start();
}
