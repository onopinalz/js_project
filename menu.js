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
    <a href="#/menu/${slug(d)}" tabindex="-1" aria-hidden="true"><img src="assets/${d.id}.jpg" alt="${d.title}" width="587" height="440"></a>
    <div class="details"><h3><a href="#/menu/${slug(d)}">${d.title}</a></h3><p class="description">${d.description}</p>
    <div class="actions"><strong>${d.price} ₽</strong>${controls(d)}</div></div></article>`).join('');
  const count = Object.values(quantities).reduce((sum, qty) => sum + qty, 0);
  $('#count').textContent = count;
  $('#count').hidden = !count;
}

const page = $('#page');
const slug = d => d.id === 'burger' ? 'classic-burger' : d.id;
const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem('na-obed.' + key)) ?? fallback; }
  catch { return fallback; }
};
const save = (key, value) => {
  try { localStorage.setItem('na-obed.' + key, JSON.stringify(value)); } catch {}
};
const accounts = read('accounts', {});
let phone = read('session', '');
const currentUser = () => accounts[phone];
const escapeHtml = text => String(text).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const money = value => value.toLocaleString('ru-RU') + ' ₽';
const cartItems = () => dishes.filter(d => quantities[d.id]);
const total = () => cartItems().reduce((sum, d) => sum + d.price * quantities[d.id], 0);
const route = () => location.hash.slice(1).split('?')[0] || '/';
const back = (path, label) => `<a class="back" href="#${path}">←  ${label}</a>`;
const link = (path, label) => `<a class="primary wide" href="#${path}">${label}</a>`;
let portions = 1;
const descriptions = [
  'Сочная котлета из говядины, чеддер, свежие овощи и фирменный соус в булочке с кунжутом.',
  'Пицца с пепперони и расплавленной моцареллой.', 'Курица, хрустящий салат и пармезан.',
  'Хрустящий золотистый картофель фри.', 'Освежающий лимонад с мятой и льдом.', 'Сливочный чизкейк с клубникой.'
];
function detail(d) {
  const size = d.description.split(' · ')[1];
  return back('/', 'Назад в меню') + `<article class="dish"><img src="assets/${d.id}.jpg" alt="${d.title}">
    <div><h1>${d.title}</h1><p>${descriptions[dishes.indexOf(d)]}</p><p>${d.id === 'pizza' ? 'Диаметр' : d.id === 'lemonade' ? 'Объём' : 'Вес порции'} · ${size}</p>
    <h2>${money(d.price)}</h2><div class="buy"><span class="stepper"><button data-portion="-1" aria-label="Уменьшить количество">−</button><output>${portions}</output><button data-portion="1" aria-label="Увеличить количество">+</button></span>
    <button class="primary" data-add="${d.id}">В корзину · ${money(d.price * portions)}  ${icon('cart')}</button></div></div></article>`;
}
const emptyCart = () => `<section class="panel"><p>Корзина пока пуста</p>${link('/', 'Перейти в меню')}</section>`;
function cart() {
  const items = cartItems();
  return '<h1>Корзина</h1>' + (items.length ? `<div class="panel rows">${items.map(d => `<div class="line">
    <img src="assets/${d.id}.jpg" alt=""><div><a href="#/menu/${slug(d)}"><strong>${d.title}</strong></a><small>${money(d.price)} за порцию</small></div>
    ${controls(d)}<b>${money(d.price * quantities[d.id])}</b><button data-remove="${d.id}" aria-label="Удалить — ${d.title}">×</button></div>`).join('')}</div>
    <section class="panel"><div class="total">Итого <span>${money(total())}</span></div>${link('/checkout','Оформить заказ  →')}</section>` : emptyCart());
}
function field(name, label, type, placeholder, extra = '') {
  return `<label class="field">${label}<input name="${name}" type="${type}" placeholder="${placeholder}" aria-describedby="error-${name}" ${extra}><small class="error" id="error-${name}"></small></label>`;
}
function checkout() {
  const heading = back('/cart','В корзину') + '<h1>Оформление заказа</h1>';
  if (!cartItems().length) return heading + emptyCart();
  if (!currentUser()) return heading + `<section class="panel"><p>Войдите или зарегистрируйтесь, чтобы оформить заказ</p>${link('/login?next=checkout','Войти или зарегистрироваться')}</section>`;
  return heading + `<form class="panel" id="checkout-form" novalidate>
    <p class="notice">Получатель · ${escapeHtml(currentUser().name)}, +${phone}</p>
    ${field('address','Адрес доставки','text','ул. Ленина, 10, кв. 8','autocomplete="street-address" maxlength="250" required')}
    <label class="field">Комментарий для курьера<textarea name="comment" placeholder="Например, код домофона" maxlength="500"></textarea></label>
    <fieldset><legend>Способ оплаты</legend><label><input type="radio" name="payment" value="card" checked> Картой</label> <label><input type="radio" name="payment" value="cash"> Наличными курьеру</label></fieldset>
    <div class="total">Итого <span>${money(total())}</span></div><button class="primary wide" id="confirm">Оплатить ${money(total())}</button>
    <small class="demo">Демо-заказ. Деньги не списываются, доставка не оформляется.</small></form>`;
}
const returnToCheckout = () => location.hash.endsWith('?next=checkout');
function auth(register) {
  const suffix = returnToCheckout() ? '?next=checkout' : '';
  return `<form class="panel auth" id="auth-form" novalidate><h1>${register ? 'Регистрация' : 'Вход в аккаунт'}</h1>
    <div class="tabs"><a href="#/login${suffix}" class="${register ? '' : 'selected'}">Вход</a><a href="#/register${suffix}" class="${register ? 'selected' : ''}">Регистрация</a></div>
    ${register ? field('name','ФИО','text','Анна Орлова','autocomplete="name" maxlength="100" required') : '<p class="hint">Введите номер телефона, указанный при регистрации.</p>'}
    ${field('phone','Номер телефона','tel','+7 (___) ___-__-__','autocomplete="tel" required')}
    ${register ? field('birth','Дата рождения','date','','autocomplete="bday" required') : ''}
    <button class="primary wide">${register ? 'Зарегистрироваться' : 'Продолжить'}</button>
    <small class="demo">Демо-профиль хранится в этом браузере. Можно использовать вымышленные данные.</small></form>`;
}
function profile(history) {
  const user = currentUser();
  const orders = user.orders;
  const active = orders.filter(order => !delivered(order));
  const list = history ? orders : active;
  return (history ? back('/account','В личный кабинет') : '') + `<h1>${history ? 'История заказов' : 'Личный кабинет'}</h1>
    <div class="panel profile"><span class="brand-icon">${icon('user')}</span><div><strong>${escapeHtml(user.name)}</strong><small>+${phone}</small></div>
    ${history ? '' : '<button id="logout" class="outline">Выйти</button>'}</div>
    ${history ? '' : '<h2>Текущий заказ</h2>'}${list.length ? list.map(orderCard).join('') : `<p class="panel">${history ? 'История заказов пока пуста' : 'У вас нет текущих заказов'}</p>`}
    ${history ? '' : '<a class="outline" href="#/account/orders">История заказов  →</a>'}`;
}
const delivered = order => Date.now() - order.time >= 30 * 60 * 1000;
function orderCard(order) {
  const done = delivered(order);
  const minutes = Math.max(1, Math.ceil(30 - (Date.now() - order.time) / 60000));
  return `<article class="panel order"><div class="actions"><strong>Заказ № ${order.number} <small>· ${new Date(order.time).toLocaleDateString('ru-RU')}</small></strong><span class="badge">${done ? 'Доставлен' : 'В пути'}</span></div>
    ${done ? '' : `<p class="notice">◷  Курьер приедет через ${Math.max(1,minutes-10)}–${minutes} минут</p>`}
    <p>${order.items.map(item => `${dishes.find(d => d.id === item.id).title} × ${item.qty}`).join(', ')}</p>
    <small>${escapeHtml(order.address)}</small><div class="actions"><small>${order.payment === 'cash' ? 'Наличными курьеру' : 'Демо-оплата картой'}</small><b>${money(order.total)}</b></div></article>`;
}
function render() {
  const path = route();
  const dish = dishes.find(d => '/menu/' + slug(d) === path);
  const accountPage = ['/account','/account/orders'].includes(path);
  const authPage = ['/login','/register'].includes(path);
  const home = !(dish || accountPage || authPage || ['/checkout','/cart'].includes(path));
  $('#home').hidden = !home;
  page.hidden = home;
  page.className = 'wrap ' + (dish ? 'detail-page' : authPage ? 'auth-page' : 'narrow');
  $('#account-label').textContent = currentUser() ? 'Личный кабинет' : 'Войти';
  $('#login').href = currentUser() ? '#/account' : '#/login';
  const active = accountPage || authPage ? $('#login') : home || dish ? $('nav a') : $('#cart');
  document.querySelectorAll('nav a').forEach(a => {
    a.classList.toggle('active', a === active);
    if (a === active) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  });
  renderMenu();
  if (accountPage && !currentUser()) { location.replace('#/login'); return; }
  if (authPage && currentUser()) { location.replace(returnToCheckout() ? '#/checkout' : '#/account'); return; }
  if (dish) page.innerHTML = detail(dish);
  else if (path === '/cart') page.innerHTML = cart();
  else if (path === '/checkout') page.innerHTML = checkout();
  else if (authPage) page.innerHTML = auth(path === '/register');
  else if (accountPage) page.innerHTML = profile(path.endsWith('/orders'));
  document.title = (home ? 'Меню' : page.querySelector('h1').textContent) + ' — На обед';
}
function changeCart(id, delta) {
  quantities[id] = Math.max(0, (quantities[id] || 0) + delta);
  try { localStorage.setItem(storageKey, JSON.stringify(quantities)); } catch {}
  $('#status').textContent = `${dishes.find(d => d.id === id).title}. Порций в корзине: ${quantities[id]}.`;
}
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const {id, change, portion, remove, add} = button.dataset;
  if (change) changeCart(id, Number(change));
  else if (remove) changeCart(remove, -quantities[remove]);
  else if (portion) portions = Math.max(1, portions + Number(portion));
  else if (add) { changeCart(add, portions); location.hash = '/cart'; return; }
  else if (button.id === 'logout') { phone = ''; save('session',''); location.hash = '/'; return; }
  else return;
  render();
  const region = $('#home').hidden ? page : $('#home');
  const next = portion ? region.querySelector(`[data-portion="${portion}"]`) : region.querySelector(`[data-id="${id}"][data-change="${change}"]`) || region.querySelector(`[data-id="${id}"]`) || region.querySelector('.wide');
  next?.focus({preventScroll:true});
});
page.addEventListener('change', event => {
  if (event.target.name === 'payment') $('#confirm').textContent = event.target.value === 'cash' ? 'Подтвердить заказ' : 'Оплатить ' + money(total());
});
function error(form, key, message) {
  form.querySelector('#error-' + key).textContent = message;
  const input = form.elements[key];
  input.setAttribute('aria-invalid','true');
  input.focus();
}
page.addEventListener('input', event => {
  const input = event.target;
  const hint = document.getElementById('error-' + input.name);
  if (hint) { hint.textContent = ''; input.removeAttribute('aria-invalid'); }
});
page.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.target;
  const data = Object.fromEntries(new FormData(form));
  if (form.id === 'auth-form') {
    const register = route() === '/register';
    if (register && !data.name.trim()) return error(form,'name','Введите имя получателя');
    const number = data.phone.replace(/[\s()+-]/g,'').replace(/^8(?=\d{10}$)/,'7');
    if (!/^7\d{10}$/.test(number)) return error(form,'phone','Введите номер телефона в формате +7 (900) 000-00-00');
    if (register) {
      if (!data.birth || new Date(data.birth) > new Date()) return error(form,'birth','Введите корректную дату рождения');
      if (accounts[number]) return error(form,'phone','Этот номер уже зарегистрирован. Выберите «Вход».');
      accounts[number] = {name:data.name.trim(), birth:data.birth, orders:[]};
      save('accounts', accounts);
    } else if (!accounts[number]) return error(form,'phone','Профиль не найден. Зарегистрируйтесь в этом браузере.');
    phone = number;
    save('session', phone);
    location.hash = returnToCheckout() ? '/checkout' : '/account';
  } else if (form.id === 'checkout-form') {
    if (!currentUser() || !cartItems().length) { render(); return; }
    if (!data.address.trim()) return error(form,'address','Введите адрес доставки');
    const orders = currentUser().orders;
    orders.unshift({number:(orders[0]?.number || 1000) + 1, time:Date.now(), address:data.address.trim(), comment:data.comment.trim(), payment:data.payment, total:total(), items:cartItems().map(d => ({id:d.id,qty:quantities[d.id]}))});
    save('accounts',accounts);
    for (const d of cartItems()) changeCart(d.id, -quantities[d.id]);
    location.hash = '/account';
  }
});
window.addEventListener('hashchange', () => { portions = 1; render(); window.scrollTo(0,0); });
render();
