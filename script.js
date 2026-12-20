// ---------- Find elements ----------
const authBox = document.getElementById("authBox");
const app = document.getElementById("app");
const authForm = document.getElementById("authForm");
const authTitle = document.getElementById("authTitle");
const authBtn = document.getElementById("authBtn");
const authMsg = document.getElementById("authMsg");
const switchMode = document.getElementById("switchMode");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const welcome = document.getElementById("welcome");
const themeBtn = document.getElementById("themeBtn");
const logoutBtn = document.getElementById("logoutBtn");

const form = document.getElementById("expenseForm");
const nameInput = document.getElementById("name");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("date");
const categoryInput = document.getElementById("category");
const budgetInput = document.getElementById("budget");
const budgetStatus = document.getElementById("budgetStatus");
const searchInput = document.getElementById("search");
const filterInput = document.getElementById("filterCategory");
const list = document.getElementById("expenseList");
const summary = document.getElementById("categorySummary");
const totalEl = document.getElementById("total");
const countEl = document.getElementById("count");
const emptyMsg = document.getElementById("emptyMsg");

// ---------- Variables ----------
let currentUser = localStorage.getItem("currentUser");
let signupMode = false;
let expenses = [];
let budget = 0;
let pieChart = null;
let budgetChart = null;
const colors = ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF", "#FF9F40", "#8E8E93"];

// Copy categories into the filter dropdown
[...categoryInput.options].forEach(o => {
    filterInput.add(new Option(o.text, o.text));
});

// ---------- Dark mode ----------
function applyTheme() {
    const dark = localStorage.getItem("theme") === "dark";
    document.body.classList.toggle("dark", dark);
    themeBtn.textContent = dark ? "☀️" : "🌙";
}

themeBtn.addEventListener("click", () => {
    const dark = localStorage.getItem("theme") === "dark";
    localStorage.setItem("theme", dark ? "light" : "dark");
    applyTheme();
    if (currentUser) render(); // redraw charts with new text colour
});

// ---------- Login / Register ----------
switchMode.addEventListener("click", (e) => {
    e.preventDefault();
    signupMode = !signupMode;
    authTitle.textContent = signupMode ? "Create Account" : "Login";
    authBtn.textContent = signupMode ? "Sign Up" : "Login";
    switchMode.textContent = signupMode
        ? "Already have an account? Login"
        : "New here? Create an account";
    authMsg.textContent = "";
});

authForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = usernameInput.value.trim();
    const pass = passwordInput.value;
    const users = JSON.parse(localStorage.getItem("users")) || {};

    if (signupMode) {
        if (users[user]) {
            authMsg.textContent = "That username is already taken.";
            return;
        }
        users[user] = pass;
        localStorage.setItem("users", JSON.stringify(users));
    } else if (users[user] !== pass) {
        authMsg.textContent = "Wrong username or password.";
        return;
    }

    currentUser = user;
    localStorage.setItem("currentUser", user);
    authForm.reset();
    authMsg.textContent = "";
    showApp();
});

logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("currentUser");
    currentUser = null;
    showApp();
});

function showApp() {
    if (currentUser) {
        authBox.hidden = true;
        app.hidden = false;
        welcome.textContent = "Hi, " + currentUser;
        // each user has their own data
        expenses = JSON.parse(localStorage.getItem("expenses_" + currentUser)) || [];
        budget = Number(localStorage.getItem("budget_" + currentUser)) || 0;
        budgetInput.value = budget || "";
        render();
    } else {
        authBox.hidden = false;
        app.hidden = true;
    }
}

// ---------- Draw everything ----------
function render() {
    const text = searchInput.value.toLowerCase();
    const cat = filterInput.value;

    // Expense list (filtered)
    list.innerHTML = "";
    const shown = expenses.filter(e =>
        e.name.toLowerCase().includes(text) &&
        (cat === "All" || e.category === cat)
    );
    shown.forEach(e => {
        const li = document.createElement("li");
        li.textContent = `${e.date} | ${e.name} (${e.category}) - ₹${e.amount} `;
        const del = document.createElement("button");
        del.textContent = "Delete";
        del.onclick = () => {
            expenses = expenses.filter(x => x !== e);
            save();
        };
        li.appendChild(del);
        list.appendChild(li);
    });
    emptyMsg.hidden = shown.length > 0;

    // Totals and category summary
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    totalEl.textContent = total.toFixed(2);
    countEl.textContent = expenses.length;

    const byCategory = {};
    expenses.forEach(e => {
        byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
    });
    summary.innerHTML = "";
    for (const c in byCategory) {
        const li = document.createElement("li");
        li.textContent = `${c}: ₹${byCategory[c].toFixed(2)}`;
        summary.appendChild(li);
    }

    // Budget status
    if (budget > 0) {
        const left = budget - total;
        budgetStatus.textContent = left >= 0
            ? `₹${left.toFixed(2)} left`
            : `Over budget by ₹${Math.abs(left).toFixed(2)}!`;
    } else {
        budgetStatus.textContent = "";
    }

    // Charts (text colour changes with dark mode)
    Chart.defaults.color = document.body.classList.contains("dark") ? "#eeeeee" : "#555555";

    if (pieChart) pieChart.destroy();
    pieChart = new Chart(document.getElementById("pieChart"), {
        type: "pie",
        data: {
            labels: Object.keys(byCategory),
            datasets: [{ data: Object.values(byCategory), backgroundColor: colors }]
        }
    });

    if (budgetChart) budgetChart.destroy();
    const spent = Math.min(total, budget || total);
    const remaining = budget > total ? budget - total : 0;
    budgetChart = new Chart(document.getElementById("budgetChart"), {
        type: "doughnut",
        data: {
            labels: ["Spent", "Left"],
            datasets: [{ data: [spent, remaining], backgroundColor: ["#e74c3c", "#2ecc71"] }]
        }
    });
}

function save() {
    localStorage.setItem("expenses_" + currentUser, JSON.stringify(expenses));
    render();
}

// ---------- Events ----------
form.addEventListener("submit", (e) => {
    e.preventDefault();
    expenses.push({
        name: nameInput.value.trim(),
        amount: parseFloat(amountInput.value),
        date: dateInput.value,
        category: categoryInput.value
    });
    form.reset();
    save();
});

budgetInput.addEventListener("input", () => {
    budget = Number(budgetInput.value) || 0;
    localStorage.setItem("budget_" + currentUser, budget);
    render();
});

searchInput.addEventListener("input", render);
filterInput.addEventListener("change", render);

document.getElementById("clearAll").addEventListener("click", () => {
    if (confirm("Delete all expenses?")) {
        expenses = [];
        save();
    }
});

// ---------- Start ----------
applyTheme();
showApp();