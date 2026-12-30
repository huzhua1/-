'use strict';
const baseCategories = ['沙发', '休闲椅', '软床', '餐桌椅', '茶几', '其他'];
const state = { products: [], category: '', query: '', composing: false };
const $ = id => document.getElementById(id);
const search = $('search');
const dialog = $('detail');
let lastFocused;
let timer;

// Code-native, generic furniture illustrations. Real product photos take priority.
const shapes = {
  '沙发': '<path d="M24 53V37Q24 26 36 26H84Q96 26 96 37V53" fill="#d7c9b9" stroke="#aa9682" stroke-width="1.4"/><rect x="17" y="43" width="86" height="31" rx="8" fill="#bba38e"/><rect x="27" y="43" width="66" height="21" rx="4" fill="#e3d5c4"/><path d="M60 44V63M29 74V81M91 74V81" stroke="#8f7158" stroke-width="3" stroke-linecap="round"/>',
  '休闲椅': '<path d="M37 20Q27 23 31 38L39 61Q42 69 51 69H86Q93 65 90 58L72 28Q66 19 55 19Z" fill="#c5a78e" stroke="#a6866a" stroke-width="1.5"/><path d="M37 53H85L91 65H44Z" fill="#e2c8ac"/><path d="M40 69L31 81M84 69L96 81M26 83Q59 89 99 81" stroke="#8f7158" stroke-width="3" fill="none" stroke-linecap="round"/>',
  '软床': '<rect x="28" y="20" width="62" height="46" rx="9" fill="#c5b4a5"/><path d="M37 26V49M51 26V49M65 26V49M79 26V49" stroke="#b09c8b"/><path d="M20 51H100L107 71H13Z" fill="#e1d6c8" stroke="#bbab99"/><rect x="13" y="70" width="94" height="8" rx="3" fill="#b39b87"/><rect x="33" y="44" width="25" height="12" rx="4" fill="#fffaf2"/><rect x="62" y="44" width="25" height="12" rx="4" fill="#fffaf2"/><path d="M21 78V83M99 78V83" stroke="#816550" stroke-width="3"/>',
  '餐桌椅': '<path d="M24 45V76M18 61H32V76M96 45V76M88 61H102V76" fill="none" stroke="#9a7b5e" stroke-width="4" stroke-linecap="round"/><rect x="15" y="36" width="14" height="22" rx="3" fill="#ceb8a2"/><rect x="91" y="36" width="14" height="22" rx="3" fill="#ceb8a2"/><ellipse cx="60" cy="49" rx="43" ry="10" fill="#b68e6b"/><path d="M33 55L29 80M87 55L91 80" stroke="#987455" stroke-width="4" stroke-linecap="round"/><ellipse cx="60" cy="45" rx="43" ry="9" fill="#d2b18e"/>',
  '茶几': '<ellipse cx="60" cy="51" rx="42" ry="11" fill="#a47b59"/><path d="M29 54L25 75M91 54L95 75M55 60V78" fill="none" stroke="#8a684e" stroke-width="4" stroke-linecap="round"/><ellipse cx="60" cy="46" rx="42" ry="11" fill="#d5b499"/><ellipse cx="61" cy="45" rx="33" ry="6" fill="none" stroke="#b89375" stroke-width="1.2"/>',
  '其他': '<rect x="22" y="25" width="76" height="48" rx="4" fill="#bba58e"/><rect x="27" y="30" width="31" height="38" rx="2" fill="#dac9b3"/><rect x="62" y="30" width="31" height="38" rx="2" fill="#d2bda4"/><circle cx="52" cy="50" r="2" fill="#977558"/><circle cx="68" cy="50" r="2" fill="#977558"/><path d="M30 73V81M90 73V81" stroke="#82654e" stroke-width="3" stroke-linecap="round"/>'
};
function el(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}
function media(category, url, label, lazy = true, showPlaceholder = false) {
  const frame = el('div', 'media');
  const fallback = el('div', 'illustration');
  fallback.setAttribute('aria-hidden', 'true');
  const glyph = Object.prototype.hasOwnProperty.call(shapes, category) ? shapes[category] : shapes['其他'];
  fallback.innerHTML = '<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg"><ellipse cx="60" cy="84" rx="43" ry="3" fill="#e7e0d8"/>' + glyph + '</svg>';
  if (showPlaceholder) fallback.append(el('span', 'placeholder-label', '图片待上传'));
  frame.append(fallback);
  if (url) {
    const img = el('img');
    img.alt = label;
    img.loading = lazy ? 'lazy' : 'eager';
    img.decoding = 'async';
    img.addEventListener('load', () => { fallback.hidden = true; }, { once: true });
    img.addEventListener('error', () => { img.remove(); fallback.hidden = false; }, { once: true });
    img.src = url;
    frame.append(img);
  }
  return frame;
}
const clean = value => String(value ?? '').trim();
function normalize(raw) {
  return raw.filter(p => p && typeof p === 'object' && clean(p.title)).map(p => ({
    id: clean(p.id), title: clean(p.title), category: clean(p.category) || '其他',
    description: clean(p.description), specs: Array.isArray(p.specs) ? p.specs.map(clean).filter(Boolean) : [],
    image: clean(p.image)
  }));
}
function renderCategories() {
  const list = $('categories');
  const old = new Map([...list.children].map(button => [button.dataset.category, button]));
  const categories = [...new Set([...baseCategories, ...state.products.map(p => p.category)])];
  for (const category of categories) {
    let button = old.get(category);
    if (!button) {
      button = el('button', 'category');
      button.type = 'button';
      button.dataset.category = category;
      const cover = state.products.find(p => p.category === category && p.image);
      button.append(media(category, cover?.image, category, false), el('span', 'category-label', category));
      button.addEventListener('click', () => { state.category = category; render(); });
      list.append(button);
    }
    button.setAttribute('aria-pressed', String(state.category === category));
  }
  $('all').setAttribute('aria-pressed', String(!state.category));
}
function matches(p) {
  if (state.category && p.category !== state.category) return false;
  const words = state.query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const text = [p.id, p.title, p.category, p.description, ...p.specs].join(' ').toLocaleLowerCase();
  return words.every(word => text.includes(word));
}
function status(message, action, handler) {
  const box = $('status');
  box.replaceChildren(el('span', '', message));
  if (action) {
    const btn = el('button', '', action);
    btn.type = 'button'; btn.addEventListener('click', handler); box.append(btn);
  }
  box.hidden = false;
}
function resetFilters() {
  state.category = ''; state.query = ''; search.value = ''; render();
}
function render() {
  renderCategories();
  $('products-title').textContent = state.category || '全部产品';
  $('clear').hidden = !search.value;
  const products = state.products.filter(matches);
  $('count').textContent = products.length + ' 款';
  $('sample-note').hidden = !products.some(p => p.id.startsWith('DEMO-'));
  const grid = $('products');
  grid.replaceChildren();
  if (!state.products.length) { status('画册还没有产品，请稍后查看。'); return; }
  if (!products.length) { status('没有找到符合条件的产品。', '查看全部产品', resetFilters); return; }
  $('status').hidden = true;
  for (const product of products) {
    const card = el('button', 'product-card'); card.type = 'button';
    card.append(media(product.category, product.image, product.title, true, true));
    const copy = el('span', 'card-copy');
    const meta = el('span', 'card-meta');
    meta.append(el('span', '', product.category), el('span', '', '查看 ›'));
    copy.append(el('span', 'card-name', product.title), meta);
    card.append(copy);
    card.addEventListener('click', () => openDetail(product, card));
    grid.append(card);
  }
}
function openDetail(p, trigger) {
  lastFocused = trigger;
  const content = $('detail-content');
  const copy = el('div', 'detail-copy');
  const title = el('h2', '', p.title); title.id = 'detail-title';
  copy.append(el('p', 'detail-category', p.category), title);
  if (p.description) copy.append(el('p', 'description', p.description));
  if (p.specs.length) {
    copy.append(el('h3', 'spec-heading', '产品规格'));
    const specs = el('dl', 'specs');
    for (const spec of p.specs) {
      const i = spec.search(/[:：]/);
      const row = el('div', i < 0 ? 'spec-row full' : 'spec-row');
      if (i < 0) row.append(el('dd', '', spec));
      else row.append(el('dt', '', spec.slice(0, i).trim()), el('dd', '', spec.slice(i + 1).trim()));
      specs.append(row);
    }
    copy.append(specs);
  }
  content.replaceChildren(media(p.category, p.image, p.title, false, true), copy);
  dialog.showModal();
  document.body.classList.add('modal-open');
  $('close').focus();
}
function closeDetail() { if (dialog.open) dialog.close(); }
$('close').addEventListener('click', closeDetail);
dialog.addEventListener('click', event => { if (event.target === dialog) closeDetail(); });
dialog.addEventListener('close', () => {
  document.body.classList.remove('modal-open');
  if (lastFocused?.isConnected) lastFocused.focus();
});
function updateQuery() {
  clearTimeout(timer);
  if (!state.composing) timer = setTimeout(() => { state.query = search.value.trim(); render(); }, 120);
}
search.addEventListener('input', updateQuery);
search.addEventListener('compositionstart', () => { state.composing = true; clearTimeout(timer); });
search.addEventListener('compositionend', () => { state.composing = false; updateQuery(); });
$('clear').addEventListener('click', () => { clearTimeout(timer); search.value = ''; state.query = ''; render(); search.focus(); });
$('all').addEventListener('click', () => { state.category = ''; render(); });
async function load() {
  try {
    const response = await fetch('./data/products.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error('load failed');
    const data = await response.json();
    if (!Array.isArray(data.products)) throw new Error('invalid catalog');
    state.products = normalize(data.products);
    $('categories').replaceChildren();
    render();
  } catch {
    $('count').textContent = '';
    $('products').replaceChildren();
    status('产品加载失败，请检查网络后重试。', '重新加载', load);
  }
}
load();
