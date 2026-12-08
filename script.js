/* ===== EDIT ME: contact details (leave "" until you have them) ===== */
const WHATSAPP = ""; // country code + number, no + or spaces, e.g. "919876543210"
const EMAIL = "";    // e.g. "hello@yourdomain.com"

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rupee = n => "₹" + n.toLocaleString("en-IN");

/* 0. Day / night mode: the site starts in day (light) mode */
const root = document.documentElement, themeBtn = $("#theme");
function setTheme(t) {
  root.dataset.theme = t;
  themeBtn.textContent = t === "dark" ? "\u2600\uFE0E" : "\u263E";
  themeBtn.setAttribute("aria-label", t === "dark" ? "Switch to day mode" : "Switch to night mode");
  $("meta[name=theme-color]").content = t === "dark" ? "#000000" : "#fbf7f2";
}
setTheme("light");
themeBtn.addEventListener("click", () => setTheme(root.dataset.theme === "dark" ? "light" : "dark"));

/* 1. Read the products straight from the HTML cards */
const products = {};
$$(".card").forEach(c => products[c.dataset.id] = {
  id: c.dataset.id, name: $("h3", c).textContent, price: +c.dataset.price,
  img: $("img", c).getAttribute("src"), alt: $("img", c).alt, desc: c.dataset.desc });

/* 2. Cart (kept in memory only) */
let cart = [];
const drawer = $("#drawer"), veil = $("#veil");
function openCart() { drawer.classList.add("open"); veil.classList.add("open"); $("#close-cart").focus(); }
function closeCart() { drawer.classList.remove("open"); veil.classList.remove("open"); $("#open-cart").focus(); }
function add(id, variant = "As shown", qty = 1) {
  const it = cart.find(i => i.id === id && i.variant === variant);
  it ? it.qty += qty : cart.push({ id, variant, qty });
  render(); openCart();
}
function render() {
  const n = cart.reduce((s, i) => s + i.qty, 0), total = cart.reduce((s, i) => s + i.qty * products[i.id].price, 0);
  $("#count").textContent = n; $("#total").textContent = rupee(total);
  $("#items").innerHTML = cart.length ? cart.map((i, k) => { const p = products[i.id];
    return `<li class="item"><img src="${p.img}" alt="${p.alt}"><div><h3>${p.name}</h3><small>${i.variant}</small>
<div class="qty"><button data-act="dec" data-i="${k}" aria-label="Decrease quantity">&minus;</button><span>${i.qty}</span><button data-act="inc" data-i="${k}" aria-label="Increase quantity">+</button></div></div>
<div><span class="price">${rupee(p.price * i.qty)}</span><br><button class="link" data-act="rm" data-i="${k}">Remove</button></div></li>`; }).join("")
    : '<li class="empty">Your cart is empty.</li>';
  const msg = "Hi The Rosellee! I'd like to order:\n" + cart.map(i => `- ${i.qty} x ${products[i.id].name} (${i.variant}) - ${rupee(products[i.id].price * i.qty)}`).join("\n") +
    `\nTotal: ${rupee(total)}\nPlease confirm availability, delivery and payment.`;
  const co = $("#checkout");
  co.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  co.setAttribute("aria-disabled", n === 0);
}
$("#items").addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const i = +b.dataset.i, it = cart[i];
  if (b.dataset.act === "inc") it.qty++;
  if (b.dataset.act === "dec" && --it.qty < 1) cart.splice(i, 1);
  if (b.dataset.act === "rm") cart.splice(i, 1);
  render();
});
$("#open-cart").addEventListener("click", openCart);
$("#close-cart").addEventListener("click", closeCart);
veil.addEventListener("click", closeCart);
document.addEventListener("keydown", e => { if (e.key === "Escape" && drawer.classList.contains("open")) closeCart(); });

/* 3. Category filters */
$(".filters").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  $$(".filters button").forEach(x => x.setAttribute("aria-pressed", x === b));
  $$(".card").forEach(c => c.hidden = b.dataset.f !== "all" && c.dataset.cat !== b.dataset.f);
});

/* 4. Quick-view dialog */
const dlg = $("#qv");
function quick(id) {
  const p = products[id];
  $("#qv-img").src = p.img; $("#qv-img").alt = p.alt;
  $("#qv-name").textContent = p.name; $("#qv-desc").textContent = p.desc; $("#qv-price").textContent = rupee(p.price);
  $("#qv-qty").value = 1; $("#qv-var").selectedIndex = 0; dlg.dataset.id = id; dlg.showModal();
}
$("#grid").addEventListener("click", e => {
  const c = e.target.closest(".card"); if (!c) return;
  if (e.target.closest(".add")) add(c.dataset.id); else if (e.target.closest(".media")) quick(c.dataset.id);
});
$("#qv-add").addEventListener("click", () => {
  const q = Math.min(10, Math.max(1, +$("#qv-qty").value || 1));
  dlg.close(); add(dlg.dataset.id, $("#qv-var").value, q);
});
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });

/* 5. Contact links */
if (EMAIL) { const m = $("#mail"); m.href = "mailto:" + EMAIL; m.textContent = EMAIL; }
if (WHATSAPP) { const w = $("#wa"); w.href = "https://wa.me/" + WHATSAPP; w.hidden = false; }
render();
