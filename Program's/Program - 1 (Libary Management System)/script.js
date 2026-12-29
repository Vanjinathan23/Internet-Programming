// Library Management System - compact JavaScript
const $ = id => document.getElementById(id);
const load = (key, fallback) => JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
const save = () => {
    localStorage.setItem("libUsers", JSON.stringify(users));
    localStorage.setItem("libBooks", JSON.stringify(books));
    localStorage.setItem("libRecords", JSON.stringify(records));
    localStorage.setItem("libMaterials", JSON.stringify(materials));
};
const safe = value => String(value ?? "").replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const find = (array, key, value) => array.find(item => item[key] === value);
const date = value => new Date(value).toLocaleDateString();
const fine = record => {
    const end = record.returned && record.returnDate ? new Date(record.returnDate) : new Date();
    return Math.max(0, Math.floor((end - new Date(record.dueDate)) / 86400000)) * 5;
};

let users = load("libUsers", []);
let books = load("libBooks", []);
let records = load("libRecords", []);
let materials = load("libMaterials", []);
let currentUser = null;

// Pages and login
function showPage(name) {
    document.querySelectorAll(".page").forEach(page => page.classList.remove("active"));
    $(name).classList.add("active");
    window.scrollTo(0, 0);
    if (name === "catalog") showCatalog();
}

function authTab(name) {
    $("loginForm").classList.toggle("hidden", name !== "login");
    $("registerForm").classList.toggle("hidden", name !== "register");
    $("loginTab").classList.toggle("active", name === "login");
    $("registerTab").classList.toggle("active", name === "register");
}

function register() {
    const name = $("regName").value.trim();
    const username = $("regUser").value.trim().toLowerCase();
    const email = $("regEmail").value.trim();
    const password = $("regPass").value;
    if (!name || !username || !email || !password) {
        $("authMessage").textContent = "Please fill all registration details.";
        return;
    }
    if (find(users, "username", username)) {
        $("authMessage").textContent = "That username already exists.";
        return;
    }
    users.push({ name, username, email, password });
    save();
    $("authMessage").textContent = "Registration successful. Please login.";
    authTab("login");
}

function login() {
    const username = $("loginUser").value.trim().toLowerCase();
    const password = $("loginPass").value;
    if (username === "admin" && password === "admin123") {
        currentUser = { role: "admin", username: "admin", name: "Librarian" };
        showDashboard();
        return;
    }
    const user = users.find(item => item.username === username && item.password === password);
    if (!user) {
        $("authMessage").textContent = "Invalid username or password.";
        return;
    }
    currentUser = { ...user, role: "student" };
    showDashboard();
}

function showDashboard() {
    $("loginNav").classList.add("hidden");
    $("dashboardNav").classList.remove("hidden");
    $("logoutNav").classList.remove("hidden");
    openDashboard();
}

function openDashboard() {
    if (!currentUser) return showPage("auth");
    showPage(currentUser.role === "admin" ? "admin" : "student");
    currentUser.role === "admin" ? refreshAdmin() : refreshStudent();
}

function logout() {
    currentUser = null;
    $("loginNav").classList.remove("hidden");
    $("dashboardNav").classList.add("hidden");
    $("logoutNav").classList.add("hidden");
    showPage("home");
}

// Catalog and details
function showCatalog() {
    const query = $("catalogSearch").value.toLowerCase();
    const result = books.filter(book =>
        `${book.title} ${book.author} ${book.category} ${book.isbn}`.toLowerCase().includes(query));
    $("catalogGrid").innerHTML = result.length ? result.map(book =>
        `<div class="book-card">
            <h3>${safe(book.title)}</h3><p>${safe(book.author)}</p>
            <p class="muted">${safe(book.category)} • ${book.copies} copies available</p>
            <button onclick="showDetails(${book.id})">View Details</button>
        </div>`).join("") : "<p>No books found.</p>";
}

function studentSearch() {
    const query = $("studentSearch").value.toLowerCase();
    const result = books.filter(book =>
        `${book.title} ${book.author} ${book.category} ${book.isbn}`.toLowerCase().includes(query));
    $("studentResults").innerHTML = result.length ? result.map(book =>
        `<p><b>${safe(book.title)}</b> — ${safe(book.author)} (${book.copies} available)
        <button onclick="showDetails(${book.id})">Details</button></p>`).join("") :
        "<p>No books found.</p>";
}

function showDetails(id) {
    const book = find(books, "id", id);
    if (!book) return;
    $("bookDetail").innerHTML =
        `<h2>${safe(book.title)}</h2><p><b>Author:</b> ${safe(book.author)}</p>
         <p><b>Category:</b> ${safe(book.category)}</p><p><b>ISBN:</b> ${safe(book.isbn)}</p>
         <p><b>Publication Year:</b> ${safe(book.year)}</p>
         <p><b>Available Copies:</b> ${book.copies}</p><p><b>Book ID:</b> ${book.id}</p>`;
    $("bookModal").classList.add("open");
}

function closeModal() {
    $("bookModal").classList.remove("open");
}

// Admin inventory
function addBook() {
    const book = {
        id: Date.now(),
        title: $("bookTitle").value.trim(),
        author: $("bookAuthor").value.trim(),
        category: $("bookCategory").value.trim(),
        isbn: $("bookIsbn").value.trim(),
        copies: Number($("bookCopies").value),
        year: $("bookYear").value.trim()
    };
    if (!book.title || !book.author || !book.category || book.copies < 1) {
        alert("Enter valid book details and at least one copy.");
        return;
    }
    books.push(book);
    save();
    refreshAdmin();
    ["bookTitle", "bookAuthor", "bookCategory", "bookIsbn", "bookCopies", "bookYear"]
        .forEach(id => $(id).value = "");
    alert("Book added.");
}

function showInventory() {
    $("inventory").innerHTML = books.length ?
        `<table><tr><th>ID</th><th>Title</th><th>Author</th><th>Copies</th><th>Actions</th></tr>
        ${books.map(book => `<tr><td>${book.id}</td><td>${safe(book.title)}</td>
        <td>${safe(book.author)}</td><td>${book.copies}</td>
        <td><button onclick="editBook(${book.id})">Update</button>
        <button class="danger" onclick="deleteBook(${book.id})">Delete</button></td></tr>`).join("")}</table>` :
        "No books in inventory.";
}

function editBook(id) {
    const book = find(books, "id", id);
    const title = prompt("Book title", book.title);
    const author = prompt("Author", book.author);
    const copies = prompt("Available copies", book.copies);
    if (title && author && copies !== null && Number(copies) >= 0) {
        Object.assign(book, { title, author, copies: Number(copies) });
        save();
        refreshAdmin();
    }
}

function deleteBook(id) {
    if (!confirm("Delete this book?")) return;
    books = books.filter(book => book.id !== id);
    save();
    refreshAdmin();
}

// Issue and return
function issueBook() {
    const username = $("issueUser").value.trim().toLowerCase();
    const bookId = Number($("issueBook").value);
    const user = find(users, "username", username);
    const book = find(books, "id", bookId);
    if (!user || !book || book.copies < 1) {
        alert("Invalid student, book ID, or no copies available.");
        return;
    }
    if (records.some(r => r.username === username && r.bookId === bookId && !r.returned)) {
        alert("This student already has an active copy.");
        return;
    }
    const issueDate = new Date();
    const dueDate = new Date(issueDate);
    dueDate.setDate(dueDate.getDate() + 14);
    records.push({
        username, bookId, bookName: book.title,
        issueDate: issueDate.toISOString(), dueDate: dueDate.toISOString(), returned: false
    });
    book.copies--;
    save();
    refreshAdmin();
    alert("Book issued. Due in 14 days.");
}

function returnBook() {
    const username = $("issueUser").value.trim().toLowerCase();
    const bookId = Number($("issueBook").value);
    const record = records.find(r => r.username === username && r.bookId === bookId && !r.returned);
    if (!record) return alert("Active borrow record not found.");
    record.returned = true;
    record.returnDate = new Date().toISOString();
    const book = find(books, "id", bookId);
    if (book) book.copies++;
    const amount = fine(record);
    save();
    refreshAdmin();
    alert("Book returned. Fine: ₹" + amount);
}

function quickReturn(index) {
    $("issueUser").value = records[index].username;
    $("issueBook").value = records[index].bookId;
    returnBook();
}

// Student history and profile
function showHistory() {
    const result = records.filter(r => r.username === currentUser.username);
    $("history").innerHTML = result.length ?
        `<table><tr><th>Book</th><th>Issue Date</th><th>Due Date</th><th>Status</th><th>Fine</th></tr>
        ${result.map(r => `<tr><td>${safe(r.bookName)}</td><td>${date(r.issueDate)}</td>
        <td>${date(r.dueDate)}</td><td>${r.returned ? "Returned" : "Borrowed"}</td>
        <td>₹${fine(r)}</td></tr>`).join("")}</table>` : "No borrow history.";
}

function refreshStudent() {
    const result = records.filter(r => r.username === currentUser.username);
    $("studentWelcome").textContent = "Welcome, " + currentUser.name;
    $("studentBorrowed").textContent = result.filter(r => !r.returned).length;
    $("studentFine").textContent = "₹" + result.reduce((sum, r) => sum + fine(r), 0);
    $("studentHistoryCount").textContent = result.length;
    $("profile").innerHTML =
        `<b>Name:</b> ${safe(currentUser.name)}<br><b>Username:</b> ${safe(currentUser.username)}<br>
         <b>Email:</b> ${safe(currentUser.email)}`;
    showHistory();
}

// Admin records
function showAdminRecords() {
    $("adminRecords").innerHTML = records.length ?
        `<table><tr><th>Student</th><th>Book</th><th>Issue</th><th>Due</th><th>Status</th><th>Fine</th><th>Action</th></tr>
        ${records.map((r, index) => `<tr><td>${safe(r.username)}</td><td>${safe(r.bookName)}</td>
        <td>${date(r.issueDate)}</td><td>${date(r.dueDate)}</td>
        <td>${r.returned ? "Returned" : "Borrowed"}</td><td>₹${fine(r)}</td>
        <td>${r.returned ? "" : `<button onclick="quickReturn(${index})">Return</button>`}</td></tr>`).join("")}</table>` :
        "No borrow records.";
}

function refreshAdmin() {
    $("adminBooks").textContent = books.length;
    $("adminIssued").textContent = records.filter(r => !r.returned).length;
    $("adminFine").textContent = "₹" + records.reduce((sum, r) => sum + fine(r), 0);
    showInventory();
    showAdminRecords();
    showAdminMaterials();
}

// Materials
function addMaterial() {
    const material = {
        id: Date.now(),
        name: $("matName").value.trim(),
        year: $("matYear").value,
        semester: $("matSem").value,
        link: $("matLink").value.trim()
    };
    if (!material.name || !material.year || !material.semester || !material.link) {
        alert("Fill all material details.");
        return;
    }
    materials.push(material);
    save();
    refreshAdmin();
    ["matName", "matYear", "matSem", "matLink"].forEach(id => $(id).value = "");
    alert("Material added.");
}

function searchMaterials() {
    const year = $("materialYear").value;
    const semester = $("materialSem").value;
    const result = materials.filter(m => m.year === year && m.semester === semester);
    $("materialResults").innerHTML = result.length ? result.map(m =>
        `<p><b>${safe(m.name)}</b> <a href="${safe(m.link)}" target="_blank">Download</a></p>`).join("") :
        "<p>No materials found.</p>";
}

function showAdminMaterials() {
    $("adminMaterials").innerHTML = materials.length ?
        `<table><tr><th>Name</th><th>Year</th><th>Semester</th><th>Link</th><th>Actions</th></tr>
        ${materials.map(m => `<tr><td>${safe(m.name)}</td><td>${m.year}</td><td>${m.semester}</td>
        <td>${safe(m.link)}</td><td><button onclick="editMaterial(${m.id})">Update</button>
        <button class="danger" onclick="deleteMaterial(${m.id})">Delete</button></td></tr>`).join("")}</table>` :
        "No materials.";
}

function editMaterial(id) {
    const material = find(materials, "id", id);
    const name = prompt("Material name", material.name);
    const year = prompt("Year", material.year);
    const semester = prompt("Semester", material.semester);
    const link = prompt("Link", material.link);
    if (name && year && semester && link) {
        Object.assign(material, { name, year, semester, link });
        save();
        refreshAdmin();
    }
}

function deleteMaterial(id) {
    if (!confirm("Delete material?")) return;
    materials = materials.filter(m => m.id !== id);
    save();
    refreshAdmin();
}

// Contact
function sendContact() {
    const name = $("contactName").value.trim();
    const email = $("contactEmail").value.trim();
    const message = $("contactMessage").value.trim();
    if (!name || !email || !message) {
        $("contactStatus").textContent = "Please fill all contact details.";
        return;
    }
    $("contactStatus").textContent = "Message recorded for the librarian. Thank you.";
    $("contactName").value = "";
    $("contactEmail").value = "";
    $("contactMessage").value = "";
}

// Start
window.onload = () => {
    if (!books.length) {
        books = [
            { id: 101, title: "Introduction to Algorithms", author: "Thomas H. Cormen",
              category: "Computer Science", isbn: "978-0262033848", copies: 3, year: "2009" },
            { id: 102, title: "Database System Concepts", author: "Silberschatz et al.",
              category: "Database", isbn: "978-0073523323", copies: 2, year: "2010" }
        ];
        save();
    }
    showCatalog();
};
