import { numeric } from './plan.mjs';

export const nutrients = ['carbs', 'fluid', 'sodium'];
const rows = [
  ['drink', '运动饮料', '500 mL / 瓶', 30, 500, 300, 1, 2],
  ['gel', '能量胶', '1 包', 25, 0, 100, 1, 3],
  ['banana', '香蕉', '1 根', 30, 0, 0, 0.5, 1.5],
  ['water', '清水', '500 mL / 瓶', 0, 500, 0, 0.5, 1],
  ['rice', '饭团', '1 个', 40, 0, 180, 0.5, 0],
  ['bread', '果酱面包', '1 片', 28, 0, 120, 0.5, 0],
  ['cola', '可乐', '250 mL / 杯', 27, 250, 15, 0.5, 0],
];

export function catalog() {
  return rows.map(([id, name, serving, carbs, fluid, sodium, step, quantity]) => ({
    id,
    name,
    serving,
    carbs,
    fluid,
    sodium,
    step,
    quantity,
    selected: quantity > 0,
  }));
}

export function tally(foods) {
  const amount = { carbs: 0, fluid: 0, sodium: 0 };
  const partial = new Set();
  const packing = [];
  for (const food of foods) {
    if (!(food.quantity > 0)) continue;
    packing.push({ ...food, carry: Math.ceil(food.quantity) });
    for (const key of nutrients) {
      const value = numeric(food[key]);
      if (value === null) partial.add(key);
      else amount[key] += value * food.quantity;
    }
  }
  return { amount, partial: [...partial], packing };
}

// Explore practical increments, retaining distinct nearby combinations at each depth.
export function combine(foods, goals) {
  const candidates = foods.filter(
    (food) =>
      food.selected &&
      numeric(food.step) > 0 &&
      nutrients.every((key) => numeric(food[key]) !== null) &&
      nutrients.some((key) => food[key] > 0),
  );
  const scales = { carbs: 25, fluid: 250, sodium: 100 };
  const score = (amounts) =>
    nutrients.reduce((sum, key) => {
      const error = (amounts[key] - goals[key]) / Math.max(scales[key], goals[key]);
      return sum + error * error;
    }, 0);
  const zero = { carbs: 0, fluid: 0, sodium: 0 };
  let best = { amount: zero, counts: [], score: score(zero) };
  let frontier = [best];
  for (let depth = 0; depth < 240 && best.score > 1e-12; depth++) {
    const next = new Map();
    for (const state of frontier) {
      candidates.forEach((food, index) => {
        const amount = {};
        for (const key of nutrients) amount[key] = state.amount[key] + food.step * food[key];
        const value = score(amount);
        if (value >= state.score) return;
        const signature = nutrients.map((key) => amount[key].toFixed(3)).join('/');
        if (next.has(signature)) return;
        const counts = state.counts.slice();
        counts[index] = (counts[index] ?? 0) + 1;
        const option = { amount, counts, score: value };
        next.set(signature, option);
        if (value < best.score) best = option;
      });
    }
    frontier = [...next.values()].sort((a, b) => a.score - b.score).slice(0, 24);
    if (!frontier.length) break;
  }
  return foods.map((food) => ({
    ...food,
    quantity: (best.counts[candidates.indexOf(food)] || 0) * food.step,
  }));
}
