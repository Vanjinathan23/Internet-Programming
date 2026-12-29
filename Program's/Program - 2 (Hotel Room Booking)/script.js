// StayEase Hotel Booking - beginner friendly JavaScript

// Simple helper functions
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
    localStorage.setItem("hotelUsers", JSON.stringify(users));
    localStorage.setItem("hotelRooms", JSON.stringify(rooms));
    localStorage.setItem("hotelBookings", JSON.stringify(bookings));
    localStorage.setItem("hotelPages", JSON.stringify(pages));
    localStorage.setItem("hotelCurrentUser", JSON.stringify(currentUser));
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

function findItem(array, key, value) {
    for (let i = 0; i < array.length; i++) {
        if (array[i][key] === value) {
            return array[i];
        }
    }
    return null;
}

// Default data
let users = loadData("hotelUsers", []);
let rooms = loadData("hotelRooms", [
    { id: "standard", name: "Standard Room", price: 2499, quantity: 12, capacity: 2,
      description: "A comfortable room for a short stay.", amenities: "Free Wi-Fi, Air conditioning, Queen bed" },
    { id: "deluxe", name: "Deluxe Room", price: 3999, quantity: 8, capacity: 2,
      description: "A spacious room with upgraded comfort.", amenities: "Free Wi-Fi, City view, King bed" },
    { id: "suite", name: "Suite Room", price: 6499, quantity: 5, capacity: 3,
      description: "A large suite with a separate living area.", amenities: "Living area, Mini fridge, King bed" },
    { id: "family", name: "Family Room", price: 5499, quantity: 6, capacity: 4,
      description: "A welcoming room with space for the family.", amenities: "Two beds, Extra space, Free Wi-Fi" }
]);
let bookings = loadData("hotelBookings", []);
let currentUser = loadData("hotelCurrentUser", null);
let pages = loadData("hotelPages", {
    roomInfo: "<h2>Room Information</h2><p>StayEase has Standard, Deluxe, Suite and Family rooms. Every room includes clean bedding, air conditioning and friendly hotel service.</p>",
    aboutInfo: "<h2>About Us</h2><p>StayEase is a comfortable hotel for business trips, family holidays and weekend travel.</p>",
    contactInfo: "<h2>Contact Us</h2><p><b>Phone:</b> +91 98765 43210<br><b>Email:</b> stayease@example.com<br><b>Address:</b> Chennai, Tamil Nadu</p>",
    faqInfo: "<h2>Customer Service Q&A</h2><p><b>What time is check-in?</b><br>Check-in starts at 2:00 PM.</p><p><b>Can I cancel?</b><br>You can cancel at least 3 days before arrival.</p>",
    travelInfo: "<h2>Local Travel Guide</h2><p>The hotel is near beaches, shopping areas, restaurants and local bus routes. Ask reception for taxi and travel help.</p>",
    privacyInfo: "<h2>Privacy Policy</h2><p>This lab project stores user and booking data only in your browser localStorage. No real payment or email service is connected.</p>"
});
let activeSearch = null;
let pendingRoomId = "";
let pendingDetails = null;
let pendingTotal = 0;

// Page navigation
function showPage(pageName) {
    let pagesOnScreen = document.querySelectorAll(".page");
    for (let i = 0; i < pagesOnScreen.length; i++) {
        pagesOnScreen[i].classList.remove("active");
    }
    getElement(pageName).classList.add("active");
    window.scrollTo(0, 0);

    if (pageName === "rooms") {
        showRooms();
    }
    if (pageName === "bookings") {
        showBookings();
    }
}

function showInfo(pageId) {
    let articles = document.querySelectorAll(".info-article");
    for (let i = 0; i < articles.length; i++) {
        articles[i].classList.add("hidden");
    }
    getElement(pageId).classList.remove("hidden");
}

function showInformation() {
    let names = ["roomInfo", "aboutInfo", "contactInfo", "faqInfo", "travelInfo", "privacyInfo"];
    for (let i = 0; i < names.length; i++) {
        getElement(names[i]).innerHTML = pages[names[i]];
    }
}

// Dates and room availability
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

function nightsBetween(checkIn, checkOut) {
    let start = new Date(checkIn + "T00:00:00");
    let end = new Date(checkOut + "T00:00:00");
    return Math.round((end - start) / 86400000);
}

function countBookings(roomId, checkIn, checkOut, excludeId) {
    let count = 0;
    for (let i = 0; i < bookings.length; i++) {
        let booking = bookings[i];
        if (booking.roomId === roomId &&
            booking.status === "Confirmed" &&
            booking.id !== excludeId &&
            booking.checkIn < checkOut &&
            booking.checkOut > checkIn) {
            count = count + 1;
        }
    }
    return count;
}

function availableQuantity(room, checkIn, checkOut, excludeId) {
    let used = countBookings(room.id, checkIn, checkOut, excludeId);
    return room.quantity - used;
}

// Search and room cards
function showRooms() {
    let output = "";
    let checkIn = activeSearch ? activeSearch.checkIn : addDays(1);
    let checkOut = activeSearch ? activeSearch.checkOut : addDays(3);

    for (let i = 0; i < rooms.length; i++) {
        let room = rooms[i];
        let available = availableQuantity(room, checkIn, checkOut, null);
        output += '<div class="room-card">';
        output += "<h3>" + safeText(room.name) + "</h3>";
        output += "<p>" + safeText(room.description) + "</p>";
        output += '<p class="amenities"><b>Amenities:</b> ' + safeText(room.amenities) + "</p>";
        output += "<p><b>Capacity:</b> " + room.capacity + " guests</p>";
        output += "<p><b>Available:</b> " + available + " room(s)</p>";
        output += '<div class="room-bottom"><span class="room-price">₹' + room.price + " / night</span>";
        output += '<button onclick="startBooking(\'' + room.id + '\')">Book Now</button></div>';
        output += "</div>";
    }

    getElement("allRooms").innerHTML = output;
}

function showFeaturedRooms() {
    let output = "";
    for (let i = 0; i < rooms.length; i++) {
        let room = rooms[i];
        output += '<div class="room-card"><h3>' + safeText(room.name) + "</h3>";
        output += "<p>" + safeText(room.description) + "</p>";
        output += '<p class="amenities">' + safeText(room.amenities) + "</p>";
        output += '<div class="room-bottom"><span class="room-price">₹' + room.price + ' / night</span>';
        output += '<button onclick="showPage(\'rooms\')">View Room</button></div></div>';
    }
    getElement("featuredRooms").innerHTML = output;
}

function searchRooms(event) {
    event.preventDefault();
    let destination = getElement("destination").value.trim();
    let checkIn = getElement("checkIn").value;
    let checkOut = getElement("checkOut").value;
    let guests = Number(getElement("guests").value);

    if (checkOut <= checkIn) {
        alert("Check-out date must be after check-in date.");
        return;
    }

    activeSearch = { destination: destination, checkIn: checkIn, checkOut: checkOut, guests: guests };
    getElement("searchSummary").textContent =
        destination + " • " + checkIn + " to " + checkOut + " • " + guests + " guest(s)";
    showPage("rooms");
}

// Login and register
function openAccount() {
    if (currentUser !== null) {
        openProfile();
        return;
    }
    openModal(
        '<h2>Login / Register</h2>' +
        '<div class="form-grid">' +
        '<form onsubmit="registerUser(event)" class="full-width"><h3>Register</h3>' +
        '<label>Full Name<input name="name" required></label>' +
        '<label>Email<input name="email" type="email" required></label>' +
        '<label>Password<input name="password" type="password" minlength="4" required></label>' +
        '<button type="submit">Register</button></form>' +
        '<form onsubmit="loginUser(event)" class="full-width"><h3>Login</h3>' +
        '<label>Email<input name="email" type="email" required></label>' +
        '<label>Password<input name="password" type="password" required></label>' +
        '<button type="submit">Login</button></form></div>'
    );
}

function registerUser(event) {
    event.preventDefault();
    let form = new FormData(event.target);
    let name = form.get("name").trim();
    let email = form.get("email").trim().toLowerCase();
    let password = form.get("password");

    if (findItem(users, "email", email) !== null) {
        alert("This email is already registered.");
        return;
    }

    users.push({ name: name, email: email, password: password });
    saveData();
    alert("Registration successful. Please login.");
    closeModal();
}

function loginUser(event) {
    event.preventDefault();
    let form = new FormData(event.target);
    let email = form.get("email").trim().toLowerCase();
    let password = form.get("password");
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

    currentUser = { name: user.name, email: user.email };
    saveData();
    updateUser();
    closeModal();
}

function updateUser() {
    if (currentUser === null) {
        getElement("userName").textContent = "Guest";
        getElement("accountButton").textContent = "Login / Register";
    } else {
        getElement("userName").textContent = currentUser.name;
        getElement("accountButton").textContent = "My Profile";
    }
}

function openProfile() {
    openModal(
        '<h2>My Profile</h2><form onsubmit="saveProfile(event)">' +
        '<label>Full Name<input name="name" value="' + safeText(currentUser.name) + '" required></label>' +
        '<label>Email<input value="' + safeText(currentUser.email) + '" disabled></label>' +
        '<button type="submit">Save Profile</button>' +
        '<button type="button" class="danger" onclick="logout()">Logout</button></form>'
    );
}

function saveProfile(event) {
    event.preventDefault();
    let name = new FormData(event.target).get("name").trim();
    currentUser.name = name;

    for (let i = 0; i < users.length; i++) {
        if (users[i].email === currentUser.email) {
            users[i].name = name;
        }
    }

    saveData();
    updateUser();
    closeModal();
    alert("Profile updated.");
}

function logout() {
    currentUser = null;
    saveData();
    updateUser();
    closeModal();
}

// Booking and demo payment
function startBooking(roomId) {
    if (currentUser === null) {
        alert("Please login or register before booking.");
        openAccount();
        return;
    }

    let room = findItem(rooms, "id", roomId);
    let search = activeSearch;
    if (search === null) {
        search = { destination: "Chennai", checkIn: addDays(1), checkOut: addDays(3), guests: 2 };
    }

    let available = availableQuantity(room, search.checkIn, search.checkOut, null);
    if (available < 1) {
        alert("This room is not available for the selected dates.");
        return;
    }

    openModal(
        '<h2>Book ' + safeText(room.name) + '</h2>' +
        '<div class="notice">' + safeText(search.destination) + " • " + search.checkIn +
        " to " + search.checkOut + " • " + available + " room(s) available.</div>" +
        '<form onsubmit="continuePayment(event,\'' + room.id + '\')">' +
        '<div class="form-grid">' +
        '<label>Guest Name<input name="guestName" value="' + safeText(currentUser.name) + '" required></label>' +
        '<label>Guests<input name="guests" type="number" min="1" max="' + room.capacity + '" value="' + search.guests + '" required></label>' +
        '<label>Check-in<input name="checkIn" type="date" value="' + search.checkIn + '" required></label>' +
        '<label>Check-out<input name="checkOut" type="date" value="' + search.checkOut + '" required></label>' +
        '<label class="full-width">Phone<input name="phone" type="tel" required></label>' +
        '</div><button type="submit">Continue to Payment</button></form>'
    );
}

function continuePayment(event, roomId) {
    event.preventDefault();
    let form = new FormData(event.target);
    let details = {
        guestName: form.get("guestName").trim(),
        guests: Number(form.get("guests")),
        checkIn: form.get("checkIn"),
        checkOut: form.get("checkOut"),
        phone: form.get("phone").trim()
    };
    let room = findItem(rooms, "id", roomId);

    if (details.checkOut <= details.checkIn) {
        alert("Check-out must be after check-in.");
        return;
    }
    if (details.guests > room.capacity) {
        alert("This room allows up to " + room.capacity + " guests.");
        return;
    }
    if (availableQuantity(room, details.checkIn, details.checkOut, null) < 1) {
        alert("Room is not available for these dates.");
        return;
    }

    let nights = nightsBetween(details.checkIn, details.checkOut);
    let total = room.price * nights;
    pendingRoomId = roomId;
    pendingDetails = details;
    pendingTotal = total;
    openModal(
        '<h2>Demo Payment</h2><div class="notice">' +
        '<b>' + safeText(room.name) + '</b><br>' + details.checkIn + " to " + details.checkOut +
        "<br>" + nights + " night(s) × ₹" + room.price +
        '<h2>Total: ₹' + total + '</h2></div>' +
        '<p>This lab project uses a simulated payment screen. No real payment is processed.</p>' +
        '<label>Payment Method<select id="paymentMethod">' +
        '<option>UPI (Demo)</option><option>Card (Demo)</option><option>Net Banking (Demo)</option>' +
        '</select></label><button onclick="confirmBooking()">Pay & Confirm</button>'
    );
}

function confirmBooking() {
    let roomId = pendingRoomId;
    let details = pendingDetails;
    let total = pendingTotal;
    let room = findItem(rooms, "id", roomId);
    let booking = {
        id: "SE" + Date.now(),
        userEmail: currentUser.email,
        guestName: details.guestName,
        phone: details.phone,
        guests: details.guests,
        roomId: roomId,
        roomName: room.name,
        destination: activeSearch ? activeSearch.destination : "Chennai",
        checkIn: details.checkIn,
        checkOut: details.checkOut,
        total: total,
        status: "Confirmed",
        payment: getElement("paymentMethod").value
    };
    bookings.unshift(booking);
    saveData();
    closeModal();
    alert("Booking confirmed. Reference: " + booking.id + ". A real website would send an email.");
    showPage("bookings");
}

// Booking history, change and cancel
function showBookings() {
    let output = "";
    if (currentUser === null) {
        getElement("bookingList").innerHTML =
            '<div class="empty">Please login to view your bookings.<br><button onclick="openAccount()">Login / Register</button></div>';
        return;
    }

    for (let i = 0; i < bookings.length; i++) {
        let booking = bookings[i];
        if (booking.userEmail === currentUser.email) {
            let days = daysUntil(booking.checkIn);
            let canChange = booking.status === "Confirmed" && days >= 3;
            output += '<div class="booking-card">';
            output += '<span class="status ' + (booking.status === "Cancelled" ? "cancelled" : "") + '">' + booking.status + "</span>";
            output += "<h3>" + safeText(booking.roomName) + " - " + safeText(booking.destination) + "</h3>";
            output += "<p>Booking ID: " + booking.id + "</p>";
            output += "<p>" + booking.checkIn + " to " + booking.checkOut + " • " + booking.guests + " guest(s)</p>";
            output += "<p>Total: ₹" + booking.total + "</p>";
            if (canChange) {
                output += '<button onclick="modifyBooking(\'' + booking.id + '\')">Modify</button>';
                output += '<button class="danger" onclick="cancelBooking(\'' + booking.id + '\')">Cancel</button>';
            } else if (booking.status === "Confirmed") {
                output += "<p>Changes and cancellation close 3 days before arrival.</p>";
            }
            output += "</div>";
        }
    }

    if (output === "") {
        output = '<div class="empty">No bookings yet. <button onclick="showPage(\'rooms\')">Explore Rooms</button></div>';
    }
    getElement("bookingList").innerHTML = output;
}

function daysUntil(dateString) {
    let today = new Date(todayString() + "T00:00:00");
    let arrival = new Date(dateString + "T00:00:00");
    return Math.floor((arrival - today) / 86400000);
}

function modifyBooking(id) {
    let booking = findItem(bookings, "id", id);
    if (daysUntil(booking.checkIn) < 3) {
        alert("Modification is allowed only 3 days or more before arrival.");
        return;
    }
    openModal(
        '<h2>Modify Booking</h2><form onsubmit="saveChanges(event,\'' + id + '\')">' +
        '<label>Check-in<input name="checkIn" type="date" value="' + booking.checkIn + '" required></label>' +
        '<label>Check-out<input name="checkOut" type="date" value="' + booking.checkOut + '" required></label>' +
        '<label>Guests<input name="guests" type="number" min="1" max="4" value="' + booking.guests + '" required></label>' +
        '<button type="submit">Save Changes</button></form>'
    );
}

function saveChanges(event, id) {
    event.preventDefault();
    let form = new FormData(event.target);
    let checkIn = form.get("checkIn");
    let checkOut = form.get("checkOut");
    let guests = Number(form.get("guests"));
    let booking = findItem(bookings, "id", id);
    let room = findItem(rooms, "id", booking.roomId);

    if (checkOut <= checkIn) {
        alert("Check-out must be after check-in.");
        return;
    }
    if (guests > room.capacity) {
        alert("Guest count exceeds room capacity.");
        return;
    }
    if (availableQuantity(room, checkIn, checkOut, id) < 1) {
        alert("Room is unavailable for selected dates.");
        return;
    }

    booking.checkIn = checkIn;
    booking.checkOut = checkOut;
    booking.guests = guests;
    booking.total = room.price * nightsBetween(checkIn, checkOut);
    saveData();
    closeModal();
    showBookings();
    alert("Booking updated.");
}

function cancelBooking(id) {
    let booking = findItem(bookings, "id", id);
    if (daysUntil(booking.checkIn) < 3) {
        alert("Cancellation is allowed only 3 days or more before arrival.");
        return;
    }
    if (confirm("Cancel this booking?")) {
        booking.status = "Cancelled";
        saveData();
        showBookings();
    }
}

// Administrator
function openAdmin() {
    openModal(
        '<h2>Administrator Login</h2><form onsubmit="adminLogin(event)">' +
        '<label>Username<input name="username" required></label>' +
        '<label>Password<input name="password" type="password" required></label>' +
        '<p>Demo credentials: admin / admin123</p><button type="submit">Login</button></form>'
    );
}

function adminLogin(event) {
    event.preventDefault();
    let form = new FormData(event.target);
    if (form.get("username") !== "admin" || form.get("password") !== "admin123") {
        alert("Incorrect admin login.");
        return;
    }
    closeModal();
    showPage("admin");
    showAdminTab("rooms");
}

function showAdminTab(tabName) {
    getElement("adminRooms").classList.add("hidden");
    getElement("adminBookings").classList.add("hidden");
    getElement("adminPages").classList.add("hidden");

    if (tabName === "rooms") {
        getElement("adminRooms").classList.remove("hidden");
        showAdminRooms();
    }
    if (tabName === "bookings") {
        getElement("adminBookings").classList.remove("hidden");
        showAdminBookings();
    }
    if (tabName === "pages") {
        getElement("adminPages").classList.remove("hidden");
        showAdminPages();
    }
}

function showAdminRooms() {
    let output = '<h2>Room Quantity and Price</h2><table class="admin-table">';
    output += "<tr><th>Room</th><th>Price</th><th>Quantity</th><th>Action</th></tr>";
    for (let i = 0; i < rooms.length; i++) {
        let room = rooms[i];
        output += "<tr><td>" + safeText(room.name) + "</td><td>₹" + room.price +
            "</td><td>" + room.quantity + '</td><td><button onclick="editRoom(\'' + room.id +
            "')\">Edit</button></td></tr>";
    }
    output += "</table>";
    getElement("adminRooms").innerHTML = output;
}

function editRoom(id) {
    let room = findItem(rooms, "id", id);
    openModal(
        '<h2>Edit ' + safeText(room.name) + '</h2><form onsubmit="saveRoom(event,\'' + id + '\')">' +
        '<label>Price per Night<input name="price" type="number" min="1" value="' + room.price + '" required></label>' +
        '<label>Quantity<input name="quantity" type="number" min="0" value="' + room.quantity + '" required></label>' +
        '<button type="submit">Save</button></form>'
    );
}

function saveRoom(event, id) {
    event.preventDefault();
    let form = new FormData(event.target);
    let room = findItem(rooms, "id", id);
    room.price = Number(form.get("price"));
    room.quantity = Number(form.get("quantity"));
    saveData();
    closeModal();
    showAdminRooms();
    showRooms();
    showFeaturedRooms();
}

function showAdminBookings() {
    let output = '<h2>All Bookings</h2><table class="admin-table">';
    output += "<tr><th>ID</th><th>Guest</th><th>Dates</th><th>Status</th><th>Actions</th></tr>";
    for (let i = 0; i < bookings.length; i++) {
        let booking = bookings[i];
        output += "<tr><td>" + booking.id + "</td><td>" + safeText(booking.guestName) +
            "</td><td>" + booking.checkIn + " to " + booking.checkOut +
            "</td><td>" + booking.status +
            '</td><td><button onclick="adminEditBooking(\'' + booking.id +
            "')\">Edit</button><button class=\"danger\" onclick=\"adminCancelBooking('" +
            booking.id + "')\">Cancel</button></td></tr>";
    }
    output += "</table>";
    getElement("adminBookings").innerHTML = output;
}

function adminEditBooking(id) {
    let booking = findItem(bookings, "id", id);
    openModal(
        '<h2>Edit Booking</h2><form onsubmit="saveAdminBooking(event,\'' + id + '\')">' +
        '<label>Guest Name<input name="guestName" value="' + safeText(booking.guestName) + '" required></label>' +
        '<label>Check-in<input name="checkIn" type="date" value="' + booking.checkIn + '" required></label>' +
        '<label>Check-out<input name="checkOut" type="date" value="' + booking.checkOut + '" required></label>' +
        '<label>Status<select name="status"><option>Confirmed</option><option>Cancelled</option></select></label>' +
        '<button type="submit">Update Booking</button></form>'
    );
}

function saveAdminBooking(event, id) {
    event.preventDefault();
    let form = new FormData(event.target);
    let booking = findItem(bookings, "id", id);
    let room = findItem(rooms, "id", booking.roomId);
    let checkIn = form.get("checkIn");
    let checkOut = form.get("checkOut");
    if (checkOut <= checkIn) {
        alert("Invalid dates.");
        return;
    }
    booking.guestName = form.get("guestName").trim();
    booking.checkIn = checkIn;
    booking.checkOut = checkOut;
    booking.status = form.get("status");
    booking.total = room.price * nightsBetween(checkIn, checkOut);
    saveData();
    closeModal();
    showAdminBookings();
}

function adminCancelBooking(id) {
    if (confirm("Cancel this booking as administrator?")) {
        let booking = findItem(bookings, "id", id);
        booking.status = "Cancelled";
        saveData();
        showAdminBookings();
    }
}

function showAdminPages() {
    let output = '<h2>Edit Static Pages</h2>';
    output += '<label>Choose Page<select id="pageChoice">';
    output += '<option value="roomInfo">Room Information</option>';
    output += '<option value="aboutInfo">About Us</option>';
    output += '<option value="contactInfo">Contact Us</option>';
    output += '<option value="faqInfo">Customer Service Q&A</option>';
    output += '<option value="travelInfo">Local Travel Guide</option>';
    output += '<option value="privacyInfo">Privacy Policy</option>';
    output += '</select></label>';
    output += '<label>Page HTML<textarea id="pageText"></textarea></label>';
    output += '<button onclick="loadPageText()">Load Page</button>';
    output += '<button onclick="savePageText()">Save Page</button>';
    getElement("adminPages").innerHTML = output;
}

function loadPageText() {
    let name = getElement("pageChoice").value;
    getElement("pageText").value = pages[name];
}

function savePageText() {
    let name = getElement("pageChoice").value;
    let text = getElement("pageText").value;
    if (text.trim() === "") {
        alert("Page cannot be empty.");
        return;
    }
    pages[name] = text;
    saveData();
    showInformation();
    alert("Static page updated.");
}

// Modal
function openModal(html) {
    getElement("modalContent").innerHTML = html;
    getElement("modal").classList.remove("hidden");
}

function closeModal() {
    getElement("modal").classList.add("hidden");
}

// Start website
window.onload = function () {
    getElement("checkIn").min = todayString();
    getElement("checkIn").value = addDays(1);
    getElement("checkOut").min = addDays(2);
    getElement("checkOut").value = addDays(3);
    getElement("searchForm").onsubmit = searchRooms;
    showFeaturedRooms();
    showRooms();
    showInformation();
    updateUser();
};
