const form = document.getElementById("expense-form");
const list = document.getElementById("expense-list");
const totalEl = document.getElementById("total");

let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

function saveAndRender() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
  render();
}

function render() {
  list.innerHTML = "";
  let total = 0;

  expenses.forEach((exp, index) => {
    total += exp.amount;
    const li = document.createElement("li");
    li.innerHTML = `
      <div>
        <strong>${exp.title}</strong><br>
        <small>${exp.category} • ${exp.date}</small>
      </div>
      <div>
        ₹${exp.amount}
        <button class="delete" onclick="deleteExpense(${index})">X</button>
      </div>
    `;
    list.appendChild(li);
  });

  totalEl.textContent = total;
}

function deleteExpense(index) {
  expenses.splice(index, 1);
  saveAndRender();
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const expense = {
    title: document.getElementById("title").value,
    amount: Number(document.getElementById("amount").value),
    category: document.getElementById("category").value,
    date: document.getElementById("date").value,
  };
  expenses.push(expense);
  saveAndRender();
  form.reset();
});

render();