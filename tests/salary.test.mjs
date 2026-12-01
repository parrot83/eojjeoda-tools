import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {estimate,insurance,earnedDeduction,progressiveTax,earnedCredit} from '../calculators/finance/salary/logic.mjs';
const p=JSON.parse(readFileSync(new URL('../calculators/finance/salary/policy.json',import.meta.url),'utf8')),base={gross:3000000,exempt:0,family:1,children:0,manualTax:0};
const calc=(year,proposal=false,patch={})=>estimate({...base,...patch},p,year,proposal);
const a=calc('2026'),b=calc('2027'),c=calc('2027',true);
assert.equal(a.first.pension,142500);assert.equal(b.first.pension,150000);assert.equal(a.first.health,107850);assert.equal(b.first.health,107850);assert.equal(a.first.care,14170);assert.equal(b.first.care,14990);assert.equal(a.first.employment,27000);assert.equal(c.first.employment,30000);assert.equal(a.first.net,2708480);assert.equal(b.first.net,2700160);assert.equal(c.first.net,2697160);
assert.equal(a.averageNet-b.averageNet,8320);assert.equal(b.averageNet-c.averageNet,3000);
const high=calc('2026',false,{gross:10000000});assert.equal(high.first.pension,302570);assert.equal(high.second.pension,313020);assert.equal(calc('2027',false,{gross:10000000}).first.pension,329500);
assert.equal(earnedDeduction(45000000),12000000);assert.equal(earnedDeduction(100000000),14750000);assert.equal(progressiveTax(50000000),6240000);assert.equal(earnedCredit(70000000,3000000),660000);
const t=calc('2027',false,{manualTax:null,gross:5000000});const family=calc('2027',false,{manualTax:null,gross:5000000,family:3,children:1});assert(family.annualIncomeTax<t.annualIncomeTax);
assert.equal(calc('2027',false,{manualTax:74350}).first.localTax,7430);assert.equal(calc('2027',false,{exempt:200000}).taxable,2800000);
assert.throws(()=>calc('2027',false,{family:1,children:1}));assert.throws(()=>calc('2027',false,{exempt:3000000}));assert.throws(()=>calc('2027',false,{gross:-1}));assert.throws(()=>calc('2027',false,{manualTax:0.5}));
console.log('Salary insurance, caps, tax estimates, family and proposal scenarios passed');

assert.equal(p.status.childCredit.includes('2027년 10세'),true);assert(Math.abs(calc('2027',false,{gross:5000000,family:3,children:0,manualTax:null}).annualIncomeTax-calc('2027',false,{gross:5000000,family:3,children:1,manualTax:null}).annualIncomeTax-250000)<120);
