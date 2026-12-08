/* Глобальное состояние: AsyncStorage + React Context + напоминания */
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { T } from './theme';
import { calcTargets, dayGet, pinHash, todayKey } from './calc';

const KEY = 'nutriscan_v1';

function defaults() {
  return {
    user: {
      onboarded: false, name: '', age: 30, sex: 'f', height: 170, weight: 70,
      targetWeight: 70, activity: 'mid', goal: 'keep', rate: 0.5,
    },
    targets: { kcal: 2000, p: 120, f: 65, c: 220, water: 2400, manual: false },
    theme: 'light',
    pin: '',
    days: {},
    weights: [],
    favorites: [],
    recents: [],
    custom: [],
    recipes: [],
    reminders: {
      meals: false, water: false,
      times: { breakfast: '08:30', lunch: '13:00', snacks: '16:00', dinner: '19:00' },
      waterEvery: 2, lastWater: 0, fired: {},
    },
  };
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true, shouldPlaySound: false, shouldSetBadge: false,
  }),
});

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [state, setState] = useState(defaults);
  const [ready, setReady] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) setState((s) => ({ ...defaults(), ...JSON.parse(raw) }));
      } catch (e) {
        console.warn('load failed', e);
      }
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEY, JSON.stringify(state)).catch((e) => console.warn('save failed', e));
  }, [state, ready]);

  /* напоминания: раз в минуту проверяем время приёмов пищи и воды */
  useEffect(() => {
    const id = setInterval(async () => {
      const st = stateRef.current;
      if (!st.reminders.meals && !st.reminders.water) return;
      try {
        const perm = await Notifications.getPermissionsAsync();
        if (!perm.granted) return;
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
        const r = st.reminders;
        if (r.meals) {
          Object.entries(r.times).forEach(([meal, tm]) => {
            const fid = 'meal-' + todayKey() + '-' + meal;
            if (tm === hh && !r.fired[fid]) {
              r.fired[fid] = true;
              Notifications.scheduleNotificationAsync({
                content: { title: 'НутриСкан 🍽', body: 'Пора поесть! Не забудьте записать еду в дневник.' },
                trigger: { seconds: 1 },
              }).catch(() => {});
            }
          });
        }
        if (r.water && Date.now() - (r.lastWater || 0) > r.waterEvery * 3600 * 1000) {
          r.lastWater = Date.now();
          const day = st.days[todayKey()];
          Notifications.scheduleNotificationAsync({
            content: {
              title: 'Не забудьте пить воду 💧',
              body: 'Сегодня выпито: ' + ((day && day.water) / 1000).toFixed(1) + ' л',
            },
            trigger: { seconds: 1 },
          }).catch(() => {});
        }
        setState((s) => ({ ...s, reminders: { ...r } }));
      } catch (e) {}
    }, 30000);
    return () => clearInterval(id);
  }, []);

  const actions = {
    save: (mut) => setState((s) => {
      const copy = { ...s };
      mut(copy);
      return copy;
    }),
    /* продукт в дневник */
    addEntry: (dateKey, meal, prod, grams) => setState((s) => {
      const days = { ...s.days };
      const d = { ...(days[dateKey] || { meals: { breakfast: [], lunch: [], dinner: [], snacks: [] }, water: 0 }) };
      const meals = { breakfast: [...(d.meals.breakfast || [])], lunch: [...(d.meals.lunch || [])], dinner: [...(d.meals.dinner || [])], snacks: [...(d.meals.snacks || [])] };
      meals[meal] = [...meals[meal], {
        uid: Math.random().toString(36).slice(2, 10), name: prod.name, brand: prod.brand || '',
        grams, kcal: prod.kcal, p: prod.p, f: prod.f, c: prod.c, img: prod.img || '', src: prod.id || '',
      }];
      d.meals = meals;
      days[dateKey] = d;
      let recents = s.recents.filter((x) => x.id !== prod.id);
      if (prod.id && !prod.id.startsWith('off_')) recents = [prod, ...recents].slice(0, 20);
      return { ...s, days, recents };
    }),
    editEntry: (dateKey, meal, uid, grams) => setState((s) => {
      const day = s.days[dateKey];
      if (!day) return s;
      const days = { ...s.days };
      days[dateKey] = {
        ...day,
        meals: { ...day.meals, [meal]: day.meals[meal].map((it) => (it.uid === uid ? { ...it, grams } : it)) },
      };
      return { ...s, days };
    }),
    delEntry: (dateKey, meal, uid) => setState((s) => {
      const day = s.days[dateKey];
      if (!day) return s;
      const days = { ...s.days };
      days[dateKey] = {
        ...day,
        meals: { ...day.meals, [meal]: day.meals[meal].filter((it) => it.uid !== uid) },
      };
      return { ...s, days };
    }),
    addWater: (dateKey, ml) => setState((s) => {
      const days = { ...s.days };
      const d = { ...(days[dateKey] || { meals: { breakfast: [], lunch: [], dinner: [], snacks: [] }, water: 0 }) };
      d.water = Math.max(0, (d.water || 0) + ml);
      days[dateKey] = d;
      return { ...s, days };
    }),
    copyYesterday: (dateKey) => setState((s) => {
      const [y, m, d] = dateKey.split('-').map(Number);
      const prev = s.days[new Date(y, m - 1, d - 1).toISOString().slice(0, 10)];
      if (!prev) return s;
      const today = { ...s.days[dateKey] };
      const meals = { ...today.meals };
      Object.keys(meals).forEach((k) => {
        meals[k] = [...meals[k], ...(prev.meals[k] || []).map((it) => ({ ...it, uid: Math.random().toString(36).slice(2, 10) }))];
      });
      today.meals = meals;
      return { ...s, days: { ...s.days, [dateKey]: today } };
    }),
    toggleFav: (prod) => setState((s) => {
      const has = s.favorites.some((x) => x.id === prod.id);
      return { ...s, favorites: has ? s.favorites.filter((x) => x.id !== prod.id) : [prod, ...s.favorites] };
    }),
    addCustom: (prod) => setState((s) => ({ ...s, custom: [prod, ...s.custom] })),
    addRecipe: (rec) => setState((s) => ({ ...s, recipes: [...s.recipes, rec] })),
    delRecipe: (id) => setState((s) => ({ ...s, recipes: s.recipes.filter((r) => r.id !== id) })),
    saveWeight: (kg) => setState((s) => {
      const k = todayKey();
      const weights = s.weights.filter((w) => w.date !== k);
      weights.push({ date: k, kg });
      weights.sort((a, b) => (a.date < b.date ? -1 : 1));
      const user = { ...s.user, weight: kg };
      return { ...s, weights, user, targets: s.targets.manual ? s.targets : { ...calcTargets(user), manual: false } };
    }),
    setTheme: (theme) => setState((s) => ({ ...s, theme })),
    setPin: (pin) => setState((s) => ({ ...s, pin: pin ? pinHash(pin) : '' })),
    toggleReminder: (kind) => setState((s) => ({ ...s, reminders: { ...s.reminders, [kind]: !s.reminders[kind] } })),
    finishOnboard: (data) => setState((s) => {
      const user = { ...s.user, ...data, onboarded: true };
      return { ...s, user, targets: { ...calcTargets(user), manual: false }, weights: [{ date: todayKey(), kg: user.weight }] };
    }),
    updateProfile: (data) => setState((s) => {
      const user = { ...s.user, ...data };
      return { ...s, user };
    }),
    updateTargets: (targets) => setState((s) => ({ ...s, targets: { ...s.targets, ...targets, manual: true } })),
    autoTargets: () => setState((s) => ({ ...s, targets: { ...calcTargets(s.user), manual: false } })),
  };

  const palette = T[state.theme] || T.light;
  const value = { state, ready, actions, palette, isDark: state.theme === 'dark' };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  return useContext(Ctx);
}

export { defaults, dayGet };
