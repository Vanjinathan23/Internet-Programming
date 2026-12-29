// Beginner-friendly Cake Ordering
const $ = (id) => document.getElementById(id),
  load = (k, d) => JSON.parse(localStorage.getItem(k) || JSON.stringify(d));
const save = () => {
  localStorage.setItem("cakeUsers", JSON.stringify(users));
  localStorage.setItem("cakeCakes", JSON.stringify(cakes));
  localStorage.setItem("cakeCart", JSON.stringify(cart));
  localStorage.setItem("cakeOrders", JSON.stringify(orders));
  localStorage.setItem("cakeUser", JSON.stringify(currentUser));
};
let users = load("cakeUsers", []),
  cakes = load("cakeCakes", [
    {
      id: 1,
      name: "Chocolate Dream",
      category: "Chocolate",
      price: 650,
      desc: "Rich chocolate cake",
    },
    {
      id: 2,
      name: "Birthday Fun",
      category: "Birthday",
      price: 850,
      desc: "Colorful birthday cake",
    },
    {
      id: 3,
      name: "Fruit Delight",
      category: "Fruit",
      price: 750,
      desc: "Fresh fruit cream cake",
    },
  ]),
  cart = load("cakeCart", []),
  orders = load("cakeOrders", []),
  currentUser = load("cakeUser", null);
function show(id) {
  document
    .querySelectorAll(".page")
    .forEach((p) => p.classList.remove("active"));
  $(id).classList.add("active");
  if (id === "cakes") showCakes();
  if (id === "cart") showCart();
  if (id === "orders") showOrders();
}
function register(e) {
  e.preventDefault();
  let f = new FormData(e.target),
    email = f.get("email").toLower();
  if (users.some((u) => u.email === email)) return alert("Email exists");
  users.push({ name: f.get("name"), email, password: f.get("pass") });
  save();
  alert("Registered");
  e.target.reset();
}
function login(e) {
  e.preventDefault();
  let f = new FormData(e.target),
    email = f.get("email").toLower();
  let u = users.find((x) => x.email === email && x.password === f.get("pass"));
  if (!u) return alert("Invalid login");
  currentUser = u;
  save();
  show("cakes");
}
function showCakes() {
  let q = $("search").value.toLower(),
    cat = $("category").value,
    max = Number($("maxPrice").value) || 999999,
    out = "";
  cakes.forEach((c) => {
    if (
      c.name.toLower().includes(q) &&
      (cat === "" || c.category === cat) &&
      c.price <= max
    )
      out += `<div class="card"><h3>${c.name}</h3><p>${c.category} • ₹${c.price}</p><p>${c.desc}</p><button onclick="details(${c.id})">View Details</button><button onclick="addCart(${c.id})">Add to Cart</button></div>`;
  });
  $("cakeList").innerHTML = out || "No cakes.";
}
function details(id) {
  let c = cakes.find((x) => x.id === id);
  openModal(
    `<h2>${c.name}</h2><p>${c.desc}</p><p>Category: ${c.category}</p><p>Price: ₹${c.price}</p><label>Size<select id="size"><option>1 kg</option><option>2 kg</option></select></label><label>Message<input id="message" placeholder="Cake message"></label><button onclick="closeModal()">Close</button>`,
  );
}
function addCart(id) {
  if (!currentUser) return alert("Login first");
  let c = cakes.find((x) => x.id === id);
  cart.push({
    email: currentUser.email,
    cakeId: id,
    name: c.name,
    price: c.price,
    size: "1 kg",
    message: "",
  });
  save();
  alert("Added to cart");
}
function showCart() {
  let out = "",
    total = 0;
  cart
    .filter((x) => currentUser && x.email === currentUser.email)
    .forEach((x, i) => {
      total += x.price;
      out += `<div class="card">${x.name} • ₹${x.price} • ${x.size}<button onclick="removeCart(${i})">Remove</button></div>`;
    });
  $("cartList").innerHTML = out || "Cart is empty.";
  $("cartList").innerHTML += out ? `<p><b>Total: ₹${total}</b></p>` : "";
}
function removeCart(i) {
  cart.splice(i, 1);
  save();
  showCart();
}
function checkout() {
  if (!currentUser) return alert("Login first");
  let items = cart.filter((x) => x.email === currentUser.email);
  if (!items.length) return alert("Cart empty");
  openModal(
    `<h2>Shipping Address</h2><label>Name<input id="shipName"></label><label>Phone<input id="shipPhone"></label><label>Address<textarea id="shipAddress"></textarea></label><label>Delivery Date<input id="deliveryDate" type="date"></label><button onclick="placeOrder()">Pay & Place Order</button>`,
  );
}
function placeOrder() {
  let address = $("shipAddress").value,
    date = $("deliveryDate").value;
  if (!address || !date) return alert("Fill address and date");
  let items = cart.filter((x) => x.email === currentUser.email),
    total = items.reduce((a, x) => a + x.price, 0);
  orders.unshift({
    id: "CA" + Date.now(),
    email: currentUser.email,
    items: items.map((x) => x.name).join(", "),
    address,
    date,
    total,
    status: "Confirmed",
    shipping: "Processing",
  });
  cart = cart.filter((x) => x.email !== currentUser.email);
  save();
  closeModal();
  alert("Order placed. Demo payment successful.");
  show("orders");
}
function showOrders() {
  let out = "";
  orders
    .filter((o) => currentUser && o.email === currentUser.email)
    .forEach(
      (o) =>
        (out += `<div class="card"><b>Order ${o.id}</b><br>${o.items}<br>Total ₹${o.total}<br>Delivery: ${o.date}<br>Status: ${o.status} • Shipping: ${o.shipping}</div>`),
    );
  $("orderList").innerHTML = out || "No orders.";
}
function adminLogin(e) {
  e.preventDefault();
  let f = new FormData(e.target);
  if (f.get("user") === "admin" && f.get("pass") === "admin123")
    $("adminArea").classList.remove("hidden");
  else alert("Wrong login");
}
function addCake() {
  let c = {
    id: Date.now(),
    name: $("cakeName").value,
    category: $("cakeCategory").value,
    price: Number($("cakePrice").value),
    desc: $("cakeDesc").value,
  };
  if (!c.name || c.price < 1) return alert("Fill cake details");
  cakes.push(c);
  save();
  showAdmin();
}
function showAdmin() {
  $("adminCakes").innerHTML = cakes
    .map(
      (c) =>
        `<div class="card">${c.name} • ${c.category} • ₹${c.price} <button onclick="deleteCake(${c.id})">Delete</button></div>`,
    )
    .join("");
  $("adminOrders").innerHTML = orders
    .map(
      (o) =>
        `<div class="card">${o.id} • ${o.items} • ${o.status}<button onclick="updateOrder('${o.id}')">Update Status</button></div>`,
    )
    .join("");
}
function deleteCake(id) {
  cakes = cakes.filter((c) => c.id !== id);
  save();
  showAdmin();
}
function updateOrder(id) {
  let o = orders.find((x) => x.id === id),
    s = prompt("Status: Confirmed, Preparing, Delivered", o.shipping);
  if (s) {
    o.shipping = s;
    save();
    showAdmin();
  }
}
function openModal(h) {
  $("modalContent").innerHTML = h;
  $("modal").classList.remove("hidden");
}
function closeModal() {
  $("modal").classList.add("hidden");
}
window.onload = () => {
  showCakes();
  showAdmin();
};
