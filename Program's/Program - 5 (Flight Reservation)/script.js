// Beginner-friendly Flight Reservation
const $ = (id) => document.getElementById(id),
  load = (k, d) => JSON.parse(localStorage.getItem(k) || JSON.stringify(d));
const save = () => {
  localStorage.setItem("flightUsers", JSON.stringify(users));
  localStorage.setItem("flightFlights", JSON.stringify(flights));
  localStorage.setItem("flightTickets", JSON.stringify(tickets));
  localStorage.setItem("flightFeedback", JSON.stringify(feedback));
  localStorage.setItem("flightUser", JSON.stringify(currentUser));
};
let users = load("flightUsers", []),
  flights = load("flightFlights", [
    {
      id: 1,
      name: "SkyFly Air",
      route: "Chennai - Delhi",
      time: "07:00",
      seats: 50,
      fare: 5500,
    },
    {
      id: 2,
      name: "Blue Wings",
      route: "Chennai - Mumbai",
      time: "18:30",
      seats: 40,
      fare: 4200,
    },
  ]),
  tickets = load("flightTickets", []),
  feedback = load("flightFeedback", []),
  currentUser = load("flightUser", null);
function show(id) {
  document
    .querySelectorAll(".page")
    .forEach((p) => p.classList.remove("active"));
  $(id).classList.add("active");
  if (id === "tickets") showTickets();
  if (id === "search") searchFlight();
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
function searchFlight() {
  let from = $("from").value.toLower(),
    to = $("to").value.toLower(),
    date = $("date").value,
    out = "";
  flights.forEach((f) => {
    if (
      (!from && !to) ||
      (f.route.toLower().includes(from) && f.route.toLower().includes(to))
    ) {
      out += `<div class="card"><h3>${f.name}</h3><p>${f.route} • ${f.time} • ${f.seats} seats • ₹${f.fare}</p><button onclick="book(${f.id},'${date}')">Book Ticket</button></div>`;
    }
  });
  $("flightList").innerHTML = out || "No flights.";
}
function book(id, date) {
  if (!currentUser) return alert("Login first");
  let f = flights.find((x) => x.id === id);
  openModal(
    `<h2>${f.name}</h2><label>Passenger<input id="passenger"></label><label>Seat<input id="seat" type="number" min="1" max="${f.seats}"></label><label>Class<select id="travelClass"><option>Economy</option><option>Business</option></select></label><button onclick="payFlight(${id},'${date}')">Pay & Confirm</button>`,
  );
}
function payFlight(id, date) {
  let p = $("passenger").value,
    s = $("seat").value,
    c = $("travelClass").value;
  if (!p || !s) return alert("Fill details");
  let f = flights.find((x) => x.id === id),
    pnr = "FL" + Date.now();
  tickets.unshift({
    pnr,
    email: currentUser.email,
    flight: f.name,
    date,
    passenger: p,
    seat: s,
    class: c,
    status: "Confirmed",
    total: f.fare,
  });
  save();
  closeModal();
  alert("E-ticket confirmed. PNR: " + pnr);
  show("tickets");
}
function showTickets() {
  let out = "";
  tickets
    .filter((t) => currentUser && t.email === currentUser.email)
    .forEach(
      (t) =>
        (out += `<div class="card"><b>${t.flight}</b> • PNR ${t.pnr}<br>${t.date} • Seat ${t.seat} • ${t.class}<br>Status: ${t.status}<br><button onclick="cancelFlight('${t.pnr}')">Cancel Ticket</button><button onclick="printTicket('${t.pnr}')">Print Ticket</button></div>`),
    );
  $("ticketList").innerHTML = out || "No tickets.";
}
function cancelFlight(pnr) {
  let t = tickets.find((x) => x.pnr === pnr);
  if (t && confirm("Cancel ticket?")) {
    t.status = "Cancelled";
    save();
    showTickets();
  }
}
function printTicket(pnr) {
  let t = tickets.find((x) => x.pnr === pnr);
  openModal(
    `<h2>Flight E-Ticket</h2><p>PNR: ${t.pnr}</p><p>Flight: ${t.flight}</p><p>Passenger: ${t.passenger}</p><p>Date: ${t.date} • Seat ${t.seat} • ${t.class}</p><p>Status: ${t.status}</p><button onclick="window.print()">Print</button>`,
  );
}
function sendFeedback() {
  let text = $("feedbackText").value;
  if (!text) return alert("Write feedback");
  feedback.push({ email: currentUser ? currentUser.email : "Guest", text });
  save();
  $("feedbackResult").textContent = "Feedback submitted.";
  $("feedbackText").value = "";
}
function adminLogin(e) {
  e.preventDefault();
  let f = new FormData(e.target);
  if (f.get("user") === "admin" && f.get("pass") === "admin123")
    $("adminArea").classList.remove("hidden");
  else alert("Wrong login");
}
function addFlight() {
  let f = {
    id: Date.now(),
    name: $("flightName").value,
    route: $("flightRoute").value,
    time: $("flightTime").value,
    seats: Number($("flightSeats").value),
    fare: Number($("flightFare").value),
  };
  if (!f.name || f.seats < 1) return alert("Fill flight details");
  flights.push(f);
  save();
  showAdmin();
}
function showAdmin() {
  $("adminFlights").innerHTML = flights
    .map(
      (f) =>
        `<div class="card">${f.name} • ${f.route} • ${f.seats} seats • ₹${f.fare} <button onclick="deleteFlight(${f.id})">Delete</button></div>`,
    )
    .join("");
}
function deleteFlight(id) {
  flights = flights.filter((f) => f.id !== id);
  save();
  showAdmin();
}
function report() {
  $("report").innerHTML =
    `Tickets: ${tickets.length}<br>Confirmed: ${tickets.filter((t) => t.status === "Confirmed").length}<br>Cancelled: ${tickets.filter((t) => t.status === "Cancelled").length}<br>Feedback: ${feedback.length}`;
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
