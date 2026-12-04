import assert from 'node:assert/strict';import {readFileSync,readdirSync} from 'node:fs';import {execFileSync} from 'node:child_process';import {join} from 'node:path';
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):e.name==='index.html'?[join(dir,e.name)]:[]);}
for(const p of ['index.html','privacy/index.html',...walk('calculators')]){const s=readFileSync(p,'utf8');assert.match(s,/analytics\.mjs\?v=1\.15"/,p);assert.match(s,/common\.css\?v=1\.15"/,p);assert.match(s,/<title>[^<]+<\/title>/,p);assert.match(s,/<meta name="description" content="[^"]+"/,p);assert.match(s,/data-analytics-settings/,p);}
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
