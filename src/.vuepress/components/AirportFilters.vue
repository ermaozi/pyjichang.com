<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { supportsMonthlyFilters, matchesAirport } from "./airport-filter.mjs";
const root = ref(null);
const ready = ref(false);
const search = ref("");
const plan = ref("all");
const budget = ref("");
const flow = ref("");
const universal = ref("all");
const count = ref(0);
const total = ref(0);
const otherCount = ref(0);
const otherTotal = ref(0);
let entries = [];
function reset() {
  search.value = ""; plan.value = "all"; budget.value = ""; flow.value = ""; universal.value = "all";
}
function apply() {
  let n = 0;
  let other = 0;
  for (const { row, record, isOther } of entries) {
    const visible = matchesAirport(record, { search: search.value, plan: plan.value, budget: budget.value, flow: flow.value, universal: universal.value });
    row.hidden = !visible;
    if (visible) {
      if (isOther) other++;
      else n++;
    }
  }
  count.value = n;
  otherCount.value = other;
}
onMounted(async () => {
  await nextTick();
  const directory = root.value?.closest("[data-airport-directory]");
  const rows = Array.from(directory?.querySelectorAll(".airport-table table") ?? [])
    .flatMap(table => Array.from(table.tBodies[0]?.rows ?? []));
  entries = rows.map(row => {
    const [sequence, name, price, subscription, pack] = Array.from(row.cells);
    const plans = [...price.querySelectorAll(".compare-amount")].map(amount => ({
      amount: amount.textContent, period: amount.nextElementSibling?.textContent ?? ""
    }));
    const priceNote = price.querySelector(".compare-billing")?.textContent ?? "";
    return { row, isOther: Boolean(row.closest("[data-airport-other]")), record: { name: name.textContent, priceText: price.textContent, plans,
      priceNote, subscription: subscription.textContent.trim(), pack: pack.textContent.trim() } };
  });
  total.value = entries.filter(entry => !entry.isOther).length;
  otherTotal.value = entries.length - total.value;
  if (entries.length) { ready.value = true; apply(); }
});
watch([search, plan, budget, flow, universal], apply);
onBeforeUnmount(() => { for (const { row } of entries) row.hidden = false; });
</script>

<template>
  <div ref="root" class="airport-filters">
    <form v-if="ready" @submit.prevent="apply">
      <div class="airport-filter-fields">
        <label class="filter-search"><span>找机场</span><input v-model="search" type="search" placeholder="搜索名称" autocomplete="off"></label>
        <label><span>付款方式</span><select v-model="plan" @change="!supportsMonthlyFilters(plan) && (budget = '', flow = '')">
          <option value="all">全部</option><option value="monthly">月付 / 30天</option><option value="annual">含年付档</option><option value="pack">不限时流量包</option>
        </select></label>
        <label><span>月付预算</span><select v-model="budget" :disabled="!supportsMonthlyFilters(plan)"><option value="">不限</option><option value="10">10元以内</option><option value="15">15元以内</option><option value="20">20元以内</option><option value="30">30元以内</option></select></label>
        <label><span>每月流量</span><select v-model="flow" :disabled="!supportsMonthlyFilters(plan)"><option value="">不限</option><option value="100">100GB起</option><option value="150">150GB起</option><option value="300">300GB起</option></select></label>
        <label><span>通用订阅</span><select v-model="universal"><option value="all">不限</option><option value="yes">支持</option><option value="no">不支持</option></select></label>
      </div>
      <div class="airport-filter-footer"><span role="status" aria-live="polite">主表 {{ count }} / {{ total }} 项<span v-if="otherTotal"> · 折叠资料 {{ otherCount }} / {{ otherTotal }} 项（下方展开）</span> · 预算按实付月费筛选</span><button type="button" @click="reset">清空筛选</button></div>
      <p v-if="count === 0 && otherCount === 0" class="airport-empty">没有匹配的资料，试试放宽预算或流量条件。</p>
    </form>
  </div>
</template>
