/* ============ ДАННЫЕ МЕНЮ ============ */
const CATEGORIES = [
  { id: "hit",     name: "★ Хиты" },
  { id: "all",     name: "Всё меню" },
  { id: "soup",    name: "Первые блюда", c1: "#b4472c", c2: "#f3dcd2" },
  { id: "main",    name: "Вторые блюда", c1: "#1f5a40", c2: "#d7e8de" },
  { id: "grill",   name: "Шашлыки",      c1: "#8f2f1f", c2: "#f1d6cf" },
  { id: "salad",   name: "Салаты",       c1: "#4f7a2e", c2: "#e2edd6" },
  { id: "bakery",  name: "Выпечка",      c1: "#8a5a2b", c2: "#efe1cf" },
  { id: "dessert", name: "Десерты",      c1: "#9a3d63", c2: "#f2dbe5" },
  { id: "drinks",  name: "Напитки",      c1: "#2d5f7a", c2: "#d8e7ef" },
];

const MENU = [
  // Первые блюда
  { cat: "soup", name: "Шурпа с говядиной", price: 380 },
  { cat: "soup", name: "Шурпа с бараниной", price: 380, hit: true },
  { cat: "soup", name: "Нохат шурпа", price: 350, note: "с нутом" },
  { cat: "soup", name: "Мясо по-казахски", price: 320 },
  { cat: "soup", name: "Мастава", price: 300, note: "рисовый суп" },
  { cat: "soup", name: "Чучвара", price: 320, note: "суп с пельменями" },
  { cat: "soup", name: "Куза димлама", price: 550, note: "в глиняном горшочке" },
  { cat: "soup", name: "Куза шурпа", price: 420, note: "в глиняном горшочке" },
  { cat: "soup", name: "Домашний лагман", price: 320 },
  // Вторые блюда
  { cat: "main", name: "Плов ташкентский", price: 400, hit: true },
  { cat: "main", name: "Плов девзира", price: 380 },
  { cat: "main", name: "Лагман айрим сай", price: 400, hit: true },
  { cat: "main", name: "Жареный лагман", price: 400 },
  { cat: "main", name: "Уйгурский лагман", price: 380 },
  { cat: "main", name: "Манты из говядины, 10 шт", price: 380, hit: true },
  { cat: "main", name: "Жареные манты", price: 400 },
  { cat: "main", name: "Урама", price: 380 },
  { cat: "main", name: "Жаркое курица", price: 380 },
  { cat: "main", name: "Жаркое баранина", price: 550 },
  { cat: "main", name: "Жаркое говядина", price: 550 },
  { cat: "main", name: "Жаровня из баранины", price: 600, hit: true },
  { cat: "main", name: "Баранина с овощами", price: 600 },
  { cat: "main", name: "Лангет", price: 600, note: "говядина с картофелем фри" },
  { cat: "main", name: "Аччык-гошт", price: 550, note: "острая говядина" },
  { cat: "main", name: "Казан кебаб", price: 630 },
  { cat: "main", name: "Бифштекс", price: 380 },
  { cat: "main", name: "Гуляш", price: 380 },
  { cat: "main", name: "Ган-фан", price: 320, note: "рис с жареным мясом и овощами" },
  // Шашлыки
  { cat: "grill", name: "Шашлык из баранины", price: 350 },
  { cat: "grill", name: "Шашлык из говядины", price: 350 },
  { cat: "grill", name: "Корейка из баранины", price: 650, hit: true },
  { cat: "grill", name: "Шашлык из печени", price: 220 },
  { cat: "grill", name: "Крылышки", price: 230 },
  { cat: "grill", name: "Люля-кебаб", price: 220, hit: true },
  // Салаты
  { cat: "salad", name: "Цезарь с курицей", price: 300 },
  { cat: "salad", name: "Нежность", price: 300 },
  { cat: "salad", name: "Оливье", price: 300 },
  { cat: "salad", name: "Азия", price: 300 },
  { cat: "salad", name: "Мясной острый", price: 350 },
  { cat: "salad", name: "Овощная грядка", price: 370 },
  { cat: "salad", name: "Греческий", price: 300 },
  { cat: "salad", name: "Гнездо кукушки", price: 300 },
  { cat: "salad", name: "Солёный ассорти", price: 150 },
  { cat: "salad", name: "Шакараб", price: 150 },
  { cat: "salad", name: "Сузьма", price: 150 },
  { cat: "salad", name: "Ачик-чучук", price: 150 },
  // Выпечка
  { cat: "bakery", name: "Самса", price: 130, hit: true },
  { cat: "bakery", name: "Лепёшка", price: 60, note: "из тандыра" },
  { cat: "bakery", name: "Лепёшка (курдюк)", price: 100 },
  // Десерты
  { cat: "dessert", name: "Чизкейк", price: 150 },
  { cat: "dessert", name: "Чизкейк шоколадный", price: 150 },
  { cat: "dessert", name: "Торт", price: 150 },
  { cat: "dessert", name: "Пахлава", price: 200, hit: true },
  // Напитки
  { cat: "drinks", name: "Лимон чай", price: 150 },
  { cat: "drinks", name: "Чабрец чай", price: 100, hit: true },
  { cat: "drinks", name: "Навот чай", price: 100 },
  { cat: "drinks", name: "Чёрный чай", price: 60 },
  { cat: "drinks", name: "Зелёный чай", price: 60 },
  { cat: "drinks", name: "Ар кола 1,5 л", price: 250 },
  { cat: "drinks", name: "Ар кола 1 л", price: 200 },
  { cat: "drinks", name: "Ар кола 0,5 л", price: 100 },
  { cat: "drinks", name: "Махито, Флеш, Нитрикс, Горилла, Роял", price: 100 },
  { cat: "drinks", name: "Адреналин Раш", price: 150 },
  { cat: "drinks", name: "Флавис 0,5 л", price: 120 },
  { cat: "drinks", name: "Флавис 1 л", price: 200 },
  { cat: "drinks", name: "Вода «Жалал-Абад»", price: 150 },
  { cat: "drinks", name: "Компот", price: 200 },
  { cat: "drinks", name: "Тан Шоро", price: 250 },
  { cat: "drinks", name: "Максым Шоро", price: 250 },
  { cat: "drinks", name: "Курут Бакай / Чий", price: 280 },
  { cat: "drinks", name: "Султан чай", price: 150 },
].map((d, i) => ({ ...d, id: i }));

// Фото блюд из онлайн-меню чайханы (img/menu/*.jpg)
const DISH_IMG = {
  "Шурпа с бараниной": "soups-01c", "Шурпа с говядиной": "soups-02c", "Нохат шурпа": "soups-03c",
  "Мастава": "soups-04c", "Мясо по-казахски": "soups-05c", "Чучвара": "soups-06c",
  "Куза шурпа": "soups-07c", "Куза димлама": "soups-08c", "Домашний лагман": "soups-09c",
  "Жареный лагман": "mains-01c", "Лагман айрим сай": "mains-02c", "Уйгурский лагман": "mains-03c",
  "Урама": "mains-04c", "Жареные манты": "mains-05c", "Манты из говядины, 10 шт": "mains-06c",
  "Жаркое курица": "mains-07c", "Жаркое баранина": "mains-08c", "Жаркое говядина": "mains-09c",
  "Жаровня из баранины": "mains-10c", "Баранина с овощами": "mains-11c",
  "Плов ташкентский": "mains-12c", "Плов девзира": "mains-13c",
  "Лангет": "mains-14c", "Аччык-гошт": "mains-15c", "Казан кебаб": "mains-16c",
  "Бифштекс": "mains-17c", "Гуляш": "mains-18c", "Ган-фан": "mains-19c",
  "Шашлык из баранины": "grill-01c", "Шашлык из говядины": "grill-02c", "Корейка из баранины": "grill-03c",
  "Шашлык из печени": "grill-04c", "Крылышки": "grill-05c", "Люля-кебаб": "grill-06c",
  "Мясной острый": "salads-01c", "Овощная грядка": "salads-02c", "Азия": "salads-03c",
  "Нежность": "salads-04c", "Цезарь с курицей": "salads-05c", "Оливье": "salads-06c",
  "Гнездо кукушки": "salads-07c", "Греческий": "salads-08c", "Солёный ассорти": "salads-09c",
  "Ачик-чучук": "salads-10c", "Шакараб": "salads-11c", "Сузьма": "salads-12c",
  "Чизкейк": "dessert-01c", "Чизкейк шоколадный": "dessert-02c", "Торт": "dessert-03c",
  "Пахлава": "dessert-04b", "Самса": "drinks-01c",
};
MENU.forEach((d) => { if (DISH_IMG[d.name]) d.img = `img/menu/${DISH_IMG[d.name]}.jpg`; });

const catOf = (id) => CATEGORIES.find((c) => c.id === id);
const rub = (n) => n.toLocaleString("ru-RU") + " ₽";
const $ = (s) => document.querySelector(s);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ============ ГАЛЕРЕЯ ============ */
(function gallery() {
  const photos = [["mains-01c", "Жареный лагман"], ["soups-08c", "Куза димлама"], ["mains-05c", "Жареные манты"], ["salads-08c", "Греческий салат"],
    ["grill-06c", "Люля-кебаб"], ["soups-06c", "Чучвара"], ["mains-17c", "Бифштекс"], ["dessert-04b", "Пахлава"]];
  $("#galleryGrid").innerHTML = photos.map(([f, t]) =>
    `<figure><img src="img/menu/${f}.jpg" alt="${t}" width="560" height="560" loading="lazy"><figcaption>${t}</figcaption></figure>`).join("");
})();

/* ============ КОРЗИНА (ДАСТАРХАН) ============ */
let cart = {};
try { cart = JSON.parse(localStorage.getItem("islom-cart") || "{}") || {}; } catch (e) { cart = {}; }
const saveCart = () => { try { localStorage.setItem("islom-cart", JSON.stringify(cart)); } catch (e) {} };

function setQty(id, q) {
  if (q <= 0) delete cart[id]; else cart[id] = q;
  saveCart();
  renderCart();
  syncCards();
}
const cartCount = () => Object.values(cart).reduce((a, b) => a + b, 0);
const cartTotal = () => Object.entries(cart).reduce((s, [id, q]) => s + MENU[id].price * q, 0);

function renderCart() {
  const list = $("#cartList");
  const entries = Object.entries(cart);
  $("#cartCount").textContent = cartCount();
  $("#openCart").setAttribute("aria-label", `Открыть мой список: ${cartCount()} шт. на ${rub(cartTotal())}`);
  $("#cartTotal").textContent = rub(cartTotal());
  if (!entries.length) {
    list.innerHTML = `<div class="cart__empty"><strong>Дастархан пока пуст</strong>Нажмите «+» у блюда в меню — оно появится здесь.</div>`;
    return;
  }
  list.innerHTML = entries.map(([id, q]) => {
    const d = MENU[id];
    return `<div class="cart__item">
      <b>${d.name}</b>
      <div class="qty"><button data-dec="${id}" aria-label="Убрать одну порцию: ${d.name}">−</button><b aria-label="${q} шт.">${q}</b><button data-inc="${id}" aria-label="Добавить ещё порцию: ${d.name}">+</button></div>
      <small>${rub(d.price * q)}</small>
    </div>`;
  }).join("");
}

function orderText() {
  const lines = Object.entries(cart).map(([id, q]) => `• ${MENU[id].name} × ${q} — ${rub(MENU[id].price * q)}`);
  return `Мой список в чайхане «Ислом ата»:\n${lines.join("\n")}\nИтого: ${rub(cartTotal())}`;
}

const cartEl = $("#cart"), overlay = $("#overlay");
let lastFocus = null;
function openCart() {
  lastFocus = document.activeElement;
  cartEl.inert = false; cartEl.classList.add("open"); overlay.hidden = false;
  $("#closeCart").focus();
}
function closeCart() {
  if (!cartEl.classList.contains("open")) return;
  cartEl.classList.remove("open"); cartEl.inert = true; overlay.hidden = true;
  setWaiter(false);
  if (lastFocus) lastFocus.focus();
}
// удерживаем фокус внутри открытой корзины
cartEl.addEventListener("keydown", (e) => {
  if (e.key !== "Tab") return;
  const f = [...cartEl.querySelectorAll("button, a[href], select")].filter((el) => !el.disabled && el.offsetParent);
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
$("#openCart").addEventListener("click", openCart);
$("#closeCart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCart(); });
$("#clearCart").addEventListener("click", () => { cart = {}; saveCart(); renderCart(); syncCards(); });
$("#copyOrder").addEventListener("click", async () => {
  if (!cartCount()) return toast("Сначала добавьте блюда в список");
  try { await navigator.clipboard.writeText(orderText()); toast("Список скопирован — можно отправить друзьям"); }
  catch (e) { toast("Не получилось скопировать — покажите список с экрана"); }
});
// Крупный вид, чтобы показать список официанту
const waiterBtn = $("#showWaiter");
function setWaiter(on) {
  cartEl.classList.toggle("cart--big", on);
  waiterBtn.setAttribute("aria-pressed", on);
  waiterBtn.textContent = on ? "Обычный вид" : "Показать официанту";
}
waiterBtn.addEventListener("click", () => {
  if (!cartCount()) return toast("Сначала добавьте блюда в список");
  setWaiter(!cartEl.classList.contains("cart--big"));
});

document.addEventListener("click", (e) => {
  const inc = e.target.closest("[data-inc]");
  const dec = e.target.closest("[data-dec]");
  const add = e.target.closest("[data-add]");
  if (add) {
    const id = +add.dataset.add;
    setQty(id, (cart[id] || 0) + 1);
    const btn = $("#openCart");
    btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump");
    toast(`${MENU[id].name} — в списке`);
  }
  const inCart = e.target.closest("#cart");
  if (inc) setQty(+inc.dataset.inc, (cart[inc.dataset.inc] || 0) + 1);
  if (dec) setQty(+dec.dataset.dec, (cart[dec.dataset.dec] || 0) - 1);
  // после перерисовки возвращаем фокус на ту же кнопку
  if (inCart && (inc || dec)) {
    const sel = inc ? `#cart [data-inc="${inc.dataset.inc}"]` : `#cart [data-dec="${dec.dataset.dec}"]`;
    (document.querySelector(sel) || $("#closeCart")).focus();
  }
});

let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ============ МЕНЮ ============ */
let activeCat = "hit", query = "";

$("#tabs").innerHTML = CATEGORIES.map((c) =>
  `<button class="tab" data-cat="${c.id}" aria-pressed="${c.id === "hit"}">${c.name}</button>`).join("");
$("#tabs").addEventListener("click", (e) => {
  const b = e.target.closest(".tab");
  if (!b) return;
  activeCat = b.dataset.cat;
  document.querySelectorAll(".tab").forEach((t) => t.setAttribute("aria-pressed", t === b));
  renderMenu();
});
$("#tiles").addEventListener("click", (e) => {
  const t = e.target.closest("[data-tile]");
  if (!t) return;
  const tab = document.querySelector(`.tab[data-cat="${t.dataset.tile}"]`);
  if (tab) tab.click();
  $("#grid").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
});
$("#search").addEventListener("input", (e) => { query = e.target.value.trim().toLowerCase(); renderMenu(); });

function rowHtml(d) {
  const pic = d.img
    ? `<img class="row__plate" src="${d.img}" alt="" width="560" height="560" loading="lazy">`
    : `<span class="row__plate row__plate--none" aria-hidden="true">${d.name[0]}</span>`;
  return `<li class="dish row" data-id="${d.id}">
    ${pic}
    <span class="row__name">${d.name}${d.hit ? ' <i class="row__hit">хит</i>' : ""}${d.note ? `<small>${d.note}</small>` : ""}</span>
    <span class="row__dots" aria-hidden="true"></span>
    <span class="row__price">${rub(d.price)}</span>
    <span class="row__act">
      <button class="add" data-add="${d.id}" aria-label="Добавить ${d.name}">+</button>
      <span class="qty"><button data-dec="${d.id}" aria-label="Убрать одну порцию: ${d.name}">−</button><b aria-live="polite">0</b><button data-inc="${d.id}" aria-label="Добавить ещё порцию: ${d.name}">+</button></span>
    </span>
  </li>`;
}

function renderMenu() {
  const items = MENU.filter((d) => query
    ? d.name.toLowerCase().includes(query)
    : activeCat === "all" || (activeCat === "hit" ? d.hit : d.cat === activeCat));
  const empty = $("#empty");
  empty.hidden = items.length > 0;
  if (!items.length) empty.textContent = `По запросу «${query}» ничего не нашлось. Проверьте написание или позвоните нам — спросим у повара.`;
  const groups = CATEGORIES.filter((c) => c.c1).map((c) => [c, items.filter((d) => d.cat === c.id)]).filter(([, l]) => l.length);
  $("#grid").innerHTML = groups.map(([c, list]) => `<section class="board__group">
      <h3 class="board__title">${c.name}</h3>
      <ul class="board__list">${list.map(rowHtml).join("")}</ul>
    </section>`).join("");
  syncCards();
}

function syncCards() {
  document.querySelectorAll(".dish").forEach((card) => {
    const q = cart[card.dataset.id] || 0;
    card.classList.toggle("in-cart", q > 0);
    card.querySelector(".qty b").textContent = q;
  });
}

/* ============ СТОЛ ПОД СЛУЧАЙ ============ */
/* Наборы и колесо меняются каждый день: случайность зависит от сегодняшней даты */
const TODAY = new Date();
function dayRandom(salt) {
  let t = TODAY.getFullYear() * 10000 + (TODAY.getMonth() + 1) * 100 + TODAY.getDate() + salt * 7919;
  return () => { t |= 0; t = (t + 0x6D2B79F5) | 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}
function dayShuffle(list, salt) {
  const rnd = dayRandom(salt), a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const pool = (f) => MENU.filter(f).map((d) => d.name);
const TEA = pool((d) => /чай/i.test(d.name));
const SOUPS = pool((d) => d.cat === "soup");
const MAINS = pool((d) => d.cat === "main");
const GRILL = pool((d) => d.cat === "grill");
const SALADS = pool((d) => d.cat === "salad");
const SWEETS = pool((d) => d.cat === "dessert");
const pick = (list, n, salt) => dayShuffle(list, salt).slice(0, n);
const SETS = (() => {
  const [tea1] = pick(TEA, 1, 1), [tea2] = pick(TEA, 1, 2), [tea3] = pick(TEA, 1, 3);
  const [soupA] = pick(SOUPS, 1, 4), [soupB] = pick(SOUPS, 1, 5);
  const [mainA, mainB] = pick(MAINS, 2, 6);
  const [g1, g2, g3] = pick(GRILL, 3, 7);
  const [salA] = pick(SALADS, 1, 8), [salB] = pick(SALADS, 1, 9);
  const [sw1, sw2] = pick(SWEETS, 2, 10);
  return [
    { name: "Быстрый обед", who: "1 гость", items: [[soupA, 1], ["Самса", 1], [tea1, 1]] },
    { name: "Семейный ужин", who: "4 гостя", items: [[mainA, 2], [mainB, 1], [soupB, 1], [salA, 1], ["Лепёшка", 2], [tea2, 2]] },
    { name: "Встреча с друзьями", who: "4–6 гостей", items: [[g1, 2], [g2, 1], [g3, 2], [salB, 1], ["Лепёшка", 3], ["Ар кола 1,5 л", 2]] },
    { name: "Чай и сладкое", who: "2 гостя", items: [[sw1, 2], [sw2, 1], [tea3, 2]] },
  ];
})();
(function sets() {
  const head = document.querySelector("#sets .section__head");
  if (head) {
    const note = document.createElement("p");
    note.className = "sets__today";
    note.textContent = `Наборы на ${TODAY.toLocaleDateString("ru-RU", { day: "numeric", month: "long" })} — завтра будут другие.`;
    head.appendChild(note);
  }
  const byName = (n) => MENU.find((d) => d.name === n);
  const guests = (w) => parseInt(w, 10) || 1;
  $("#setsGrid").innerHTML = SETS.map((set, i) => {
    const total = set.items.reduce((s, [n, q]) => s + byName(n).price * q, 0);
    return `<article class="set reveal" style="--i:${i}">
      <div class="set__top"><h3>${set.name}</h3><span class="set__who">${set.who}</span></div>
      <ul>${set.items.map(([n, q]) => `<li><span>${n}</span><span>${q > 1 ? "× " + q : ""}</span></li>`).join("")}</ul>
      <div class="set__foot">
        <div><b>${rub(total)}</b><small>≈ ${rub(Math.round(total / guests(set.who) / 10) * 10)} с человека</small></div>
        <button class="btn btn--gold" data-set="${i}">Добавить стол</button>
      </div>
    </article>`;
  }).join("");
  $("#setsGrid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-set]");
    if (!b) return;
    SETS[b.dataset.set].items.forEach(([n, q]) => { const d = byName(n); cart[d.id] = (cart[d.id] || 0) + q; });
    saveCart(); renderCart(); syncCards();
    toast(`«${SETS[b.dataset.set].name}» — в вашем списке`);
    const btn = $("#openCart"); btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump");
  });
})();

/* ============ ЧАЙНЫЙ РИТУАЛ ============ */
(function ritual() {
  const btn = $("#teapotBtn"), fill = $("#teaFill"), status = $("#ritualStatus");
  const steps = document.querySelectorAll("#ritualSteps li");
  const dots = document.querySelectorAll("#ritualDots i");
  const msgs = ["Ровно половина — пейте, пока горячий", "Подлили ещё — вы наш дорогой гость", "Кош келиңиз! Добро пожаловать"];
  let step = 0, busy = false;
  const setFill = (level) => { fill.style.transform = `translateY(${10 - 66 * level}px)`; };
  setFill(0);

  btn.addEventListener("click", () => {
    if (busy) return;
    if (step >= 3) { // заново
      step = 0; btn.classList.remove("ready"); setFill(0);
      steps.forEach((s) => s.classList.remove("done"));
      dots.forEach((d) => d.classList.remove("on"));
      status.textContent = "Нажмите на чайник, чтобы налить";
      return;
    }
    busy = true;
    btn.classList.add("pouring");
    status.textContent = "Наливаем…";
    setTimeout(() => setFill(.55), 700);
    setTimeout(() => {
      btn.classList.remove("pouring");
      steps[step].classList.add("done");
      dots[step].classList.add("on");
      status.textContent = msgs[step];
      step++;
      if (step < 3) {
        setTimeout(() => { setFill(.12); busy = false; status.textContent += ". Нажмите снова"; }, 900);
      } else {
        btn.classList.add("ready");
        busy = false;
        setTimeout(() => { if (step >= 3) status.textContent = "Нажмите, чтобы начать чаепитие заново"; }, 3500);
      }
    }, 2300);
  });
})();

/* ============ КАЗАН СУДЬБЫ ============ */
(function wheel() {
  const canvas = $("#wheelCanvas"), ctx = canvas.getContext("2d");
  const pool = MENU.filter((d) => ["main", "soup", "grill"].includes(d.cat));
  const items = dayShuffle(pool, 11).slice(0, 10); // свой набор блюд на каждый день
  const n = items.length, seg = (Math.PI * 2) / n, R = canvas.width / 2;
  const colors = ["#3a7d35", "#ffffff", "#ededed", "#ffffff", "#3a7d35", "#ededed"];

  ctx.translate(R, R);
  items.forEach((d, i) => {
    const a0 = -Math.PI / 2 + i * seg - seg / 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, R - 4, a0, a0 + seg);
    ctx.closePath();
    ctx.fillStyle = colors[i % colors.length];
    ctx.fill();
    ctx.strokeStyle = "#dcdcdc";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.save();
    const mid = a0 + seg / 2;
    ctx.rotate(mid);
    ctx.fillStyle = colors[i % colors.length] === "#3a7d35" ? "#ffffff" : "#111111";
    ctx.textBaseline = "middle";
    // текст между краем колеса и центральной кнопкой; на левой половине — не вверх ногами
    const outer = R - 26, inner = R * 0.36, maxW = outer - inner;
    const left = Math.cos(mid) < 0;
    if (left) ctx.rotate(Math.PI);
    ctx.textAlign = left ? "left" : "right";
    const x = left ? -outer : outer;
    let size = 24, lines = [d.name];
    const fits = () => lines.every((l) => ctx.measureText(l).width <= maxW);
    ctx.font = `600 ${size}px "Golos Text", sans-serif`;
    if (!fits() && d.name.includes(" ")) {
      const w = d.name.split(" "), cut = Math.ceil(w.length / 2);
      lines = [w.slice(0, cut).join(" "), w.slice(cut).join(" ")];
    }
    while (!fits() && size > 14) { size -= 1; ctx.font = `600 ${size}px "Golos Text", sans-serif`; }
    const lh = size * 1.1;
    lines.forEach((l, k) => ctx.fillText(l, x, (k - (lines.length - 1) / 2) * lh));
    ctx.restore();
  });

  let rot = 0;
  const btn = $("#spinBtn"), out = $("#wheelResult");
  btn.addEventListener("click", () => {
    btn.disabled = true;
    const i = Math.floor(Math.random() * n);
    const segDeg = 360 / n;
    const jitter = (Math.random() - .5) * segDeg * .6;
    const target = (360 - i * segDeg + jitter + 360) % 360;
    const current = ((rot % 360) + 360) % 360;
    rot += 360 * 6 + ((target - current + 360) % 360);
    canvas.style.transform = `rotate(${rot}deg)`;
    out.innerHTML = `<p class="muted">Казан выбирает…</p>`;
    setTimeout(() => {
      const d = items[i];
      out.innerHTML = `<p class="eyebrow">Сегодня у вас</p>
        <h3>${d.name}</h3>
        <p class="price">${rub(d.price)}</p>
        <button class="btn btn--gold" data-add="${d.id}">Добавить в список</button>`;
      btn.disabled = false;
    }, reduceMotion ? 50 : 5100);
  });
})();

/* ============ ЭФФЕКТЫ ============ */


const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
}, { threshold: .15 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

$("#year").textContent = new Date().getFullYear();

// Кнопка остановки анимации (WCAG 2.2.2)
(function motion() {
  const btn = $("#motionToggle");
  let off = false;
  try { off = localStorage.getItem("islom-motion") === "off"; } catch (e) {}
  const apply = () => {
    document.documentElement.classList.toggle("no-motion", off);
    btn.setAttribute("aria-pressed", off);
    btn.textContent = off ? "Включить анимацию" : "Остановить анимацию";
  };
  btn.addEventListener("click", () => { off = !off; try { localStorage.setItem("islom-motion", off ? "off" : "on"); } catch (e) {} apply(); });
  apply();
})();
renderMenu();
renderCart();
