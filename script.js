const WHATSAPP = "595981000000"; // cambialo por el numero real, sin + ni espacios

const cart = {}; // { "Nombre del plato": { price, qty, day } }

const orderList = document.getElementById("orderList");
const orderTotal = document.getElementById("orderTotal");

const gs = (n) => "Gs. " + n.toLocaleString("es-PY");

function render() {
  const items = Object.entries(cart);

  if (items.length === 0) {
    orderList.innerHTML = '<p class="empty-message">Todavia no agregaste platos.</p>';
    orderTotal.textContent = gs(0);
    return;
  }

  orderList.innerHTML = items
    .map(
      ([name, item]) => `
      <div class="order-item">
        <div>
          <strong>${name}</strong>
          <small>${item.day} - ${gs(item.price)}</small>
        </div>
        <div class="order-item__qty">
          <button type="button" data-action="minus" data-name="${name}">-</button>
          <span>${item.qty}</span>
          <button type="button" data-action="plus" data-name="${name}">+</button>
        </div>
      </div>`
    )
    .join("");

  const total = items.reduce((sum, [, i]) => sum + i.price * i.qty, 0);
  orderTotal.textContent = gs(total);
}

// Agregar platos
document.querySelectorAll(".dish-card").forEach((card) => {
  card.querySelector("button").addEventListener("click", () => {
    const { name, price, day } = card.dataset;
    if (!cart[name]) cart[name] = { price: Number(price), qty: 0, day };
    cart[name].qty++;
    render();
  });
});

// Sumar / restar desde el carrito
orderList.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const name = btn.dataset.name;
  if (btn.dataset.action === "plus") cart[name].qty++;
  if (btn.dataset.action === "minus") {
    cart[name].qty--;
    if (cart[name].qty <= 0) delete cart[name];
  }
  render();
});

// Confirmar pedido -> WhatsApp
document.getElementById("sendOrder").addEventListener("click", () => {
  const items = Object.entries(cart);
  const name = document.getElementById("customerName").value.trim();
  const notes = document.getElementById("notes").value.trim();

  if (items.length === 0) return alert("Agrega al menos un plato.");
  if (!name) return alert("Escribi tu nombre.");

  const lines = items.map(
    ([n, i]) => `- ${i.qty} x ${n} (${i.day}) = ${gs(i.price * i.qty)}`
  );
  const total = items.reduce((s, [, i]) => s + i.price * i.qty, 0);

  const msg =
    `Hola, soy ${name}. Quiero reservar:\n` +
    lines.join("\n") +
    `\nTotal: ${gs(total)}` +
    (notes ? `\nObservaciones: ${notes}` : "");

  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank");
});