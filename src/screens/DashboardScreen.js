/* Dashboard: кольцо калорий, БЖУ, вода, приёмы пищи */
import React, { useCallback, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useStore } from '../store';
import { MEALS, MEAL_EMOJI, dayGet, dayTotals, fmtN, greet, mealName, mealTotals, ruDate, todayKey } from '../calc';
import { Ring } from '../components/charts';
import { Btn, Card, Sub, Title } from '../components/ui';
import { AddFoodModal } from './AddFoodModal';

export function MealBlock({ dateKey, mealKey, label, onEdit, onAdd }) {
  const { palette, state } = useStore();
  const day = dayGet(state, dateKey);
  const items = day.meals[mealKey];
  const mt = mealTotals(day, mealKey);
  return (
    <Card style={{ marginTop: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontWeight: '800', fontSize: 16.5, color: palette.ink }}>{MEAL_EMOJI[mealKey]} {label}</Text>
          <Sub style={{ marginTop: 2 }}>
            {items.length
              ? fmtN(mt.kcal) + ' ккал · Б ' + Math.round(mt.p) + ' / Ж ' + Math.round(mt.f) + ' / У ' + Math.round(mt.c)
              : 'Пока ничего не добавлено'}
          </Sub>
        </View>
        <TouchableOpacity onPress={onAdd} style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: palette.ac, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#fff', fontSize: 22, fontWeight: '700', marginTop: -3 }}>＋</Text>
        </TouchableOpacity>
      </View>
      {items.map((it) => (
        <TouchableOpacity
          key={it.uid}
          onPress={() => onEdit(mealKey, it)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 10, marginTop: 4, borderTopWidth: 1, borderTopColor: palette.line }}
        >
          <Text style={{ fontSize: 19 }}>{MEAL_EMOJI[mealKey]}</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ color: palette.ink, fontWeight: '700', fontSize: 14.5 }} numberOfLines={1}>{it.name}</Text>
            <Text style={{ color: palette.mut, fontSize: 12 }}>{fmtN(it.grams)} г{it.brand ? ' · ' + it.brand : ''}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={{ fontWeight: '800', fontSize: 14.5, color: palette.ink }}>{fmtN((it.kcal * it.grams) / 100)}</Text>
            <Text style={{ fontSize: 10.5, color: palette.mut }}>ккал</Text>
          </View>
        </TouchableOpacity>
      ))}
      {!items.length ? (
        <Text style={{ color: palette.mut, fontSize: 13.5, marginTop: 10, borderTopWidth: 1, borderTopColor: palette.line, paddingTop: 10 }}>
          Добавьте первый продукт — кнопка «＋»
        </Text>
      ) : null}
    </Card>
  );
}

function MacroRow({ label, val, max, color }) {
  const { palette } = useStore();
  const pct = max > 0 ? Math.max(0, Math.min(100, (val / max) * 100)) : 0;
  return (
    <View style={{ flex: 1, backgroundColor: palette.card2, borderRadius: 14, padding: 10 }}>
      <Text style={{ fontSize: 12, fontWeight: '700', color: palette.mut }}>{label}</Text>
      <Text style={{ fontSize: 16, fontWeight: '800', color: palette.ink, marginVertical: 2 }}>
        {Math.round(val)} <Text style={{ fontSize: 11, color: palette.mut }}>/ {max} г</Text>
      </Text>
      <View style={{ height: 5, borderRadius: 100, backgroundColor: palette.line }}>
        <View style={{ height: 5, borderRadius: 100, width: pct + '%', backgroundColor: color }} />
      </View>
    </View>
  );
}

export default function DashboardScreen({ navigation }) {
  const { palette, state, isDark, actions } = useStore();
  const [tick, setTick] = useState(0);
  const [addMeal, setAddMeal] = useState(null);
  const [editing, setEditing] = useState(null);
  useFocusEffect(useCallback(() => { setTick((t) => t + 1); }, []));

  const key = todayKey();
  const day = dayGet(state, key);
  const T = dayTotals(day);
  const tg = state.targets;
  const rem = tg.kcal - T.kcal;
  const glasses = Math.round(tg.water / 250);
  const filled = Math.min(glasses, Math.round(day.water / 250));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.bg }} contentContainerStyle={{ padding: 16, paddingTop: 54, paddingBottom: 110 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 24, fontWeight: '800', color: palette.ink }}>
            {greet()}, {state.user.name}! 👋
          </Text>
          <Text style={{ fontSize: 13.5, color: palette.mut, fontWeight: '600', textTransform: 'capitalize' }}>{ruDate(key)}</Text>
        </View>
        <TouchableOpacity onPress={() => actions.setTheme(isDark ? 'light' : 'dark')} style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: palette.card2, alignItems: 'center', justifyContent: 'center', marginRight: 8 }}>
          <Text style={{ fontSize: 18 }}>{isDark ? '☀️' : '🌙'}</Text>
        </TouchableOpacity>
        <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: palette.ac, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#fff', fontWeight: '800', fontSize: 18 }}>{(state.user.name[0] || 'Н').toUpperCase()}</Text>
        </View>
      </View>

      <Card style={{ borderRadius: 24, overflow: 'hidden' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Ring pct={T.kcal / tg.kcal}>
            <Text style={{ fontSize: 24, fontWeight: '800', color: palette.ink }}>{fmtN(T.kcal)}</Text>
            <Text style={{ fontSize: 11, color: palette.mut, fontWeight: '700' }}>из {fmtN(tg.kcal)} ккал</Text>
          </Ring>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12.5, color: palette.mut, fontWeight: '700' }}>Осталось на сегодня</Text>
            <Text style={{ fontSize: 32, fontWeight: '800', color: palette.ink }}>
              {rem >= 0 ? fmtN(rem) : '+' + fmtN(-rem)}
            </Text>
            <Text style={{ fontSize: 12.5, color: palette.mut, fontWeight: '700' }}>{rem >= 0 ? 'ккал' : 'ккал сверх нормы'}</Text>
            <View style={{ marginTop: 10, backgroundColor: rem >= 0 ? palette.mint : 'rgba(229,72,77,0.13)', borderRadius: 100, paddingHorizontal: 12, paddingVertical: 7, alignSelf: 'flex-start' }}>
              <Text style={{ fontWeight: '800', fontSize: 14, color: rem >= 0 ? palette.deep : palette.red }}>
                {rem >= 0 ? '💧 можно ещё' : '⚠️ норма превышена'}
              </Text>
            </View>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
          <MacroRow label="Белки" val={T.p} max={tg.p} color={palette.blue} />
          <MacroRow label="Жиры" val={T.f} max={tg.f} color={palette.amber} />
          <MacroRow label="Углеводы" val={T.c} max={tg.c} color={palette.ac} />
        </View>
      </Card>

      <Card style={{ marginTop: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: '#2E8FD8', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 22 }}>💧</Text>
          </View>
          <View>
            <Text style={{ fontSize: 24, fontWeight: '800', color: palette.ink }}>
              {(day.water / 1000).toLocaleString('ru-RU')} <Text style={{ fontSize: 13, color: palette.mut }}>л из {(tg.water / 1000).toLocaleString('ru-RU')} л</Text>
            </Text>
            <Text style={{ fontSize: 12, color: palette.mut, fontWeight: '600' }}>Вода сегодня</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 12, marginBottom: 12 }}>
          {Array.from({ length: glasses }).map((_, i) => (
            <View key={i} style={{ width: 24, height: 30, borderWidth: 2, borderColor: palette.line, borderRadius: 5, overflow: 'hidden' }}>
              <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: i < filled ? '100%' : '0%', backgroundColor: '#2EA8E8' }} />
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[100, 250, 500].map((ml) => (
            <TouchableOpacity key={ml} onPress={() => actions.addWater(key, ml)} style={{ flex: 1, paddingVertical: 8, borderRadius: 100, backgroundColor: palette.card, borderWidth: 1.5, borderColor: palette.line, alignItems: 'center' }}>
              <Text style={{ fontSize: 13.5, fontWeight: '600', color: palette.mut }}>+{ml} мл</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity onPress={() => actions.addWater(key, -250)} style={{ flex: 1, paddingVertical: 8, borderRadius: 100, backgroundColor: palette.card, borderWidth: 1.5, borderColor: palette.line, alignItems: 'center' }}>
            <Text style={{ fontSize: 13.5, fontWeight: '600', color: palette.mut }}>Отменить</Text>
          </TouchableOpacity>
        </View>
      </Card>

      <Text style={{ fontSize: 20, fontWeight: '800', color: palette.ink, marginTop: 20, marginBottom: 4 }}>Приёмы пищи</Text>
      {MEALS.map(([k, label]) => (
        <MealBlock
          key={k + tick}
          dateKey={key}
          mealKey={k}
          label={label}
          onAdd={() => setAddMeal(k)}
          onEdit={(mealKey, it) => setEditing({ meal: mealKey, item: it })}
        />
      ))}

      <Btn title="📷 Сканировать продукт" kind="s" style={{ marginTop: 14 }} onPress={() => navigation.navigate('Сканер')} />

      {addMeal ? (
        <AddFoodModal meal={addMeal} dateKey={key} onClose={() => { setAddMeal(null); setTick((t) => t + 1); }} />
      ) : null}
      {editing ? (
        <EditEntryModal
          entry={editing.item}
          onClose={() => setEditing(null)}
          onSave={(g) => { actions.editEntry(key, editing.meal, editing.item.uid, g); setEditing(null); setTick((t) => t + 1); }}
          onDelete={() => { actions.delEntry(key, editing.meal, editing.item.uid); setEditing(null); setTick((t) => t + 1); }}
        />
      ) : null}
    </ScrollView>
  );
}

function EditEntryModal({ entry, onSave, onDelete, onClose }) {
  const { palette } = useStore();
  const [grams, setGrams] = useState(String(entry.grams));
  const g = parseFloat(grams.replace(',', '.')) || 0;
  return (
    <ModalWrap onClose={onClose} title="Изменить запись">
      <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginBottom: 6 }}>{entry.name}</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Field value={grams} onChangeText={setGrams} keyboardType="decimal-pad" style={{ flex: 1 }} />
        {[50, 100, 150, 200, 300].map((x) => (
          <Chip key={x} label={x + ' г'} onPress={() => setGrams(String(x))} />
        ))}
      </View>
      <View style={{ backgroundColor: palette.mint, borderRadius: 14, padding: 12, marginTop: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: palette.deep, fontWeight: '700' }}>Итого</Text>
        <Text style={{ color: palette.deep, fontWeight: '800' }}>{fmtN((entry.kcal * g) / 100)} ккал</Text>
      </View>
      <Btn title="Сохранить" style={{ marginTop: 14 }} onPress={() => onSave(g)} />
      <Btn title="Удалить из дневника" kind="d" style={{ marginTop: 10, marginBottom: 30 }} onPress={onDelete} />
    </ModalWrap>
  );
}

export function ModalWrap({ children, title, onClose }) {
  const { palette } = useStore();
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: palette.bg, zIndex: 50 }}>
      <ScrollView contentContainerStyle={{ padding: 18, paddingTop: 50 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <Title size={20}>{title}</Title>
          <TouchableOpacity onPress={onClose} style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: palette.card2, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 18, color: palette.ink }}>✕</Text>
          </TouchableOpacity>
        </View>
        {children}
      </ScrollView>
    </View>
  );
}
