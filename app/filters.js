// Filter and sort logic for Black Friday Beacon.
// Pure functions over the deal list: no DOM here, so the rules are easy to
// test and the render layer stays thin.

export const SIGNAL_RANK = { "new-low": 3, strong: 2, routine: 1 };

export function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

export function savedAmount(deal) {
  return Math.round((deal.usual - deal.sale) * 100) / 100;
}

// A "best deal" score: the verdict matters most, then the size of the cut,
// then the dollars saved. Used by the default sort.
export function dealScore(deal) {
  return SIGNAL_RANK[deal.signal] * 100 + discountPct(deal) + Math.min(savedAmount(deal) / 100, 9);
}

export function signalLabel(signal) {
  if (signal === "new-low") return "New low";
  if (signal === "strong") return "Strong deal";
  return "Routine sale";
}

export function applyFilters(deals, filters) {
  const query = (filters.query || "").trim().toLowerCase();
  return deals.filter((deal) => {
    if (filters.category && filters.category !== "all" && deal.category !== filters.category) return false;
    if (filters.store && filters.store !== "all" && deal.store !== filters.store) return false;
    if (filters.signal && filters.signal !== "all" && deal.signal !== filters.signal) return false;
    if (filters.minDiscount && discountPct(deal) < Number(filters.minDiscount)) return false;
    if (query) {
      const haystack = (deal.product + " " + deal.store + " " + deal.category).toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function applySort(deals, sortKey) {
  const list = deals.slice();
  if (sortKey === "discount") {
    list.sort((a, b) => discountPct(b) - discountPct(a) || dealScore(b) - dealScore(a));
  } else if (sortKey === "price-low") {
    list.sort((a, b) => a.sale - b.sale || dealScore(b) - dealScore(a));
  } else if (sortKey === "price-high") {
    list.sort((a, b) => b.sale - a.sale || dealScore(b) - dealScore(a));
  } else if (sortKey === "saved") {
    list.sort((a, b) => savedAmount(b) - savedAmount(a) || dealScore(b) - dealScore(a));
  } else {
    // "best" — best deals first.
    list.sort((a, b) => dealScore(b) - dealScore(a));
  }
  return list;
}

export function distinctValues(deals, field) {
  return Array.from(new Set(deals.map((deal) => deal[field]))).sort();
}

export function topPicks(deals, count) {
  return applySort(deals, "best").slice(0, count);
}
