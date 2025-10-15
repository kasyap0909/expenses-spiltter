// Fetch and display all expenses
async function fetchExpenses() {
  const res = await fetch("/api/expenses");
  const expenses = await res.json();
  
  document.getElementById("expenseList").innerHTML =
    expenses.map(e => `<li>${e.paidBy} paid ₹${e.amount} for ${e.description}</li>`).join("");
}

// Fetch and display balances + settlements
async function fetchSummaryAndSettlements() {
  const res = await fetch("/api/expenses/settlement");
  const data = await res.json();
  
  // ---- Show Balances as Sentences ----
  let summaryText = "";
  for (let person in data.balances) {
    let balance = data.balances[person].toFixed(2); // round to 2 decimals
    if (balance > 0) {
      summaryText += `<li><span style="color:green">${person} should receive ₹${balance}</span></li>`;
    } else if (balance < 0) {
      summaryText += `<li><span style="color:red">${person} owes ₹${Math.abs(balance)}</span></li>`;
    } else {
      summaryText += `<li><span style="color:gray">${person} is settled up</span></li>`;
    }
  }
  document.getElementById("summary").innerHTML = `<ul>${summaryText}</ul>`;

  // ---- Show Settlements ----
  let settlementList = data.settlements.map(s => `<li>${s}</li>`).join("");
  if (settlementList === "") {
    settlementList = "<li><span style='color:gray'>All settled up 🎉</span></li>";
  }
  document.getElementById("settlements").innerHTML = settlementList;
}

// Handle form submit
document.getElementById("expenseForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const data = {
    description: document.getElementById("desc").value,
    amount: parseFloat(document.getElementById("amount").value),
    paidBy: document.getElementById("paidBy").value,
    participants: document.getElementById("participants").value.split(",").map(p => p.trim())
  };

  await fetch("/api/expenses", { 
    method: "POST", 
    headers: { "Content-Type": "application/json" }, 
    body: JSON.stringify(data) 
  });

  // Refresh UI
  fetchExpenses();
  fetchSummaryAndSettlements();

  // Clear form
  document.getElementById("expenseForm").reset();
});

// Initial load
fetchExpenses();
fetchSummaryAndSettlements();
