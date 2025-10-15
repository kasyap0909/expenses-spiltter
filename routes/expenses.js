const express = require("express");
const router = express.Router();
const Expense = require("../models/Expense");

// ------------------- Add Expense -------------------
router.post("/", async (req, res) => {
  try {
    const expense = new Expense(req.body);
    await expense.save();
    res.json(expense);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------- Get All Expenses -------------------
router.get("/", async (req, res) => {
  const expenses = await Expense.find();
  res.json(expenses);
});

// ------------------- Get Balance Summary -------------------
router.get("/summary", async (req, res) => {
  const expenses = await Expense.find();
  const balances = {};

  expenses.forEach(exp => {
    const split = exp.amount / exp.participants.length;
    exp.participants.forEach(p => {
      balances[p] = (balances[p] || 0) - split;
    });
    balances[exp.paidBy] += exp.amount;
  });

  res.json(balances);
});

// ------------------- Settlement Suggestion -------------------
router.get("/settlement", async (req, res) => {
  const expenses = await Expense.find();
  const balances = {};

  // Calculate balances
  expenses.forEach(exp => {
    const split = exp.amount / exp.participants.length;
    exp.participants.forEach(p => {
      balances[p] = (balances[p] || 0) - split;
    });
    balances[exp.paidBy] += exp.amount;
  });

  let creditors = [];
  let debtors = [];

  for (let person in balances) {
    if (balances[person] > 0) creditors.push({ name: person, amount: balances[person] });
    else if (balances[person] < 0) debtors.push({ name: person, amount: -balances[person] });
  }

  let settlements = [];

  // Greedy matching of debtors and creditors
  while (creditors.length && debtors.length) {
    creditors.sort((a, b) => b.amount - a.amount);
    debtors.sort((a, b) => b.amount - a.amount);

    let creditor = creditors[0];
    let debtor = debtors[0];
    let amount = Math.min(creditor.amount, debtor.amount);

    settlements.push(`${debtor.name} pays ₹${amount} to ${creditor.name}`);

    creditor.amount -= amount;
    debtor.amount -= amount;

    if (creditor.amount === 0) creditors.shift();
    if (debtor.amount === 0) debtors.shift();
  }

  res.json({ balances, settlements });
});

// ------------------- Export Router -------------------
module.exports = router;
