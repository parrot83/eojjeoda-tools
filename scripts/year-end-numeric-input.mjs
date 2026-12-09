import {readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const file = new URL('../calculators/finance/year-end-tax/index.html', import.meta.url);
const source = readFileSync(new URL('../assets/js/numeric-input.mjs', import.meta.url), 'utf8');
const start = '// BEGIN GENERATED NUMERIC INPUT';
const end = '// END GENERATED NUMERIC INPUT';
const block = [start, source.replace(/^export .*;\s*$/m, '').trimEnd(), end].join('\n');
const original = readFileSync(file, 'utf8');
const first = original.indexOf(start);
const last = original.indexOf(end, first);
if (first < 0 || last < 0) throw new Error('Standalone numeric input block missing');

const updated = original.slice(0, first) + block + original.slice(last + end.length);
const hashes = [...updated.matchAll(/<script>([\s\S]*?)<\/script>/g)]
 .map(([, code]) => "'sha256-" + createHash('sha256').update(code).digest('base64') + "'");
const result = updated.replace(/(script-src )[^;"]+/, '$1' + hashes.join(' '));
if (process.argv.includes('--write')) writeFileSync(file, result);
else if (result !== original) throw new Error('Standalone numeric module or CSP hashes out of sync');
