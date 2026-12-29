// Beginner-friendly Bus Ticket Booking
const $ = (id) => document.getElementById(id);
const load = (key, d) =>
  JSON.parse(localStorage.getItem(key) || JSON.stringify(d));
const save = () => {
  localStorage.setItem("busUsers", JSON.stringify(users));
  localStorage.setItem("busBuses", JSON.stringify(buses));
  localStorage.setItem("busTickets", JSON.stringify(tickets));
  localStorage.setItem("busNews", JSON.stringify(news));
  localStorage.setItem("busUser", JSON.stringify(currentUser));
};
let users = load("busUsers", []),
  buses = load("busBuses", [
    {
      id: 1,
      name: "Volvo Express",
      route: "Chennai - Bangalore",
      time: "08:00",
      seats: 20,
    },
    {
      id: 2,
      name: "Sleeper Coach",
      route: "Chennai - Coimbatore",
      time: "22:00",
      seats: 16,
    },
  ]),
  tickets = load("busTickets", []),
  news = load("busNews", []),
  currentUser = load("busUser", null),
  selectedSeats = [];
function show(id) {
  document
    .querySelectorAll(".page")
    .forEach((p) => p.classList.remove("active"));
  $(id).classList.add("active");
  if (id === "my") showTickets();
  if (id === "search") searchBus();
}
function register(e) {
  e.preventDefault();
  let f = new FormData(e.target),
    email = f.get("email").toLowerCase();
  if (users.some((u) => u.email === email)) return alert("Email exists");
  users.push({ name: f.get("name"), email, password: f.get("pass") });
  save();
  alert("Registered. Login now.");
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
  alert("Login successful");
  show("search");
}
function searchBus() {
  let from = $("from").value.toLower(),
    to = $("to").value.toLower(),
    date = $("date").value,
    output = "";
  buses.forEach((b) => {
    if (
      (!from && !to) ||
      (b.route.toLower().includes(from) && b.route.toLower().includes(to))
    ) {
      output += `<div class="card"><h3>${b.name}</h3><p>${b.route} • ${b.time} • ${b.seats} seats</p><button onclick="book(${b.id},'${date}')">Select Seats</button></div>`;
    }
  });
  $("busList").innerHTML = output || "No buses found.";
}
function book(id, date) {
  if (!currentUser) return alert("Login first");
  let bus = buses.find((b) => b.id === id);
  selectedSeats = [];
  let seats = "";
  for (let i = 1; i <= bus.seats; i++)
    seats += `<button class="seat" onclick="pickSeat(${i},this)">${i}</button>`;
  openModal(
    `<h2>${bus.name}</h2><p>Select seats</p>${seats}<label>Passenger Name<input id="passenger"></label><label>Phone<input id="phone"></label><button onclick="payTicket(${id},'${date}')">Pay & Book</button>`,
  );
}
function pickSeat(n, b) {
  if (selectedSeats.includes(n)) {
    selectedSeats = selectedSeats.filter((x) => x !== n);
    b.classList.remove("selected");
  } else {
    selectedSeats.push(n);
    b.classList.add("selected");
  }
}
function payTicket(id, date) {
  let name = $("passenger").value,
    phone = $("phone").value;
  if (!name || !phone || !selectedSeats.length)
    return alert("Fill passenger and select seat");
  let bus = buses.find((x) => x.id === id);
  tickets.unshift({
    id: "BUS" + Date.now(),
    email: currentUser.email,
    bus: bus.name,
    route: bus.route,
    date,
    seats: selectedSeats.join(","),
    name,
    phone,
    total: selectedSeats.length * bus.seats,
    status: "Confirmed",
  });
  save();
  closeModal();
  alert("Ticket booked. Demo payment successful.");
  show("my");
}
function showTickets() {
  let out = "";
  tickets
    .filter((t) => currentUser && t.email === currentUser.email)
    .forEach(
      (t) =>
        (out += `<div class="card"><b>${t.bus}</b> • ${t.route}<br>Date: ${t.date} • Seats: ${t.seats}<br>Status: ${t.status}<br><button onclick="cancelTicket('${t.id}')">Cancel Ticket</button><button onclick="comment('${t.bus}')">Comment</button></div>`),
    );
  $("tickets").innerHTML = out || "No tickets.";
}
function cancelTicket(id) {
  let t = tickets.find((x) => x.id === id);
  if (t && confirm("Cancel ticket?")) {
    t.status = "Cancelled";
    save();
    showTickets();
  }
}
function comment(bus) {
  openModal(
    `<h2>Comment on ${bus}</h2><textarea id="commentText"></textarea><button onclick="postComment('${bus}')">Post</button>`,
  );
}
function postComment(bus) {
  let text = $("commentText").value;
  if (text) news.push({ type: "comment", bus, text });
  save();
  closeModal();
  alert("Comment posted");
}
function adminLogin(e) {
  e.preventDefault();
  let f = new FormData(e.target);
  if (f.get("user") === "admin" && f.get("pass") === "admin123")
    $("adminArea").classList.remove("hidden");
  else alert("Wrong admin login");
}
function addBus() {
  let b = {
    id: Date.now(),
    name: $("busName").value,
    route: $("busRoute").value,
    time: $("busTime").value,
    seats: Number($("busSeats").value),
  };
  if (!b.name || !b.route || b.seats < 1) return alert("Fill bus details");
  buses.push(b);
  save();
  showAdminBuses();
}
function showAdminBuses() {
  $("adminBuses").innerHTML = buses
    .map(
      (b) =>
        `<div class="card">${b.name} • ${b.route} • ${b.time} • ${b.seats} seats <button onclick="deleteBus(${b.id})">Delete</button></div>`,
    )
    .join("");
}
function deleteBus(id) {
  buses = buses.filter((b) => b.id !== id);
  save();
  showAdminBuses();
}
function report() {
  let out = `Bookings: ${tickets.length}<br>Confirmed: ${tickets.filter((t) => t.status === "Confirmed").length}<br>Cancelled: ${tickets.filter((t) => t.status === "Cancelled").length}`;
  $("report").innerHTML = out;
}
function addNews() {
  if ($("newsText").value) {
    news.push({ type: "news", text: $("newsText").value });
    save();
    showNews();
  }
}
function showNews() {
  $("news").innerHTML = news
    .map(
      (n) =>
        `<p>${n.type === "comment" ? n.bus + " comment: " : "News: "}${n.text}</p>`,
    )
    .join("");
}
function openModal(html) {
  $("modalContent").innerHTML = html;
  $("modal").classList.remove("hidden");
}
function closeModal() {
  $("modal").classList.add("hidden");
}
window.onload = () => {
  showAdminBuses();
  showNews();
  $("date").min = new Date().toISOString().slice(0, 10);
};
