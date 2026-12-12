// helpers for the surprise meal, pure functions without database access

// totals of a list of items with quantity
export function summarize(items) {
  return items.reduce(
    (sum, i) => ({
      count: sum.count + i.qty,
      price: sum.price + i.price * i.qty,
      calories: sum.calories + i.calories * i.qty,
      protein: sum.protein + i.protein * i.qty,
      carbs: sum.carbs + i.carbs * i.qty,
      fat: sum.fat + i.fat * i.qty,
    }),
    { count: 0, price: 0, calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

// lower is better: close to the calorie goal, enough protein, budget used
function score(totals, { budget, calories, protein }) {
  const calorieGap = Math.abs(totals.calories - calories) / calories;
  const proteinGap =
    protein > 0 ? Math.max(0, protein - totals.protein) / protein : 0;
  const unused = (budget - totals.price) / budget;
  return calorieGap * 2 + proteinGap + unused * 0.3;
}

// shuffled copy of a list
function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// fallback: many random combinations, one of the best three is returned
export function pickWithAlgorithm(menu, goal, tries = 600) {
  const found = [];

  for (let t = 0; t < tries; t++) {
    const order = shuffle(menu);
    const size = 1 + Math.floor(Math.random() * Math.min(5, order.length));
    const chosen = [];
    let spent = 0;

    for (const dish of order.slice(0, size)) {
      let qty = Math.random() < 0.25 ? 2 : 1;
      while (qty > 0 && spent + dish.price * qty > goal.budget) qty--;
      if (qty > 0) {
        chosen.push({ ...dish, qty });
        spent += dish.price * qty;
      }
    }

    if (chosen.length === 0) continue;

    const totals = summarize(chosen);
    found.push({ items: chosen, totals, score: score(totals, goal) });
  }

  found.sort((a, b) => a.score - b.score);
  const top = found.slice(0, 3);
  return top[Math.floor(Math.random() * top.length)] || null;
}

// checks the answer of the ai, null means it cannot be used
export function validateAiPick(raw, menu, goal) {
  if (!raw || !Array.isArray(raw.items)) return null;
  if (raw.items.length === 0 || raw.items.length > 8) return null;

  const items = [];

  for (const entry of raw.items) {
    const dish = menu.find((m) => m.id === entry.id);
    const qty = Number(entry.quantity);

    if (!dish || !Number.isInteger(qty) || qty < 1 || qty > 5) return null;
    if (items.some((i) => i.id === dish.id)) return null;

    items.push({ ...dish, qty });
  }

  const totals = summarize(items);

  // the budget is a hard limit, the calories may differ by 25 percent
  if (totals.price > goal.budget) return null;
  if (Math.abs(totals.calories - goal.calories) / goal.calories > 0.25) return null;

  return { items, totals };
}