/* ============ ДАННЫЕ МЕНЮ ============ */
const CATEGORIES = [
  { id: "all",     name: "Всё" },
  { id: "soup",    name: "Первые блюда", c1: "#e3a23b", c2: "#7a3b12" },
  { id: "main",    name: "Вторые блюда", c1: "#34d27b", c2: "#0f3b25" },
  { id: "grill",   name: "Шашлыки",      c1: "#d9483b", c2: "#3b0f0b" },
  { id: "salad",   name: "Салаты",       c1: "#9be37a", c2: "#1f4a17" },
  { id: "bakery",  name: "Выпечка",      c1: "#f0c987", c2: "#6b4318" },
  { id: "dessert", name: "Десерты",      c1: "#f3a0b8", c2: "#4a1a2a" },
  { id: "drinks",  name: "Напитки",      c1: "#7ec8e3", c2: "#123a4a" },
];

const MENU = [
  // Первые блюда
  { cat: "soup", name: "Шурпа с говядиной", price: 380 },
  { cat: "soup", name: "Шурпа с бараниной", price: 380 },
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
  { cat: "main", name: "Лагман айрим сай", price: 400 },
  { cat: "main", name: "Жареный лагман", price: 400 },
  { cat: "main", name: "Уйгурский лагман", price: 380 },
  { cat: "main", name: "Манты из говядины", price: 380, note: "10 штук" },
  { cat: "main", name: "Жареные манты", price: 400 },
  { cat: "main", name: "Урама", price: 380 },
  { cat: "main", name: "Жаркое из курицы", price: 380 },
  { cat: "main", name: "Жаркое из баранины", price: 550 },
  { cat: "main", name: "Жаркое из говядины", price: 550 },
  { cat: "main", name: "Жаровня из баранины", price: 600, hit: true },
  { cat: "main", name: "Баранина с овощами", price: 600 },
  // Шашлыки
  { cat: "grill", name: "Шашлык из баранины", price: 350 },
  { cat: "grill", name: "Шашлык из говядины", price: 350 },
  { cat: "grill", name: "Корейка из баранины", price: 650, hit: true },
  { cat: "grill", name: "Шашлык из печени", price: 220 },
  { cat: "grill", name: "Крылышки", price: 230 },
  { cat: "grill", name: "Люля-кебаб", price: 220 },
  // Салаты
  { cat: "salad", name: "Цезарь с курицей", price: 300 },
  { cat: "salad", name: "Нежность", price: 300 },
  { cat: "salad", name: "Оливье", price: 300 },
  { cat: "salad", name: "Азия", price: 300 },
  { cat: "salad", name: "Мясной острый", price: 350 },
  { cat: "salad", name: "Овощная грядка", price: 370 },
  { cat: "salad", name: "Греческий", price: 300 },
  { cat: "salad", name: "Гнездо кукушки", price: 300 },
  { cat: "salad", name: "Солёное ассорти", price: 150 },
  { cat: "salad", name: "Шакароб", price: 150 },
  { cat: "salad", name: "Сузьма", price: 150 },
  { cat: "salad", name: "Ачик-чучук", price: 150 },
  // Выпечка
  { cat: "bakery", name: "Самса", price: 130, hit: true },
  { cat: "bakery", name: "Лепёшка", price: 60, note: "из тандыра" },
  { cat: "bakery", name: "Лепёшка с курдюком", price: 100 },
  { cat: "bakery", name: "Острый свежий перец", price: 30, note: "1 штука" },
  // Десерты
  { cat: "dessert", name: "Чизкейк классический", price: 150 },
  { cat: "dessert", name: "Чизкейк шоколадный", price: 150 },
  { cat: "dessert", name: "Торт", price: 150 },
  { cat: "dessert", name: "Пахлава", price: 200 },
  // Напитки
  { cat: "drinks", name: "Лимонный чай", price: 150 },
  { cat: "drinks", name: "Чай с чабрецом", price: 100 },
  { cat: "drinks", name: "Чай с навотом", price: 100 },
  { cat: "drinks", name: "Чёрный чай", price: 60 },
  { cat: "drinks", name: "Зелёный чай", price: 60 },
  { cat: "drinks", name: "RC Cola 1,5 л", price: 250 },
  { cat: "drinks", name: "RC Cola 1 л", price: 200 },
  { cat: "drinks", name: "RC Cola 0,5 л", price: 100 },
  { cat: "drinks", name: "Мохито", price: 100 },
  { cat: "drinks", name: "Flash", price: 100 },
  { cat: "drinks", name: "Nitrix", price: 100 },
  { cat: "drinks", name: "Gorilla", price: 100 },
  { cat: "drinks", name: "Royal", price: 100 },
].map((d, i) => ({ ...d, id: i }));

const catOf = (id) => CATEGORIES.find((c) => c.id === id);
const rub = (n) => n.toLocaleString("ru-RU") + " ₽";
const $ = (s) => document.querySelector(s);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ============ МЕДАЛЬОН ============ */
(function medallion() {
  const svg = $("#medallion");
  const ns = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent) => {
    const n = document.createElementNS(ns, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    parent.appendChild(n);
    return n;
  };
  const ring = (cls, count, r, petal, color, width) => {
    const g = el("g", { class: "ring " + cls }, svg);
    for (let i = 0; i < count; i++) {
      el("path", {
        d: petal(r),
        transform: `rotate(${(360 / count) * i})`,
        fill: "none", stroke: color, "stroke-width": width, opacity: .85,
      }, g);
    }
    return g;
  };
  el("circle", { r: 196, fill: "none", stroke: "rgba(231,194,122,.25)", "stroke-width": 1 }, svg);
  el("circle", { r: 186, fill: "none", stroke: "rgba(231,194,122,.15)", "stroke-width": 6, "stroke-dasharray": "2 10" }, svg);
  ring("r1", 24, 180, (r) => `M0 ${-r} Q14 ${-r + 30} 0 ${-r + 60} Q-14 ${-r + 30} 0 ${-r}`, "rgba(231,194,122,.55)", 1.2);
  ring("r2", 16, 120, (r) => `M0 ${-r} C30 ${-r + 20} 20 ${-r + 50} 0 ${-r + 70} C-20 ${-r + 50} -30 ${-r + 20} 0 ${-r}`, "rgba(52,210,123,.6)", 1.4);
  ring("r3", 12, 70, (r) => `M0 ${-r} L12 ${-r + 30} L0 ${-r + 50} L-12 ${-r + 30}Z`, "rgba(231,194,122,.7)", 1.4);
  const core = el("g", { class: "core" }, svg);
  el("path", { d: "M0 -34 L9 -9 34 0 9 9 0 34 -9 9 -34 0 -9 -9Z", fill: "#34d27b" }, core);
  el("path", { d: "M0 -34 L9 -9 34 0 9 9 0 34 -9 9 -34 0 -9 -9Z", fill: "#e7c27a", transform: "rotate(45) scale(.7)" }, core);
  el("circle", { r: 7, fill: "#0b1510" }, core);
})();

/* ============ БЕГУЩАЯ СТРОКА ============ */
(function ticker() {
  const words = ["Плов ташкентский", "Самса из тандыра", "Лагман", "Шурпа", "Корейка на углях", "Манты", "Пахлава", "Чай с чабрецом", "Люля-кебаб", "Куза димлама"];
  const html = words.map((w) => `<span>${w}</span>`).join("");
  $("#ticker").innerHTML = html + html;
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
  $("#cartTotal").textContent = rub(cartTotal());
  if (!entries.length) {
    list.innerHTML = `<div class="cart__empty"><strong>Скатерть пока пуста</strong>Добавь блюда из меню — и здесь появится твой дастархан.</div>`;
    return;
  }
  list.innerHTML = entries.map(([id, q]) => {
    const d = MENU[id];
    return `<div class="cart__item">
      <b>${d.name}</b>
      <div class="qty"><button data-dec="${id}" aria-label="Меньше">−</button><b>${q}</b><button data-inc="${id}" aria-label="Больше">+</button></div>
      <small>${rub(d.price * q)}</small>
    </div>`;
  }).join("");
}

function orderText() {
  const lines = Object.entries(cart).map(([id, q]) => `• ${MENU[id].name} × ${q} — ${rub(MENU[id].price * q)}`);
  return `Заказ в чайхану «Ислом ата»:\n${lines.join("\n")}\nИтого: ${rub(cartTotal())}`;
}

const cartEl = $("#cart"), overlay = $("#overlay");
function openCart() { cartEl.classList.add("open"); cartEl.setAttribute("aria-hidden", "false"); overlay.hidden = false; }
function closeCart() { cartEl.classList.remove("open"); cartEl.setAttribute("aria-hidden", "true"); overlay.hidden = true; }
$("#openCart").addEventListener("click", openCart);
$("#closeCart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCart(); });
$("#clearCart").addEventListener("click", () => { cart = {}; saveCart(); renderCart(); syncCards(); });
$("#cartPlace").addEventListener("change", (e) => { $("#callOrder").href = "tel:" + e.target.value; });
$("#copyOrder").addEventListener("click", async () => {
  if (!cartCount()) return toast("Сначала добавь что-нибудь вкусное");
  try { await navigator.clipboard.writeText(orderText()); toast("Заказ скопирован — можно отправить в мессенджер"); }
  catch (e) { toast("Не удалось скопировать"); }
});
$("#callOrder").addEventListener("click", (e) => {
  if (!cartCount()) { e.preventDefault(); toast("Дастархан пуст — добавь блюда"); }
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
    toast(`«${MENU[id].name}» на дастархане`);
  }
  if (inc) setQty(+inc.dataset.inc, (cart[inc.dataset.inc] || 0) + 1);
  if (dec) setQty(+dec.dataset.dec, (cart[dec.dataset.dec] || 0) - 1);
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
let activeCat = "all", query = "";

$("#tabs").innerHTML = CATEGORIES.map((c) =>
  `<button class="tab" role="tab" data-cat="${c.id}" aria-selected="${c.id === "all"}">${c.name}</button>`).join("");
$("#tabs").addEventListener("click", (e) => {
  const b = e.target.closest(".tab");
  if (!b) return;
  activeCat = b.dataset.cat;
  document.querySelectorAll(".tab").forEach((t) => t.setAttribute("aria-selected", t === b));
  renderMenu();
});
$("#search").addEventListener("input", (e) => { query = e.target.value.trim().toLowerCase(); renderMenu(); });

function renderMenu() {
  const items = MENU.filter((d) =>
    (activeCat === "all" || d.cat === activeCat) && d.name.toLowerCase().includes(query));
  $("#empty").hidden = items.length > 0;
  $("#grid").innerHTML = items.map((d, i) => {
    const c = catOf(d.cat);
    return `<article class="dish" data-id="${d.id}" style="--c1:${c.c1};--c2:${c.c2};--r:${(d.id * 37) % 360}deg;animation-delay:${Math.min(i, 12) * 35}ms">
      <div class="dish__art"></div>
      <div>
        <div class="dish__glyph">${d.name[0]}</div>
        <div class="dish__cat">${c.name}${d.hit ? " · хит" : ""}</div>
        <h3 class="dish__name">${d.name}</h3>
        ${d.note ? `<p class="dish__note">${d.note}</p>` : ""}
      </div>
      <div class="dish__foot">
        <span class="dish__price">${rub(d.price)}</span>
        <button class="add" data-add="${d.id}" aria-label="Добавить ${d.name}">+</button>
        <div class="qty"><button data-dec="${d.id}" aria-label="Меньше">−</button><b>0</b><button data-inc="${d.id}" aria-label="Больше">+</button></div>
      </div>
    </article>`;
  }).join("");
  syncCards();
}

function syncCards() {
  document.querySelectorAll(".dish").forEach((card) => {
    const q = cart[card.dataset.id] || 0;
    card.classList.toggle("in-cart", q > 0);
    card.querySelector(".qty b").textContent = q;
  });
}

// 3D-наклон карточек
if (!reduceMotion && matchMedia("(hover: hover)").matches) {
  $("#grid").addEventListener("pointermove", (e) => {
    const card = e.target.closest(".dish");
    if (!card) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5;
    const y = (e.clientY - r.top) / r.height - .5;
    card.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
  });
  $("#grid").addEventListener("pointerout", (e) => {
    const card = e.target.closest(".dish");
    if (card && !card.contains(e.relatedTarget)) card.style.transform = "";
  });
}

/* ============ ЧАЙНЫЙ РИТУАЛ ============ */
(function ritual() {
  const btn = $("#teapotBtn"), fill = $("#teaFill"), status = $("#ritualStatus");
  const steps = document.querySelectorAll("#ritualSteps li");
  const dots = document.querySelectorAll("#ritualDots i");
  const msgs = ["Лой… возвращаем в чайник", "Мой… ещё разок обратно", "Чой! Ош бўлсин — пей на здоровье"];
  let step = 0, busy = false;
  const setFill = (level) => { fill.style.transform = `translateY(${10 - 66 * level}px)`; };
  setFill(0);

  btn.addEventListener("click", () => {
    if (busy) return;
    if (step >= 3) { // заново
      step = 0; btn.classList.remove("ready"); setFill(0);
      steps.forEach((s) => s.classList.remove("done"));
      dots.forEach((d) => d.classList.remove("on"));
      status.textContent = "Нажми на чайник, чтобы налить";
      return;
    }
    busy = true;
    btn.classList.add("pouring");
    status.textContent = "Наливаем…";
    setTimeout(() => setFill(1), 700);
    setTimeout(() => {
      btn.classList.remove("pouring");
      steps[step].classList.add("done");
      dots[step].classList.add("on");
      status.textContent = msgs[step];
      step++;
      if (step < 3) {
        setTimeout(() => { setFill(0); busy = false; status.textContent += " — нажми снова"; }, 900);
      } else {
        btn.classList.add("ready");
        busy = false;
        setTimeout(() => { if (step >= 3) status.textContent = "Чой! Нажми, чтобы заварить заново"; }, 3500);
      }
    }, 2300);
  });
})();

/* ============ КАЗАН СУДЬБЫ ============ */
(function wheel() {
  const canvas = $("#wheelCanvas"), ctx = canvas.getContext("2d");
  const pool = MENU.filter((d) => ["main", "soup", "grill"].includes(d.cat));
  const items = [...pool].sort(() => Math.random() - .5).slice(0, 10);
  const n = items.length, seg = (Math.PI * 2) / n, R = canvas.width / 2;
  const colors = ["#1f6b45", "#13241b", "#c9963f", "#13241b", "#8f2e25", "#13241b"];

  ctx.translate(R, R);
  items.forEach((d, i) => {
    const a0 = -Math.PI / 2 + i * seg - seg / 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, R - 4, a0, a0 + seg);
    ctx.closePath();
    ctx.fillStyle = colors[i % colors.length];
    ctx.fill();
    ctx.strokeStyle = "rgba(231,194,122,.5)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.save();
    ctx.rotate(a0 + seg / 2);
    ctx.fillStyle = "#f3ead8";
    ctx.font = "700 26px Manrope, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    const label = d.name.length > 18 ? d.name.slice(0, 17) + "…" : d.name;
    ctx.fillText(label, R - 30, 0);
    ctx.restore();
  });
  // орнаментальное кольцо
  for (let i = 0; i < 60; i++) {
    ctx.save();
    ctx.rotate((i / 60) * Math.PI * 2);
    ctx.fillStyle = i % 2 ? "#e7c27a" : "#34d27b";
    ctx.beginPath();
    ctx.arc(0, -(R - 12), 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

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
    out.innerHTML = `<p class="muted">Казан крутится…</p>`;
    setTimeout(() => {
      const d = items[i];
      out.innerHTML = `<p class="eyebrow">Сегодня ты ешь</p>
        <h3>${d.name}</h3>
        <p class="price">${rub(d.price)}</p>
        <button class="btn btn--gold" data-add="${d.id}">Добавить на дастархан</button>`;
      btn.disabled = false;
    }, reduceMotion ? 50 : 5100);
  });
})();

/* ============ ЭФФЕКТЫ ============ */
const glow = $(".cursor-glow");
addEventListener("pointermove", (e) => {
  glow.style.setProperty("--x", e.clientX + "px");
  glow.style.setProperty("--y", e.clientY + "px");
}, { passive: true });
addEventListener("scroll", () => {
  document.documentElement.style.setProperty("--scroll", scrollY);
}, { passive: true });

const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
}, { threshold: .15 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

$("#year").textContent = new Date().getFullYear();
renderMenu();
renderCart();
