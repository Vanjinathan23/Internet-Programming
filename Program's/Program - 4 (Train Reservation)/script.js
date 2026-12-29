// Beginner-friendly Train Reservation
const $ = (id) => document.getElementById(id),
  load = (k, d) => JSON.parse(localStorage.getItem(k) || JSON.stringify(d));
const save = () => {
  localStorage.setItem("trainUsers", JSON.stringify(users));
  localStorage.setItem("trainTrains", JSON.stringify(trains));
  localStorage.setItem("trainTickets", JSON.stringify(tickets));
  localStorage.setItem("trainUser", JSON.stringify(currentUser));
};
let users = load("trainUsers", []),
  trains = load("trainTrains", [
    {
      id: 1,
      name: "Chennai Express",
      route: "Chennai - Bangalore",
      time: "06:30",
      seats: 30,
      fare: 450,
    },
    {
      id: 2,
      name: "Coimbatore Mail",
      route: "Chennai - Coimbatore",
      time: "21:15",
      seats: 25,
      fare: 520,
    },
  ]),
  tickets = load("trainTickets", []),
  currentUser = load("trainUser", null);
function show(id) {
  document
    .querySelectorAll(".page")
    .forEach((p) => p.classList.remove("active"));
  $(id).classList.add("active");
  if (id === "my") showTickets();
  if (id === "search") searchTrain();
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
  show("search");
}
function searchTrain() {
  let from = $("from").value.toLower(),
    to = $("to").value.toLower(),
    date = $("date").value,
    out = "";
  trains.forEach((t) => {
    if (
      (!from && !to) ||
      (t.route.toLower().includes(from) && t.route.toLower().includes(to))
    ) {
      out += `<div class="card"><h3>${t.name}</h3><p>${t.route} • ${t.time} • ${t.seats} seats • ₹${t.fare}</p><button onclick="book(${t.id},'${date}')">Book Ticket</button></div>`;
    }
  });
  $("trainList").innerHTML = out || "No trains.";
}
function book(id, date) {
  if (!currentUser) return alert("Login first");
  let t = trains.find((x) => x.id === id);
  openModal(
    `<h2>${t.name}</h2><label>Passenger Name<input id="passenger"></label><label>Age<input id="age" type="number"></label><label>Seat<input id="seat" type="number" min="1" max="${t.seats}"></label><label>Class<select id="travelClass"><option>Sleeper</option><option>AC 3 Tier</option><option>AC 2 Tier</option></select></label><button onclick="payTrain(${id},'${date}')">Pay & Generate PNR</button>`,
  );
}
function payTrain(id, date) {
  let p = $("passenger").value,
    a = $("age").value,
    s = $("seat").value,
    c = $("travelClass").value;
  if (!p || !a || !s) return alert("Fill details");
  let t = trains.find((x) => x.id === id),
    pnr = "PNR" + Date.now();
  tickets.unshift({
    pnr,
    email: currentUser.email,
    train: t.name,
    date,
    passenger: p,
    age: a,
    seat: s,
    class: c,
    status: "Confirmed",
    refund: 0,
    total: t.fare,
  });
  save();
  closeModal();
  alert("Ticket confirmed. PNR: " + pnr);
  show("my");
}
function showTickets() {
  let out = "";
  tickets
    .filter((t) => currentUser && t.email === currentUser.email)
    .forEach(
      (t) =>
        (out += `<div class="card"><b>${t.train}</b> • PNR ${t.pnr}<br>${t.date} • Seat ${t.seat} • ${t.class}<br>Status: ${t.status}<br><button onclick="cancelTrain('${t.pnr}')">Cancel Ticket</button><button onclick="printTicket('${t.pnr}')">Print Ticket</button></div>`),
    );
  $("tickets").innerHTML = out || "No reservations.";
}
function pnrStatus() {
  let t = tickets.find((x) => x.pnr === $("pnrInput").value);
  $("pnrResult").innerHTML = t
    ? `PNR ${t.pnr}: ${t.status} • ${t.train} • Seat ${t.seat}`
    : "PNR not found.";
}
function cancelTrain(pnr) {
  let t = tickets.find((x) => x.pnr === pnr);
  if (t && confirm("Cancel ticket?")) {
    t.status = "Cancelled";
    t.refund = t.total * 0.5;
    save();
    showTickets();
    alert("Refund ₹" + t.refund);
  }
}
function printTicket(pnr) {
  let t = tickets.find((x) => x.pnr === pnr);
  openModal(
    `<h2>RailBook Ticket</h2><p>PNR: ${t.pnr}</p><p>Train: ${t.train}</p><p>Passenger: ${t.passenger}</p><p>Date: ${t.date} • Seat ${t.seat} • ${t.class}</p><p>Status: ${t.status}</p><button onclick="window.print()">Print</button>`,
  );
}
function adminLogin(e) {
  e.preventDefault();
  let f = new FormData(e.target);
  if (f.get("user") === "admin" && f.get("pass") === "admin123")
    $("adminArea").classList.remove("hidden");
  else alert("Wrong login");
}
function addTrain() {
  let t = {
    id: Date.now(),
    name: $("trainName").value,
    route: $("trainRoute").value,
    time: $("trainTime").value,
    seats: Number($("trainSeats").value),
    fare: Number($("trainFare").value),
  };
  if (!t.name || t.seats < 1) return alert("Fill train details");
  trains.push(t);
  save();
  showAdmin();
}
function showAdmin() {
  $("adminTrains").innerHTML = trains
    .map(
      (t) =>
        `<div class="card">${t.name} • ${t.route} • ${t.seats} seats • ₹${t.fare} <button onclick="deleteTrain(${t.id})">Delete</button></div>`,
    )
    .join("");
}
function deleteTrain(id) {
  trains = trains.filter((t) => t.id !== id);
  save();
  showAdmin();
}
function openModal(h) {
  $("modalContent").innerHTML = h;
  $("modal").classList.remove("hidden");
}
function closeModal() {
  $("modal").classList.add("hidden");
}
window.onload = () => {
  showAdmin();
  $("date").min = new Date().toISOString().slice(0, 10);
};
