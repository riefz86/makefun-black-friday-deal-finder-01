// Rendering and wiring for Black Friday Beacon.
// Reads the filters from the page (and from the URL, so a filtered view can
// be shared), renders the deal cards, and keeps the counts in sync.

import { DEALS, CHECKED_DAY, SALE_WINDOW } from "./deals.js";
import {
  discountPct,
  savedAmount,
  signalLabel,
  applyFilters,
  applySort,
  distinctValues,
  topPicks,
} from "./filters.js";

const $ = (id) => document.getElementById(id);

function money(value) {
  return "$" + value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function readFiltersFromPage() {
  return {
    query: $("search").value,
    category: $("category").value,
    store: $("store").value,
    signal: $("signal").value,
    minDiscount: $("min-discount").value,
    sort: $("sort").value,
  };
}

// Shareable views: ?q=airpods&cat=Audio&store=Amazon&signal=new-low&off=40&sort=discount
function readFiltersFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return {
    query: params.get("q") || "",
    category: params.get("cat") || "all",
    store: params.get("store") || "all",
    signal: params.get("signal") || "all",
    minDiscount: params.get("off") || "0",
    sort: params.get("sort") || "best",
  };
}

function fillSelect(select, values, allLabel) {
  values.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  });
  void allLabel;
}

function dealCard(deal) {
  const pct = discountPct(deal);
  const card = document.createElement("article");
  card.className = "deal-card signal-" + deal.signal;

  const top = document.createElement("div");
  top.className = "deal-top";

  const cat = document.createElement("span");
  cat.className = "chip chip-cat";
  cat.textContent = deal.category;
  top.appendChild(cat);

  const store = document.createElement("span");
  store.className = "chip chip-store";
  store.textContent = deal.store;
  top.appendChild(store);

  const badge = document.createElement("span");
  badge.className = "chip chip-discount";
  badge.textContent = "-" + pct + "%";
  top.appendChild(badge);
  card.appendChild(top);

  const name = document.createElement("h3");
  name.className = "deal-name";
  name.textContent = deal.product;
  card.appendChild(name);

  const prices = document.createElement("div");
  prices.className = "deal-prices";
  const sale = document.createElement("span");
  sale.className = "price-sale";
  sale.textContent = money(deal.sale);
  prices.appendChild(sale);
  const usual = document.createElement("span");
  usual.className = "price-usual";
  usual.textContent = money(deal.usual);
  prices.appendChild(usual);
  const saved = document.createElement("span");
  saved.className = "price-saved";
  saved.textContent = "Save " + money(savedAmount(deal));
  prices.appendChild(saved);
  card.appendChild(prices);

  const verdict = document.createElement("p");
  verdict.className = "deal-verdict";
  const verdictTag = document.createElement("strong");
  verdictTag.textContent = signalLabel(deal.signal) + ": ";
  verdict.appendChild(verdictTag);
  verdict.appendChild(document.createTextNode(deal.evidence));
  card.appendChild(verdict);

  if (deal.note) {
    const note = document.createElement("p");
    note.className = "deal-note";
    note.textContent = deal.note;
    card.appendChild(note);
  }

  const meta = document.createElement("p");
  meta.className = "deal-meta";
  meta.textContent = "Checked " + deal.checked + " · " + deal.source;
  card.appendChild(meta);

  const link = document.createElement("a");
  link.className = "deal-link";
  link.href = deal.url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "View at " + deal.store + " \u2197";
  card.appendChild(link);

  return card;
}

function renderTopPicks() {
  const picks = topPicks(DEALS, 3);
  const list = $("top-picks");
  list.textContent = "";
  picks.forEach((deal, index) => {
    const item = document.createElement("li");
    const rank = document.createElement("span");
    rank.className = "pick-rank";
    rank.textContent = "#" + (index + 1);
    item.appendChild(rank);
    const name = document.createElement("span");
    name.className = "pick-name";
    name.textContent = deal.product;
    item.appendChild(name);
    const price = document.createElement("span");
    price.className = "pick-price";
    price.textContent = money(deal.sale) + " · -" + discountPct(deal) + "% · " + deal.store;
    item.appendChild(price);
    list.appendChild(item);
  });
}

function renderStats(filtered) {
  const best = Math.max.apply(null, DEALS.map(discountPct));
  $("stat-count").textContent = String(DEALS.length);
  $("stat-best").textContent = "-" + best + "%";
  $("stat-stores").textContent = String(distinctValues(DEALS, "store").length);
  $("result-count").textContent =
    filtered.length === DEALS.length
      ? "Showing all " + filtered.length + " deals"
      : "Showing " + filtered.length + " of " + DEALS.length + " deals";
}

function render() {
  const filters = readFiltersFromPage();
  const filtered = applySort(applyFilters(DEALS, filters), filters.sort);
  const grid = $("deal-grid");
  grid.textContent = "";
  if (filtered.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "No deals match those filters. Try clearing the search or lowering the minimum discount.";
    grid.appendChild(empty);
  } else {
    filtered.forEach((deal) => grid.appendChild(dealCard(deal)));
  }
  renderStats(filtered);
}

function init() {
  $("checked-day").textContent = CHECKED_DAY;
  $("sale-window").textContent = SALE_WINDOW;
  fillSelect($("category"), distinctValues(DEALS, "category"));
  fillSelect($("store"), distinctValues(DEALS, "store"));

  const fromUrl = readFiltersFromUrl();
  $("search").value = fromUrl.query;
  $("category").value = fromUrl.category;
  $("store").value = fromUrl.store;
  $("signal").value = fromUrl.signal;
  $("min-discount").value = fromUrl.minDiscount;
  $("sort").value = fromUrl.sort;

  ["search", "category", "store", "signal", "min-discount", "sort"].forEach((id) => {
    $(id).addEventListener("input", render);
    $(id).addEventListener("change", render);
  });
  $("clear-filters").addEventListener("click", () => {
    $("search").value = "";
    $("category").value = "all";
    $("store").value = "all";
    $("signal").value = "all";
    $("min-discount").value = "0";
    $("sort").value = "best";
    render();
  });

  renderTopPicks();
  render();
}

document.addEventListener("DOMContentLoaded", init);
