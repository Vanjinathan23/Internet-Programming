// Beginner-friendly Beauty Parlour Appointment Booking

function getElement(id) {
  return document.getElementById(id);
}

function loadData(name, defaultValue) {
  let saved = localStorage.getItem(name);
  if (saved === null) {
    return defaultValue;
  }
  return JSON.parse(saved);
}

function saveData() {
  localStorage.setItem("beautyUsers", JSON.stringify(users));
  localStorage.setItem("beautyServices", JSON.stringify(services));
  localStorage.setItem("beautyStylists", JSON.stringify(stylists));
  localStorage.setItem("beautyReservations", JSON.stringify(reservations));
  localStorage.setItem("beautyFeedback", JSON.stringify(feedback));
  localStorage.setItem("beautyCurrentUser", JSON.stringify(currentUser));
}

function findItem(array, key, value) {
  for (let i = 0; i < array.length; i++) {
    if (array[i][key] === value) {
      return array[i];
    }
  }
  return null;
}

function safeText(value) {
  return String(value).replace(/[&<>"']/g, function (character) {
    if (character === "&") return "&amp;";
    if (character === "<") return "&lt;";
    if (character === ">") return "&gt;";
    if (character === '"') return "&quot;";
    return "&#39;";
  });
}

let users = loadData("beautyUsers", []);
let services = loadData("beautyServices", [
  { id: "haircut", name: "Hair Cut & Styling", price: 500, duration: 60 },
  { id: "facial", name: "Glow Facial", price: 900, duration: 60 },
  { id: "bridal", name: "Bridal Makeup", price: 4500, duration: 120 },
  { id: "manicure", name: "Manicure", price: 400, duration: 45 },
]);
let stylists = loadData("beautyStylists", [
  { id: "maya", name: "Maya", specialty: "Hair & Makeup" },
  { id: "rina", name: "Rina", specialty: "Facial & Skin" },
  { id: "sana", name: "Sana", specialty: "Nails & Bridal" },
]);
let reservations = loadData("beautyReservations", []);
let feedback = loadData("beautyFeedback", []);
let currentUser = loadData("beautyCurrentUser", null);
let selectedTime = "";
let selectedServiceId = "";
let selectedStylistId = "";
let requestedServiceId = "";

// Navigation
function showPage(pageName) {
  let pages = document.querySelectorAll(".page");
  for (let i = 0; i < pages.length; i++) {
    pages[i].classList.remove("active");
  }
  getElement(pageName).classList.add("active");
  window.scrollTo(0, 0);

  if (pageName === "services") {
    showServices();
  }
  if (pageName === "calendar") {
    prepareCalendar();
  }
  if (pageName === "account") {
    showAccount();
  }
}

// Customer account
function register(event) {
  event.preventDefault();
  let form = new FormData(event.target);
  let email = form.get("email").trim().toLowerCase();
  if (findItem(users, "email", email) !== null) {
    alert("Email already registered.");
    return;
  }
  users.push({
    name: form.get("name").trim(),
    phone: form.get("phone").trim(),
    email: email,
    password: form.get("pass"),
  });
  saveData();
  alert("Registration successful. Please login.");
  event.target.reset();
}

function login(event) {
  event.preventDefault();
  let form = new FormData(event.target);
  let email = form.get("email").trim().toLowerCase();
  let password = form.get("pass");
  let user = null;

  for (let i = 0; i < users.length; i++) {
    if (users[i].email === email && users[i].password === password) {
      user = users[i];
    }
  }

  if (user === null) {
    alert("Invalid email or password.");
    return;
  }

  currentUser = user;
  saveData();
  alert("Login successful.");
  showPage("calendar");
}

// Services and calendar
function showServices() {
  let output = "";
  for (let i = 0; i < services.length; i++) {
    let service = services[i];
    output += '<div class="card"><h3>' + safeText(service.name) + "</h3>";
    output += "<p>Duration: " + service.duration + " minutes</p>";
    output += "<p>Price: ₹" + service.price + "</p>";
    output +=
      "<button onclick=\"chooseService('" +
      service.id +
      "')\">Book This Service</button></div>";
  }
  getElement("serviceList").innerHTML = output;
}

function chooseService(serviceId) {
  requestedServiceId = serviceId;
  showPage("calendar");
}

function prepareCalendar() {
  let serviceOptions = "";
  let stylistOptions = "";

  for (let i = 0; i < services.length; i++) {
    serviceOptions +=
      '<option value="' +
      services[i].id +
      '">' +
      safeText(services[i].name) +
      " - ₹" +
      services[i].price +
      "</option>";
  }

  for (let i = 0; i < stylists.length; i++) {
    stylistOptions +=
      '<option value="' +
      stylists[i].id +
      '">' +
      safeText(stylists[i].name) +
      " - " +
      safeText(stylists[i].specialty) +
      "</option>";
  }

  getElement("serviceSelect").innerHTML = serviceOptions;
  getElement("stylistSelect").innerHTML = stylistOptions;
  if (requestedServiceId !== "") {
    getElement("serviceSelect").value = requestedServiceId;
    requestedServiceId = "";
  }
  getElement("bookingDate").min = todayString();
  getElement("bookingDate").value = addDays(1);
  getElement("bookingDate").onchange = showTimeSlots;
  getElement("stylistSelect").onchange = showTimeSlots;
  showTimeSlots();
}

function todayString() {
  let today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  return today.toISOString().slice(0, 10);
}

function addDays(days) {
  let date = new Date();
  date.setDate(date.getDate() + days);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function showTimeSlots() {
  let date = getElement("bookingDate").value;
  let stylistId = getElement("stylistSelect").value;
  let times = [
    "09:00",
    "10:00",
    "11:00",
    "12:00",
    "13:00",
    "14:00",
    "15:00",
    "16:00",
    "17:00",
  ];
  let output = "";

  for (let i = 0; i < times.length; i++) {
    let time = times[i];
    let locked = false;

    for (let j = 0; j < reservations.length; j++) {
      let reservation = reservations[j];
      if (
        reservation.date === date &&
        reservation.time === time &&
        reservation.stylistId === stylistId &&
        reservation.status !== "Cancelled"
      ) {
        locked = true;
      }
    }

    if (locked) {
      output +=
        '<button class="slot locked" disabled>' + time + " - Locked</button>";
    } else {
      output +=
        '<button class="slot" onclick="selectTime(\'' +
        time +
        "')\">" +
        time +
        "</button>";
    }
  }

  getElement("timeSlots").innerHTML = output;
  selectedTime = "";
  getElement("bookingDetails").innerHTML = "";
}

function selectTime(time) {
  selectedTime = time;
  selectedServiceId = getElement("serviceSelect").value;
  selectedStylistId = getElement("stylistSelect").value;
  let service = findItem(services, "id", selectedServiceId);
  let stylist = findItem(stylists, "id", selectedStylistId);
  let date = getElement("bookingDate").value;

  getElement("bookingDetails").innerHTML =
    '<div class="notice"><b>Selected:</b> ' +
    safeText(service.name) +
    " • " +
    safeText(stylist.name) +
    " • " +
    date +
    " • " +
    time +
    "<br><b>Price:</b> ₹" +
    service.price +
    "</div>" +
    '<button onclick="startBooking()">Continue to Payment</button>';
}

// Booking and payment
function startBooking() {
  if (currentUser === null) {
    alert("Please login or register before booking.");
    showPage("auth");
    return;
  }
  let service = findItem(services, "id", selectedServiceId);
  openModal(
    '<h2>Appointment Payment</h2><div class="notice">' +
      safeText(service.name) +
      "<br>Price: ₹" +
      service.price +
      "</div>" +
      '<label>Payment Type<select id="paymentType">' +
      '<option value="full">Full Payment</option>' +
      '<option value="deposit">Partial Deposit (25%)</option></select></label>' +
      '<label>Payment Platform<select id="paymentPlatform">' +
      "<option>Stripe (Demo)</option><option>PayPal (Demo)</option>" +
      "</select></label>" +
      "<p>This lab project uses a demo payment screen. No real payment is processed.</p>" +
      '<button onclick="confirmBooking()">Pay & Confirm Appointment</button>',
  );
}

function confirmBooking() {
  let service = findItem(services, "id", selectedServiceId);
  let paymentType = getElement("paymentType").value;
  let amount = service.price;
  if (paymentType === "deposit") {
    amount = Math.round(service.price * 0.25);
  }

  let reservation = {
    id: "AP" + Date.now(),
    email: currentUser.email,
    customerName: currentUser.name,
    phone: currentUser.phone,
    serviceId: selectedServiceId,
    serviceName: service.name,
    stylistId: selectedStylistId,
    date: getElement("bookingDate").value,
    time: selectedTime,
    price: service.price,
    paymentType: paymentType,
    paidAmount: amount,
    paymentPlatform: getElement("paymentPlatform").value,
    status: "Confirmed",
  };

  reservations.unshift(reservation);
  saveData();
  closeModal();
  alert("Appointment confirmed. Reference: " + reservation.id);
  showPage("account");
}

// Customer account
function showAccount() {
  if (currentUser === null) {
    getElement("profile").innerHTML =
      '<div class="notice">Please login or register.</div>';
    getElement("upcoming").innerHTML = "";
    getElement("history").innerHTML = "";
    return;
  }

  getElement("profile").innerHTML =
    "<b>Name:</b> " +
    safeText(currentUser.name) +
    "<br>" +
    "<b>Email:</b> " +
    safeText(currentUser.email) +
    "<br>" +
    "<b>Phone:</b> " +
    safeText(currentUser.phone);

  let upcomingOutput = "";
  let historyOutput = "";
  let today = todayString();

  for (let i = 0; i < reservations.length; i++) {
    let reservation = reservations[i];
    if (reservation.email === currentUser.email) {
      let html = '<div class="booking-card">';
      html +=
        '<span class="status ' +
        (reservation.status === "Cancelled" ? "cancelled" : "") +
        '">' +
        reservation.status +
        "</span>";
      html += "<h3>" + safeText(reservation.serviceName) + "</h3>";
      html += "<p>" + reservation.date + " • " + reservation.time + "</p>";
      html += "<p>Reference: " + reservation.id + "</p>";
      html +=
        "<p>Paid: ₹" +
        reservation.paidAmount +
        " (" +
        reservation.paymentType +
        ")</p>";

      if (reservation.status === "Confirmed" && reservation.date >= today) {
        html +=
          "<button onclick=\"reschedule('" +
          reservation.id +
          "')\">Reschedule</button>";
        html +=
          '<button class="danger" onclick="cancelReservation(\'' +
          reservation.id +
          "')\">Cancel</button>";
      }
      html += "</div>";

      if (reservation.status === "Confirmed" && reservation.date >= today) {
        upcomingOutput += html;
      } else {
        historyOutput += html;
      }
    }
  }

  getElement("upcoming").innerHTML =
    upcomingOutput || "No upcoming reservations.";
  getElement("history").innerHTML = historyOutput || "No reservation history.";
}

function reschedule(id) {
  let reservation = findItem(reservations, "id", id);
  openModal(
    "<h2>Reschedule Appointment</h2><form onsubmit=\"saveReschedule(event,'" +
      id +
      "')\">" +
      '<label>New Date<input name="date" type="date" min="' +
      todayString() +
      '" value="' +
      reservation.date +
      '" required></label>' +
      '<label>New Time<input name="time" type="time" value="' +
      reservation.time +
      '" required></label>' +
      '<button type="submit">Save Changes</button></form>',
  );
}

function saveReschedule(event, id) {
  event.preventDefault();
  let form = new FormData(event.target);
  let reservation = findItem(reservations, "id", id);
  reservation.date = form.get("date");
  reservation.time = form.get("time");
  saveData();
  closeModal();
  showAccount();
  alert("Reservation rescheduled.");
}

function cancelReservation(id) {
  let reservation = findItem(reservations, "id", id);
  if (confirm("Cancel this appointment?")) {
    reservation.status = "Cancelled";
    saveData();
    showAccount();
  }
}

function sendFeedback() {
  let text = getElement("feedbackText").value.trim();
  if (text === "") {
    alert("Write your feedback.");
    return;
  }
  feedback.push({
    email: currentUser ? currentUser.email : "Guest",
    text: text,
  });
  saveData();
  getElement("feedbackResult").textContent = "Thank you for your feedback.";
  getElement("feedbackText").value = "";
}

// Staff / admin
function staffLogin(event) {
  event.preventDefault();
  let form = new FormData(event.target);
  if (form.get("user") !== "admin" || form.get("pass") !== "admin123") {
    alert("Wrong staff login.");
    return;
  }
  getElement("staffArea").classList.remove("hidden");
  showStaffTab("calendar");
}

function showStaffTab(tabName) {
  getElement("staffCalendar").classList.add("hidden");
  getElement("staffAdd").classList.add("hidden");
  getElement("staffServices").classList.add("hidden");
  getElement("staffFeedback").classList.add("hidden");

  if (tabName === "calendar") {
    getElement("staffCalendar").classList.remove("hidden");
    showStaffCalendar();
  }
  if (tabName === "add") {
    getElement("staffAdd").classList.remove("hidden");
    showStaffAdd();
  }
  if (tabName === "services") {
    getElement("staffServices").classList.remove("hidden");
    showStaffServices();
  }
  if (tabName === "feedback") {
    getElement("staffFeedback").classList.remove("hidden");
    showStaffFeedback();
  }
}

function showStaffCalendar() {
  let output = '<h2>Upcoming Reservations Calendar</h2><table class="table">';
  output +=
    "<tr><th>Date</th><th>Time</th><th>Customer</th><th>Service</th><th>Stylist</th><th>Action</th></tr>";
  for (let i = 0; i < reservations.length; i++) {
    let reservation = reservations[i];
    if (reservation.status !== "Cancelled") {
      let stylist = findItem(stylists, "id", reservation.stylistId);
      output +=
        "<tr><td>" +
        reservation.date +
        "</td><td>" +
        reservation.time +
        "</td><td>" +
        safeText(reservation.customerName) +
        "</td><td>" +
        safeText(reservation.serviceName) +
        "</td><td>" +
        safeText(stylist.name) +
        "</td><td><button onclick=\"staffCall('" +
        reservation.phone +
        "')\">Call / SMS</button></td></tr>";
    }
  }
  output += "</table>";
  getElement("staffCalendar").innerHTML = output;
}

function staffCall(phone) {
  alert("Staff action: call or SMS customer at " + phone);
}

function showStaffAdd() {
  let serviceOptions = "";
  let stylistOptions = "";
  for (let i = 0; i < services.length; i++) {
    serviceOptions +=
      '<option value="' +
      services[i].id +
      '">' +
      safeText(services[i].name) +
      "</option>";
  }
  for (let i = 0; i < stylists.length; i++) {
    stylistOptions +=
      '<option value="' +
      stylists[i].id +
      '">' +
      safeText(stylists[i].name) +
      "</option>";
  }
  getElement("staffAdd").innerHTML =
    '<h2>Add Reservation</h2><form onsubmit="staffAddReservation(event)">' +
    '<input name="name" placeholder="Customer name" required>' +
    '<input name="phone" placeholder="Phone" required>' +
    '<input name="email" type="email" placeholder="Email" required>' +
    '<input name="date" type="date" required>' +
    '<input name="time" type="time" required>' +
    '<select name="service">' +
    serviceOptions +
    "</select>" +
    '<select name="stylist">' +
    stylistOptions +
    "</select>" +
    '<button type="submit">Add Reservation</button></form>';
}

function staffAddReservation(event) {
  event.preventDefault();
  let form = new FormData(event.target);
  let service = findItem(services, "id", form.get("service"));
  reservations.unshift({
    id: "AP" + Date.now(),
    email: form.get("email"),
    customerName: form.get("name"),
    phone: form.get("phone"),
    serviceId: service.id,
    serviceName: service.name,
    stylistId: form.get("stylist"),
    date: form.get("date"),
    time: form.get("time"),
    price: service.price,
    paymentType: "Staff added",
    paidAmount: 0,
    paymentPlatform: "Not paid",
    status: "Confirmed",
  });
  saveData();
  alert("Reservation added.");
  showStaffCalendar();
}

function showStaffServices() {
  let output = "<h2>Manage Services</h2>";
  for (let i = 0; i < services.length; i++) {
    let service = services[i];
    output +=
      '<div class="card">' +
      safeText(service.name) +
      " - ₹" +
      service.price +
      " <button onclick=\"editService('" +
      service.id +
      "')\">Edit</button></div>";
  }
  getElement("staffServices").innerHTML = output;
}

function editService(id) {
  let service = findItem(services, "id", id);
  let price = prompt("New price", service.price);
  if (price !== null && Number(price) >= 0) {
    service.price = Number(price);
    saveData();
    showStaffServices();
  }
}

function showStaffFeedback() {
  let output = "<h2>Customer Feedback</h2>";
  for (let i = 0; i < feedback.length; i++) {
    output +=
      '<div class="card"><b>' +
      safeText(feedback[i].email) +
      "</b><p>" +
      safeText(feedback[i].text) +
      "</p></div>";
  }
  getElement("staffFeedback").innerHTML = output || "No feedback.";
}

// Modal
function openModal(html) {
  getElement("modalContent").innerHTML = html;
  getElement("modal").classList.remove("hidden");
}

function closeModal() {
  getElement("modal").classList.add("hidden");
}

// Start
window.onload = function () {
  showServices();
};
