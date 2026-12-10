import { numeric } from './plan.mjs';

export const defaultDuration = 180;
export const rateNames = { carbs: '碳水', fluid: '饮水', sodium: '钠浓度' };

export const effortOptions = [
  { value: 'easy', label: '轻松训练', enduranceCarbs: 30, longCarbs: 45 },
  { value: 'steady', label: '稳定耐力', enduranceCarbs: 45, longCarbs: 60 },
  { value: 'hard', label: '较高强度（已练过补给）', enduranceCarbs: 60, longCarbs: 75 },
];

export const conditionOptions = [
  { value: 'cool', label: '偏凉或少汗', fluid: 400 },
  { value: 'mild', label: '出汗一般', fluid: 500 },
  { value: 'warm', label: '湿热或多汗', fluid: 650 },
];

function pickOption(options, value) {
  return options.find((option) => option.value === value) ?? options[1];
}

export function durationInMinutes(hours, minutes) {
  const hourPart = hours === '' ? 0 : numeric(hours);
  const minutePart = minutes === '' ? 0 : numeric(minutes);
  if (!Number.isSafeInteger(hourPart) || minutePart === null || minutePart >= 60) return null;
  const duration = hourPart * 60 + minutePart;
  return duration > 0 && duration <= Number.MAX_SAFE_INTEGER ? duration : null;
}

export function splitDuration(minutes) {
  const duration = Number(minutes.toFixed(4));
  const hours = Math.floor(duration / 60);
  return { hours, minutes: Number((duration - hours * 60).toFixed(4)) };
}

export function suggestedRates(minutes, effort, conditions) {
  const duration = numeric(minutes);
  if (!duration) return null;
  const intensity = pickOption(effortOptions, effort);
  const { fluid } = pickOption(conditionOptions, conditions);
  if (duration < 60) return { carbs: 0, fluid, sodium: 0 };
  const carbs = duration > 150 ? intensity.longCarbs : intensity.enduranceCarbs;
  return { carbs, fluid, sodium: 600 };
}

function completeRates(saved) {
  const carbs = numeric(saved?.carbs);
  const fluid = numeric(saved?.fluid);
  const sodium = numeric(saved?.sodium);
  return [carbs, fluid, sodium].includes(null) ? null : { carbs, fluid, sodium };
}

export function restoreQuickPlan(saved) {
  const duration = numeric(saved?.minutes);
  const minutes = duration > 0 && duration <= Number.MAX_SAFE_INTEGER ? duration : defaultDuration;
  const effort = pickOption(effortOptions, saved?.effort).value;
  const conditions = pickOption(conditionOptions, saved?.conditions).value;
  const legacyRates = completeRates(saved);
  const defaultRates = suggestedRates(defaultDuration);
  const hasLegacyCustom =
    legacyRates && Object.keys(defaultRates).some((key) => legacyRates[key] !== defaultRates[key]);
  const mode = saved?.mode ?? (hasLegacyCustom ? 'custom' : 'auto');
  const sources = Object.entries(saved?.referenceSources ?? {});
  const referenceSources = Object.fromEntries(
    sources.filter(
      ([key, name]) => Object.hasOwn(rateNames, key) && typeof name === 'string' && name.trim(),
    ),
  );
  return {
    minutes,
    effort,
    conditions,
    mode: mode === 'custom' ? 'custom' : 'auto',
    referenceSources,
    customRates: completeRates(saved?.customRates) ?? (hasLegacyCustom ? legacyRates : null),
  };
}
