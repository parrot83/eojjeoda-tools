import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const base='https://parrot83.github.io/eojjeoda-tools/';
function walk(dir){return readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name)).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):e.name==='index.html'?[join(dir,e.name)]:[]);}
const pages=['index.html','privacy/index.html',...walk('calculators')].sort();
const urls=pages.map(path=>{const html=readFileSync(path,'utf8'),expected=base+path.replace(/index\.html$/,'').replaceAll('\\','/');if(/<meta[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html))throw Error('Unexpected noindex: '+path);const canonical=html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/)?.[1];if(canonical!==expected)throw Error('Canonical mismatch: '+path);return canonical;});
const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'  <url><loc>'+u+'</loc></url>').join('\n')+'\n</urlset>\n';
if(process.argv.includes('--write'))writeFileSync('sitemap.xml',xml);else if(readFileSync('sitemap.xml','utf8')!==xml)throw Error('Sitemap stale: run node scripts/sitemap.mjs --write and commit sitemap.xml');
console.log('Sitemap: '+urls.length+' canonical URLs');
