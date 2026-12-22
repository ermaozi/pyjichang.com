// Only classify explicit payment periods; never infer monthly billing from annual flow.
export function supportsMonthlyFilters(plan) { return plan === "all" || plan === "monthly"; }
export function monthlyPlans(record) {
  const notes = (record.priceText + " " + record.priceNote).replace(/\s+/g, "");
  if (/历史|限时记录|资料价|资料记录|折算|已停止|待核/.test(notes)) return [];
  return (record.plans ?? []).flatMap(({ amount, period }) => {
    const price = Number(amount.replace(/\s|元/g, ""));
    const p = period.replace(/\s+/g, "");
    if (!Number.isFinite(price) || price <= 0 || /年|季|半年|不限时|一次性/.test(p)) return [];
    const data = p.match(/^(\d+(?:\.\d+)?)G(?:iB|B)?(?:\/月|\/30天|[（(]月付[）)])$/i);
    if (!data && !/^\/月(?:起)?$/.test(p)) return [];
    return [{ price, flow: data ? Number(data[1]) : null }];
  });
}
export function matchesAirport(record, filters) {
  const {search="", plan="all", budget="", flow="", universal="all"} = filters;
  if (search && !record.name.toLowerCase().includes(search.trim().toLowerCase())) return false;
  if (universal === "yes" && record.subscription !== "是") return false;
  if (universal === "no" && record.subscription !== "否") return false;
  if (plan === "pack") return record.pack === "有";
  if (plan === "annual") return record.plans.some(p => /年付|\/年/.test(p.period)) || /年付/.test(record.priceNote);
  if (plan === "monthly" || budget !== "" || flow !== "") {
    return monthlyPlans(record).some(p => (budget === "" || p.price <= Number(budget)) && (flow === "" || p.flow !== null && p.flow >= Number(flow)));
  }
  return true;
}
