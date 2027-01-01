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

// Regression against the actual two directories (not only synthetic records).
import fs from 'node:fs/promises';
const strip = s => s.replace(/<[^>]*>/g, '').trim();
const tableRecords = source => source.split('\n').filter(line => /^\| \d+ \|/.test(line)).map(line => {
  const [rank,name,price,subscription,pack,link] = line.split('|').slice(1,-1).map(s=>s.trim());
  const plans = [...price.matchAll(/<strong class="compare-amount">([^<]*)<\/strong><span class="compare-flow">([^<]*)<\/span>/g)]
     .map(([,amount,period]) => ({amount,period}));
  return {rank: Number(rank), name: strip(name), priceText: strip(price), plans,
    priceNote: price.match(/<span class="compare-billing">([^<]*)<\/span>/)?.[1] ?? '',
    subscription: strip(subscription), pack: strip(pack), link};
});
let firstDirectory;
const expectedMain = 'flybit, XSUS, xxyun, 网际快车, cocoduck, 阿达西, 百变小樱, 冲上云霄, 龙猫云, 青云梯, 智联网络, Edge-X, 大哥云, 星岛梦, 随便云, u1s1, 影子云, GW云洞, 灯塔cloud, uuone, Runway, 加速啦, 锦云, TNT, 全球云, 无忧链接, 环球梯, 闪狐云, 闪电鼠, 灵猫网络, 极连云, 纵云梯, 梯子云（LadderCloud）, 速界, Lumo, 跨界云, 榴莲云, 暮光加速, 山水云, 光年梯, 神行加速, 云图高速, 秒秒云, 隐形人, Firefly, 梦想云, 二猫云, 一翻云, 寰宇云, superbiu, 浪网, 可信云, sogo云, 边缘节点, 掌中世界, 光速云'.split(', ');
const expectedFolded = '老头vpn, 迅达, 唯兔云, Danke, CyberGuard, 白羊星, 瞬云, ssone, 99吧, Aladdin, 好鸭云, xxai, 快狸'.split(', ');
const rowNames = source => [...source.matchAll(/^\| \d+ \| \[([^\]]+)\]/gm)].map(match => match[1]);
for (const file of ['src/README.md', 'src/vpnrecs/README.md']) {
  const source = await fs.readFile(file,'utf8');
  const records = tableRecords(source);
  const folded = source.match(/<details class="airport-other-entries" data-airport-other>([\s\S]*?)<\/details>/);
  assert.ok(folded, file + ' 其他入口必须为默认关闭的原生折叠区');
  const main = source.slice(0, folded.index);
  assert.deepEqual(rowNames(main), expectedMain, file + ' 主表排序');
  assert.deepEqual(rowNames(folded[1]), expectedFolded, file + ' 折叠资料');
  assert.equal(new Set([...rowNames(main), ...rowNames(folded[1])]).size, 69, file + ' 69条资料无遗漏或重复');
  assert.ok(source.includes('按本站推广合作表现调整，并非速度、质量或价格排名'), file + ' 商业排序披露');
  assert.ok(records.length > 0, file);
  assert.equal(records.filter(r=>matchesAirport(r,{})).length, records.length,file);
  assert.deepEqual(records.map(r=>r.rank), Array.from({length:records.length},(_,i)=>i+1),file);
  const result=records.filter(r=>matchesAirport(r,{plan:'monthly',budget:'15',flow:'100'}));
  const historical=records.filter(r=>/历史|限时记录|资料价|资料记录|折算|已停止|待核/.test(r.priceText));
  for (const row of historical) assert.equal(matchesAirport(row,{plan:'monthly',budget:'15',flow:'100'}),false,file+' '+row.name);
  if (firstDirectory) assert.deepEqual(records,firstDirectory,'两个汇总的行、套餐及购买入口需同步');
  else firstDirectory=records;
  console.log(file+': 全部 '+records.length+' 项；15元、100GB起 '+result.length+' 项，旧记录不纳入');
}
