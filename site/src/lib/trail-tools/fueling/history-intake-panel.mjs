import { isComparableActivity, numeric } from './plan.mjs';
import {
  actualIntakeRates,
  energyFeelings,
  gutFeelings,
  normalizeProfile,
  ratesForPlan,
} from './personal-fueling.mjs';
import { format, units } from './ui.mjs';

function describeFeelings(intake) {
  const energy = energyFeelings.find(([value]) => value === intake?.energy)?.[1];
  const gut = gutFeelings.find(([value]) => value === intake?.gut)?.[1];
  return [energy && '后半程' + energy, gut && '肠胃' + gut].filter(Boolean).join(' · ');
}

function describeAvailability(hasIntake, elapsedMinutes, isComparable, hasFluids, rates) {
  if (!hasIntake) return '填入历史活动实际吃喝量后，可查看每小时的记录。';
  if (!(elapsedMinutes > 0)) return '填写该次经过用时后，可换算每小时的实际补给。';
  if (!isComparable) return '核对活动类型、路线和相近强度后，可引用该次记录。';
  if (hasFluids && !Object.hasOwn(rates, 'fluid')) return '天气和出汗情况相近时可一并引用饮水与钠。';
  if (!Object.keys(rates).length) return '有实际碳水或饮水记录时，可引用到本次计划。';
  return '按当次经过用时换算。引用后可在快算调整。';
}

export function historyIntakePanel({ $, all, read, save, current, store, getCourse, update, applyRates }) {
  const intakeInputs = all('[data-intake]');
  const profileInputs = all('[data-profile]');
  const weather = $('#fuel-similar-weather');
  const apply = $('#fuel-apply-history-intake');
  let profile = normalizeProfile(read('profile', {}));

  for (const input of profileInputs) {
    const key = input.dataset.profile;
    input.value = profile[key] ?? '';
    input.addEventListener('input', () => {
      profile = normalizeProfile({ ...profile, [key]: input.value });
      save('profile', profile);
      update();
    });
  }
  for (const input of intakeInputs) {
    input.addEventListener('input', () => {
      const record = current();
      const amount = input.type === 'number' ? numeric(input.value) : input.value;
      record.intake = { ...record.intake, [input.dataset.intake]: amount };
      store();
      update();
    });
  }
  weather.addEventListener('input', update);
  apply.addEventListener('click', () => {
    const record = current();
    const rates = ratesForPlan(record, getCourse(), weather.checked);
    if (Object.keys(rates).length) applyRates(rates, record.title || '未命名活动');
  });

  function resetWeather() {
    weather.checked = false;
  }

  function show(record) {
    resetWeather();
    for (const input of intakeInputs) input.value = record.intake?.[input.dataset.intake] ?? '';
  }

  function render(record, course) {
    const historicalWeight = numeric(record.intake?.bodyMassKg) || numeric(record.sweat?.before);
    $('#fuel-body-mass-compare').textContent =
      profile.weightKg && historicalWeight
        ? '体重对照 · 当前 ' + format(profile.weightKg) + ' kg · 当次 ' + format(historicalWeight) + ' kg'
        : '';
    const known = actualIntakeRates(record);
    const hasIntake = ['carbsG', 'fluidMl', 'sodiumMg'].some(
      (key) => numeric(record.intake?.[key]) !== null,
    );
    const hasFluids = known.fluid !== null;
    const comparable = isComparableActivity(record, course);
    const rates = ratesForPlan(record, course, weather.checked);

    $('#fuel-actual-rates').hidden = !hasIntake || !(record.elapsedMinutes > 0);
    const perHour = { carbs: known.carbs, fluid: known.fluid, sodium: known.sodiumHourly };
    for (const output of all('[data-intake-rate]')) {
      const key = output.dataset.intakeRate;
      output.textContent =
        perHour[key] === null ? '未记录' : format(perHour[key]) + ' ' + units[key] + '/小时';
    }
    $('#fuel-actual-concentration').textContent =
      known.sodium === null ? '' : '当次每升补给液体对应 ' + format(known.sodium) + ' mg 钠';
    $('#fuel-actual-feeling').textContent = describeFeelings(record.intake);
    $('#fuel-intake-reference-note').textContent = describeAvailability(
      hasIntake,
      record.elapsedMinutes,
      comparable,
      hasFluids,
      rates,
    );
    $('#fuel-weather-confirmation').hidden = !comparable || !hasFluids;
    apply.disabled = !Object.keys(rates).length;
  }

  return { render, resetWeather, show };
}
