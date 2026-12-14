const dishes = [
  { id: 'burger', category: 'Бургеры', title: 'Классический бургер', description: 'Говядина, чеддер, овощи · 270 г', price: 390 },
  { id: 'pizza', category: 'Пицца', title: 'Пепперони', description: 'Пепперони, моцарелла · 30 см', price: 590 },
  { id: 'caesar', category: 'Салаты', title: 'Цезарь с курицей', description: 'Курица, салат, пармезан · 230 г', price: 340 },
  { id: 'fries', category: 'Закуски', title: 'Картофель фри', description: 'Хрустящий картофель · 130 г', price: 160 },
  { id: 'lemonade', category: 'Напитки', title: 'Лимонад с мятой', description: 'Лимон, мята, лёд · 350 мл', price: 180 },
  { id: 'cheesecake', category: 'Десерты', title: 'Чизкейк', description: 'Сливочный сыр, клубника · 140 г', price: 260 }
];
const paths = {
  cutlery: 'M4 3v6a3 3 0 0 0 6 0V3M7 3v18M19 3c-3 3-4 7-4 11h4m0-11v18',
  user: 'M20 21v-2a7 5 0 0 0-7-5h-2a7 5 0 0 0-7 5v2M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  cart: 'M2 3h3l3 13h12l2-9H6M10 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0m10 0a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  phone: 'M4 3h4l2 5-2 2c1 3 3 5 6 6l2-2 5 2v4c-9 3-20-9-17-17Z',
  burger: 'M4 10c0-7 16-7 16 0ZM4 14h16m-16 4h16',
  pizza: 'M3 6q9-6 18 0l-9 15Zm2 3q7-4 14 0',
  caesar: 'M3 12h18a9 8 0 0 1-18 0Zm9-1q0-8 7-7-1 7-7 7Zm-2 0Q4 10 4 6q6 0 6 5Z',
  fries: 'M4 10h16l-2 11H6Zm3 0V5m4 5V3m4 7V4m3 6V6',
  lemonade: 'M5 8h14l-2 13H7Zm8 0 2-5h4M6 13h12',
  cheesecake: 'M4 12l9-8 7 8v8H4Zm0 1h16M4 17h16'
};
function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}
const $ = selector => document.querySelector(selector);
document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
const quantities = {};
const storageKey = 'na-obed.cart.v1';
try {
  const saved = JSON.parse(localStorage.getItem(storageKey)) || {};
  for (const { id } of dishes) {
    if (Number.isSafeInteger(saved[id]) && saved[id] > 0) quantities[id] = saved[id];
  }
} catch { /* The cart also works in memory when storage is unavailable. */ }

let category = 'Все блюда';
const dialog = $('dialog');
const categories = [category, ...dishes.map(d => d.category)];
$('#filters').innerHTML = categories.map((name, i) => `<button class="filter" aria-pressed="${i === 0}">${i ? icon(dishes[i - 1].id) : ''}${name}</button>`).join('');
$('#filters').addEventListener('click', event => {
  const filter = event.target.closest('button');
  if (!filter) return;
  category = filter.textContent;
  for (const button of $('#filters').children) button.setAttribute('aria-pressed', button === filter);
  renderMenu();
});
function controls(dish) {
  const qty = quantities[dish.id] || 0;
  if (!qty) return `<button class="primary" data-id="${dish.id}" data-change="1" aria-label="В корзину — ${dish.title}">В корзину</button>`;
  return `<span class="stepper"><button data-id="${dish.id}" data-change="-1" aria-label="Убрать порцию — ${dish.title}">−</button><output>${qty}</output><button data-id="${dish.id}" data-change="1" aria-label="Добавить порцию — ${dish.title}">+</button></span>`;
}
function renderMenu() {
  const visible = dishes.filter(dish => category === categories[0] || dish.category === category);
  $('#menu').innerHTML = visible.map(d => `<article class="card">
    <img src="assets/${d.id}.jpg" alt="${d.title}" width="587" height="440">
    <div class="details"><h3>${d.title}</h3><p class="description">${d.description}</p>
    <div class="actions"><strong>${d.price} ₽</strong>${controls(d)}</div></div></article>`).join('');
  const count = Object.values(quantities).reduce((sum, qty) => sum + qty, 0);
  $('#count').textContent = count;
  $('#count').hidden = !count;
}
function renderCart() {
  const items = dishes.filter(d => quantities[d.id]);
  $('#dialog-title').textContent = 'Корзина';
  $('#dialog-body').innerHTML = items.length ? items.map(d => `<div class="cart-row"><div><strong>${d.title}</strong><small>${d.price} ₽ за порцию</small></div>${controls(d)}</div>`).join('') +
    `<p class="total">Итого <span>${items.reduce((sum, d) => sum + quantities[d.id] * d.price, 0)} ₽</span></p>` :
    '<p>Корзина пока пуста</p><button class="primary" data-close>Перейти в меню</button>';
}
document.addEventListener('click', event => {
  const button = event.target.closest('button[data-change]');
  if (!button) return;
  const { id, change } = button.dataset;
  quantities[id] = Math.max(0, (quantities[id] || 0) + Number(change));
  try { localStorage.setItem(storageKey, JSON.stringify(quantities)); } catch {}
  renderMenu();
  if (dialog.open) renderCart();
  const region = dialog.open ? dialog : $('#menu');
  const next = region.querySelector(`[data-id="${id}"][data-change="${change}"]`) || region.querySelector(`[data-id="${id}"]`) || dialog.querySelector('.close');
  next.focus({ preventScroll: true });
  $('#status').textContent = `${dishes.find(d => d.id === id).title}. Порций в корзине: ${quantities[id]}.`;
});
$('#cart').onclick = () => { renderCart(); dialog.showModal(); };
$('#login').onclick = () => {
  $('#dialog-title').textContent = 'Вход в аккаунт';
  $('#dialog-body').innerHTML = '<p>Вход по номеру телефона будет доступен после подключения сервиса авторизации.</p><button class="primary" data-close>Вернуться в меню</button>';
  dialog.showModal();
};
dialog.addEventListener('click', event => {
  if (event.target.closest('.close,[data-close]')) dialog.close();
});
renderMenu();
