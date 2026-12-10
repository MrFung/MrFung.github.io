import { isComparableActivity, numeric } from './plan.mjs';

export const energyFeelings = [
  ['steady', '体力稳定'],
  ['fading', '体力有所下降'],
  ['low', '明显掉力'],
];
export const gutFeelings = [
  ['comfortable', '舒适'],
  ['mild', '轻微不适'],
  ['uncomfortable', '明显不适'],
];

function positive(value) {
  const amount = numeric(value);
  return amount > 0 ? amount : null;
}

export function normalizeProfile(profile) {
  return {
    heightCm: positive(profile?.heightCm),
    weightKg: positive(profile?.weightKg),
    sex: ['female', 'male', 'other'].includes(profile?.sex) ? profile.sex : '',
  };
}

function rate(amount, denominator, factor) {
  const value = numeric(amount);
  if (value === null || !(denominator > 0)) return null;
  const result = (value / denominator) * factor;
  return Number.isFinite(result) ? result : null;
}

export function actualIntakeRates(record) {
  const time = positive(record.elapsedMinutes);
  const intake = record.intake ?? {};
  return {
    carbs: rate(intake.carbsG, time, 60),
    fluid: rate(intake.fluidMl, time, 60),
    sodiumHourly: rate(intake.sodiumMg, time, 60),
    sodium: rate(intake.sodiumMg, positive(intake.fluidMl), 1000),
  };
}

export function ratesForPlan(record, course, similarWeather) {
  if (!isComparableActivity(record, course)) return {};
  const { carbs, fluid, sodium } = actualIntakeRates(record);
  const rates = {};
  if (carbs !== null) rates.carbs = carbs;
  if (similarWeather && fluid !== null) {
    rates.fluid = fluid;
    if (sodium !== null) rates.sodium = sodium;
  }
  return rates;
}

export function bodyMassChange(beforeKg, afterKg) {
  const before = positive(beforeKg);
  const after = positive(afterKg);
  if (before === null || after === null) return null;
  const change = ((after - before) / before) * 100;
  return Number.isFinite(change) ? change : null;
}
