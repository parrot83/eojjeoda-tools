import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';import {readFileSync,readdirSync} from 'node:fs';import {execFileSync} from 'node:child_process';import {join} from 'node:path';
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):e.name==='index.html'?[join(dir,e.name)]:[]);}
function checkStandaloneYearEndTax(s,p){
  assert.match(s,/<title>[^<]+<\/title>/,p);
  assert.match(s,/<meta name="description" content="[^"]+"/,p);
  assert.equal(s.match(/<link\b[^>]*>/gi)?.join(''),'<link rel="canonical" href="https://parrot83.github.io/eojjeoda-tools/calculators/finance/year-end-tax/">',p);
  const mascot=s.match(/<img class="mascot" src="data:image\/webp;base64,([A-Za-z0-9+/=]+)" width="160" height="200" alt="어쩌다블로그 앵무새 마스코트">/);
  assert.ok(mascot,p+': embedded mascot');
  assert.equal(createHash('sha256').update(Buffer.from(mascot[1],'base64')).digest('hex'),'6fe94510a563cec8d926e0a64b11862cb2e83ab46be3e3e9f05e8f4718778611',p+': mascot integrity');
  const withoutMascot=s.replace(mascot[0],'');
  assert.doesNotMatch(withoutMascot,/<(?:script|img|iframe|object|embed|audio|video|source|input)\b[^>]*\b(?:src|srcset|data)\s*=/i,p);
  assert.doesNotMatch(s,/analytics\.mjs|common\.css|data-analytics-settings|googletagmanager|google-analytics|\bgtag\s*\(/i,p);
  const css=[...s.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join('\n');
  assert.doesNotMatch(css,/@import\b|url\s*\(/i,p);
  const csp=s.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/)?.[1];
  assert.ok(csp,p);
  for(const d of ["default-src 'none'","connect-src 'none'","form-action 'none'","base-uri 'none'","object-src 'none'","worker-src 'none'","img-src data:"])assert.ok(csp.split('; ').includes(d),p+': '+d);
  const scripts=[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>"'sha256-"+createHash('sha256').update(m[1]).digest('base64')+"'");
  assert.equal(scripts.length,7,p);
  assert.equal(csp.split('; ').find(d=>d.startsWith('script-src ')),'script-src '+scripts.join(' '),p);
  // Pin the reviewed self-contained artifact, including policy, CSP and release contract.
  // A future content change requires explicit review and an updated digest, not a bypass.
  assert.equal(createHash('sha256').update(s).digest('hex'),'29fa3b9ac8eb2d8c4c4a9734483de4ea4318ce931383b129b652bdacfec872f5',p+': approved standalone artifact');
}
for(const p of ['index.html','privacy/index.html',...walk('calculators')]){const s=readFileSync(p,'utf8');if(p.replaceAll('\\','/')==='calculators/finance/year-end-tax/index.html'){checkStandaloneYearEndTax(s,p);continue;}assert.match(s,/analytics\.mjs\?v=1\.15"/,p);assert.match(s,/common\.css\?v=1\.15"/,p);assert.match(s,/<title>[^<]+<\/title>/,p);assert.match(s,/<meta name="description" content="[^"]+"/,p);assert.match(s,/data-analytics-settings/,p);}
assert.equal(readFileSync('google4592d35fbff692f1.html','utf8').trim(),'google-site-verification: google4592d35fbff692f1.html');
execFileSync(process.execPath,['scripts/sitemap.mjs'],{stdio:'inherit'});console.log('SEO and ownership verification tests passed');

// Run the new calculator regression under the existing CI entry point.
execFileSync(process.execPath,['tests/childcare-fee.test.mjs'],{stdio:'inherit'});
execFileSync(process.execPath,['--check','calculators/welfare/childcare-fee/calculator.mjs'],{stdio:'inherit'});

execFileSync(process.execPath,['tests/capital-gains-tax.test.mjs'],{stdio:'inherit'});
execFileSync(process.execPath,['--check','calculators/finance/capital-gains-tax/calculator.mjs'],{stdio:'inherit'});

execFileSync(process.execPath,['tests/net-worth.test.mjs'],{stdio:'inherit'});
execFileSync(process.execPath,['--check','calculators/finance/net-worth/calculator.mjs'],{stdio:'inherit'});

execFileSync(process.execPath,['tests/youth-future-savings.test.mjs'],{stdio:'inherit'});
execFileSync(process.execPath,['--check','calculators/finance/youth-future-savings/calculator.mjs'],{stdio:'inherit'});
