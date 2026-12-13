/**
 * Equal-split balance calculator.
 * Positive = others owe this person; negative = this person owes others.
 */
export function calculateBalances(members, expenses) {
  const balances = Object.fromEntries(members.map((m) => [m, 0]));

  for (const expense of expenses) {
    const people = expense.splitAmong?.length
      ? expense.splitAmong
      : members;
    if (!people.length) continue;

    const share = expense.amount / people.length;
    balances[expense.paidBy] = (balances[expense.paidBy] ?? 0) + expense.amount;

    for (const person of people) {
      balances[person] = (balances[person] ?? 0) - share;
    }
  }

  // Round to 2 decimals to avoid float noise in the UI
  for (const key of Object.keys(balances)) {
    balances[key] = Math.round(balances[key] * 100) / 100;
  }

  return balances;
}

/**
 * Turn net balances into simple settle-up suggestions (A pays B).
 */
export function suggestSettlements(balances) {
  const debtors = [];
  const creditors = [];

  for (const [name, amount] of Object.entries(balances)) {
    if (amount < -0.009) debtors.push({ name, amount: -amount });
    if (amount > 0.009) creditors.push({ name, amount });
  }

  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const settlements = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amount, creditors[j].amount);
    const rounded = Math.round(pay * 100) / 100;

    if (rounded > 0) {
      settlements.push({
        from: debtors[i].name,
        to: creditors[j].name,
        amount: rounded,
      });
    }

    debtors[i].amount = Math.round((debtors[i].amount - pay) * 100) / 100;
    creditors[j].amount = Math.round((creditors[j].amount - pay) * 100) / 100;

    if (debtors[i].amount <= 0.009) i += 1;
    if (creditors[j].amount <= 0.009) j += 1;
  }

  return settlements;
}
