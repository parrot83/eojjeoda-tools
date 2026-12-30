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
  const frozen = [...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].slice(0,6).map(m=>m[1]);
  for (const id of ['policy','releaseContract']) {
    frozen.push(s.match(new RegExp('<script id="'+id+'" type="application/json">([\\s\\S]*?)</script>'))[1]);
  }
  assert.deepEqual(frozen.map(bytes=>createHash('sha256').update(bytes).digest('hex')),[
    'ea224d8b78e44a8d69309321d5991eeecb13a9dad3f2431e6b76602370fdb422',
    '52d3c12e37da8e11bfd3edf65648936f8c70af76e6c9d8a3d1431e12e5cc185f',
    '74f0def1ce84b2a835f68afcdd4cbdf3924c038f5c2162e3a8494940b1a621f4',
    '592b3d68ae3b60ff81b787f28b30af24b80d9ea28d85d9a7c8653dc8d2a08173',
    'f7eef6f8262d149994d3433197bc5c76466f248f0f8dc61bbf893ddfa2fb2254',
    'b31ac7405188116bcf137a3868657c772a9d04523941a2825e67c0c917b4c6ce',
    'dc474442444ead3789cc4bbcb35fa7b945db508b8e4ba08130f46bc5eecccdbd',
    'e4868fc75cf805ec287cf60a1b2b252dc3eae555c205bc70567a023993e6803f'
  ],p+': calculation, result adapter, policy and release contract match the deployed baseline');
  // Pin the complete standalone build. A matching hash does not grant deployment approval.
  assert.equal(createHash('sha256').update(s).digest('hex'),'2e2a7df542e98fc409f91c59cd8d676fc63d102c2925ed8122358e6eeb32dab0',p+': pinned standalone build');
}
for(const p of ['index.html','privacy/index.html',...walk('calculators')]){const s=readFileSync(p,'utf8');if(p.replaceAll('\\','/')==='calculators/finance/year-end-tax/index.html'){checkStandaloneYearEndTax(s,p);continue;}assert.match(s,/analytics\.mjs\?v=1\.20"/,p);assert.match(s,/common\.css\?v=1\.20(?:&amp;input=1)?"/,p);assert.match(s,/<title>[^<]+<\/title>/,p);assert.match(s,/<meta name="description" content="[^"]+"/,p);assert.match(s,/data-analytics-settings/,p);}
assert.equal(readFileSync('google4592d35fbff692f1.html','utf8').trim(),'google-site-verification: google4592d35fbff692f1.html');
execFileSync(process.execPath,['scripts/year-end-numeric-input.mjs']);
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

execFileSync(process.execPath,['--test','tests/mortgage-refinance.test.mjs'],{stdio:'inherit'});
execFileSync(process.execPath,['--check','calculators/finance/mortgage-refinance/calculator.mjs'],{stdio:'inherit'});

execFileSync(process.execPath,['--test','tests/insurance-compare.test.mjs'],{stdio:'inherit'});
execFileSync(process.execPath,['--check','calculators/finance/insurance-compare/calculator.mjs'],{stdio:'inherit'});

execFileSync(process.execPath,['--test','tests/auto-tax.test.mjs'],{stdio:'inherit'});
execFileSync(process.execPath,['--check','calculators/finance/auto-tax/calculator.mjs'],{stdio:'inherit'});

// EITC integrated regression; existing CI already invokes this file.
execFileSync(process.execPath,['tests/earned-income-credit.test.mjs'],{stdio:'inherit'});
execFileSync(process.execPath,['--check','calculators/welfare/earned-income-credit/calculator.mjs'],{stdio:'inherit'});
execFileSync(process.execPath,['--check','calculators/welfare/earned-income-credit/logic.mjs'],{stdio:'inherit'});
execFileSync(process.execPath,['tests/earned-income-credit-integration.test.mjs'],{stdio:'inherit'});

// Pension-trust integration candidate: existing CI SEO entry point.
execFileSync(process.execPath,['--test','tests/pension-trust-compare.test.mjs'],{stdio:'inherit'});
execFileSync(process.execPath,['--check','calculators/finance/pension-trust-compare/app.mjs'],{stdio:'inherit'});
execFileSync(process.execPath,['--check','calculators/finance/pension-trust-compare/logic.mjs'],{stdio:'inherit'});
execFileSync(process.execPath,['tests/pension-trust-compare-integration.test.mjs'],{stdio:'inherit'});
// Wording checks for the 2027-01-01 boundary.
execFileSync(process.execPath,['--test','tests/new-year-2027.test.mjs'],{stdio:'inherit'});
for(const [p,url] of [['calculators/baby/diaper/','https://sw0627.blogspot.com/2026/12/twins-diaper-cost-per-month.html'],['calculators/welfare/parental-leave/','https://sw0627.blogspot.com/2026/07/couple-parental-leave-benefits.html']]){
  const s=readFileSync(new URL('../'+p+'index.html',import.meta.url),'utf8');
  assert.equal(s.split('href="'+url+'"').length-1,1,p+': related post link');
}
// Income tax bracket proposal (2026-12-29).
execFileSync(process.execPath,['--test','tests/tax-bracket.test.mjs'],{stdio:'inherit'});
execFileSync(process.execPath,['--check','calculators/finance/tax-bracket/calculator.mjs'],{stdio:'inherit'});
