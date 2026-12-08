/* Чистая логика: даты, форматирование, расчёт КБЖУ */
export const MEALS = [
  ['breakfast', 'Завтрак'],
  ['lunch', 'Обед'],
  ['dinner', 'Ужин'],
  ['snacks', 'Перекусы'],
];
export const MEAL_EMOJI = { breakfast: '🌅', lunch: '🍲', dinner: '🌙', snacks: '🍎' };

export function mealName(k) {
  const m = MEALS.find((x) => x[0] === k);
  return m ? m[1] : '';
}

export function todayKey(d = new Date()) {
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  );
}

export function shiftKey(key, delta) {
  const [y, m, d] = key.split('-').map(Number);
  return todayKey(new Date(y, m - 1, d + delta));
}

/* Ручное форматирование вместо Intl: Hermes на части устройств
   не содержит полной локализации, и toLocaleString('ru-RU') падает. */
const MONTHS_RU = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const WEEKDAYS_RU = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];

export function ruDate(key) {
  const [y, m, d] = key.split('-').map(Number);
  return WEEKDAYS_RU[new Date(y, m - 1, d).getDay()] + ', ' + d + ' ' + MONTHS_RU[m - 1];
}

export function ruShort(key) {
  const [, m, d] = key.split('-').map(Number);
  return d + ' ' + MONTHS_SHORT[m - 1];
}

function groupDigits(s) {
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function fmtN(v) {
  const r = Math.round(Number(v) || 0);
  return (r < 0 ? '-' : '') + groupDigits(String(Math.abs(r)));
}

/* литры с одной десятичной: 2,5 */
export function fmtL(liters) {
  return (Math.round((Number(liters) || 0) * 10) / 10).toFixed(1).replace('.', ',');
}

export function clampN(v, a, b) {
  return Math.min(b, Math.max(a, v));
}

/* хеш для PIN-кода (btoa недоступен в Hermes) */
export function pinHash(pin) {
  let h = 5381;
  for (let i = 0; i < pin.length; i++) h = ((h << 5) + h + pin.charCodeAt(i)) >>> 0;
  return String(h);
}

/* формула Миффлина–Сан Жеора + цель */
export function calcTargets(u) {
  const bmr = 10 * u.weight + 6.25 * u.height - 5 * u.age + (u.sex === 'm' ? 5 : -161);
  const act = { low: 1.2, mid: 1.375, high: 1.55, very: 1.725, ext: 1.9 }[u.activity] || 1.375;
  const tdee = bmr * act;
  let diff = 0;
  if (u.goal === 'loss') diff = -u.rate * 770 / 7;
  if (u.goal === 'gain') diff = u.rate * 770 / 7;
  let kcal = Math.max(u.sex === 'm' ? 1500 : 1200, Math.round((tdee + diff) / 10) * 10);
  kcal = Math.min(kcal, Math.round(tdee * 1.2 / 10) * 10);
  const p = Math.round(u.weight * (u.goal === 'gain' ? 2 : 1.7));
  const f = Math.round((kcal * 0.28) / 9);
  let c = Math.round((kcal - p * 4 - f * 9) / 4);
  if (c < 50) c = 50;
  const water = Math.round((u.weight * 35) / 100) * 100;
  return { kcal, p, f, c, water };
}

export function dayGet(state, key) {
  if (!state.days[key]) state.days[key] = { meals: { breakfast: [], lunch: [], dinner: [], snacks: [] }, water: 0 };
  const d = state.days[key];
  MEALS.forEach(([k]) => {
    if (!d.meals[k]) d.meals[k] = [];
  });
  return d;
}

export function dayTotals(day) {
  let kcal = 0, p = 0, f = 0, c = 0, items = 0;
  MEALS.forEach(([k]) =>
    (day.meals[k] || []).forEach((it) => {
      kcal += (it.kcal * it.grams) / 100;
      p += (it.p * it.grams) / 100;
      f += (it.f * it.grams) / 100;
      c += (it.c * it.grams) / 100;
      items += 1;
    })
  );
  return { kcal, p, f, c, items };
}

export function mealTotals(day, meal) {
  let kcal = 0, p = 0, f = 0, c = 0;
  (day.meals[meal] || []).forEach((it) => {
    kcal += (it.kcal * it.grams) / 100;
    p += (it.p * it.grams) / 100;
    f += (it.f * it.grams) / 100;
    c += (it.c * it.grams) / 100;
  });
  return { kcal, p, f, c };
}

export function entryFromProd(prod, grams) {
  return {
    uid: Math.random().toString(36).slice(2, 10),
    name: prod.name,
    brand: prod.brand || '',
    grams,
    kcal: prod.kcal,
    p: prod.p,
    f: prod.f,
    c: prod.c,
    img: prod.img || '',
    src: prod.id || '',
  };
}

export function greet() {
  const h = new Date().getHours();
  if (h < 6) return 'Доброй ночи';
  if (h < 12) return 'Доброе утро';
  if (h < 18) return 'Добрый день';
  return 'Добрый вечер';
}
