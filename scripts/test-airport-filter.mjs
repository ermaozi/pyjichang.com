import assert from 'node:assert/strict';
import { monthlyPlans, matchesAirport } from '../src/.vuepress/components/airport-filter.mjs';
const make = (plans, priceNote='', pack='有',subscription='是')=>({name:'样例',priceText:plans.map(p=>p.amount+p.period).join(' ')+priceNote,plans,priceNote,pack,subscription});
const m=(amount,period)=>({amount,period});
assert.deepEqual(monthlyPlans(make([m('85元','/年，45GB/月'),m('25元','150GB/月')],'含年付档')),[{price:25,flow:150}]);
for(const [amt,period,note] of [['8元','60G/月(年付)','年付折算'],['12.92元','100GB/月','历史折扣'],['5元','80G/30天','历史记录'],['30元','/季，60GB/月',''],['6.8元','20GB(不限时)',''],['29元','/月150GiB/月（资料价）','含年付档']]) {
  assert.deepEqual(monthlyPlans(make([m(amt,period)],note)),[]);
}
const row=make([m('9.99元','100GB/月')]);
assert.equal(matchesAirport(row,{budget:'10',flow:'100'}),true);
assert.equal(matchesAirport(row,{budget:'10',flow:'150'}),false);
assert.equal(matchesAirport(row,{budget:'9'}),false);
assert.equal(matchesAirport(row,{search:'样例',plan:'pack'}),true);
assert.equal(matchesAirport(row,{search:'不存在'}),false);
assert.equal(matchesAirport(make([m('22.8元','/月起')]),{flow:'100'}),false);
assert.equal(matchesAirport(make([m('22.8元','/月起')]),{budget:'30'}),true);
assert.equal(matchesAirport(make([m('9元','45GB/月')],'','未确认'),{plan:'pack'}),false);
assert.equal(matchesAirport(make([m('15元','100GB/月')],'','有','否'),{universal:'yes'}),false);
console.log('16项筛选回归通过');
