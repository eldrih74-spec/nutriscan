/* Дневник питания по дням */
import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View, Modal } from 'react-native';
import { useStore } from '../store';
import { MEALS, MEAL_EMOJI, dayGet, dayTotals, fmtN, ruDate, ruShort, shiftKey, todayKey } from '../calc';
import { Btn, Card, Chip, Field, Sub, Title } from '../components/ui';
import { AddFoodModal } from './AddFoodModal';
import { MealBlock, ModalWrap } from './DashboardScreen';

export default function DiaryScreen() {
  const { palette, state, actions } = useStore();
  const [date, setDate] = useState(todayKey());
  const [addMeal, setAddMeal] = useState(null);
  const [editing, setEditing] = useState(null);
  const [tick, setTick] = useState(0);

  const day = dayGet(state, date);
  const T = dayTotals(day);
  const tg = state.targets;
  const isToday = date === todayKey();

  function openHistory() {
    setHistory(true);
  }
  const [history, setHistory] = useState(false);

  const histDays = [];
  for (let i = 6; i >= 0; i--) histDays.push(shiftKey(todayKey(), -i));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.bg }} contentContainerStyle={{ padding: 16, paddingTop: 54, paddingBottom: 110 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 24, fontWeight: '800', color: palette.ink }}>Дневник</Text>
          <Text style={{ fontSize: 13.5, color: palette.mut, fontWeight: '600', textTransform: 'capitalize' }}>{ruDate(date)}</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity onPress={() => setDate(shiftKey(date, -1))} style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: palette.card2, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: palette.ink, fontSize: 18 }}>←</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setDate(shiftKey(date, 1))} style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: palette.card2, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: palette.ink, fontSize: 18 }}>→</Text>
          </TouchableOpacity>
        </View>
      </View>
      {!isToday ? (
        <TouchableOpacity onPress={() => setDate(todayKey())} style={{ marginBottom: 12 }}>
          <Chip label="↩ Вернуться к сегодня" />
        </TouchableOpacity>
      ) : null}

      <Card style={{ borderRadius: 24 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <View>
            <Sub>Съедено за день</Sub>
            <Text style={{ fontSize: 30, fontWeight: '800', color: palette.ink }}>
              {fmtN(T.kcal)} <Text style={{ fontSize: 14, color: palette.mut }}>/ {fmtN(tg.kcal)} ккал</Text>
            </Text>
          </View>
          <Text style={{ fontSize: 13, fontWeight: '700', color: T.kcal > tg.kcal ? palette.red : palette.ac2 }}>
            {T.kcal > tg.kcal ? '+' + fmtN(T.kcal - tg.kcal) + ' св. нормы' : fmtN(tg.kcal - T.kcal) + ' осталось'}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          {[['Белки', T.p, tg.p, palette.blue], ['Жиры', T.f, tg.f, palette.amber], ['Углеводы', T.c, tg.c, palette.ac]].map((m) => (
            <View key={m[0]} style={{ flex: 1, backgroundColor: palette.card2, borderRadius: 14, padding: 10 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: palette.mut }}>{m[0]}</Text>
              <Text style={{ fontSize: 16, fontWeight: '800', color: palette.ink, marginVertical: 2 }}>
                {Math.round(m[1])} <Text style={{ fontSize: 11, color: palette.mut }}>/ {m[2]} г</Text>
              </Text>
              <View style={{ height: 5, borderRadius: 100, backgroundColor: palette.line }}>
                <View style={{ height: 5, borderRadius: 100, width: Math.min(100, (m[1] / m[2]) * 100) + '%', backgroundColor: m[3] }} />
              </View>
            </View>
          ))}
        </View>
      </Card>

      {MEALS.map(([k, label]) => (
        <MealBlock
          key={k + tick + date}
          dateKey={date}
          mealKey={k}
          label={label}
          onAdd={() => setAddMeal(k)}
          onEdit={(mealKey, it) => setEditing({ meal: mealKey, item: it })}
        />
      ))}

      <Btn title="⧉ Скопировать приёмы пищи со вчера" kind="s" style={{ marginTop: 14 }} onPress={() => { actions.copyYesterday(date); setTick((t) => t + 1); }} />
      <Btn title="📖 История за неделю" kind="s" style={{ marginTop: 10 }} onPress={openHistory} />

      {addMeal ? <AddFoodModal meal={addMeal} dateKey={date} onClose={() => { setAddMeal(null); setTick((t) => t + 1); }} /> : null}

      <Modal visible={history} animationType="slide" onRequestClose={() => setHistory(false)}>
        <ScrollView style={{ flex: 1, backgroundColor: palette.bg }} contentContainerStyle={{ padding: 18, paddingTop: 50 }}>
          <Title size={20}>История питания (7 дней)</Title>
          {histDays.map((k) => {
            const d = state.days[k];
            const t = d ? dayTotals(d) : { kcal: 0, p: 0, f: 0, c: 0, items: 0 };
            const pct = t.kcal > 0 ? Math.round((t.kcal / state.targets.kcal) * 100) : 0;
            return (
              <TouchableOpacity
                key={k}
                onPress={() => { setDate(k); setHistory(false); }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: palette.line }}
              >
                <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: palette.card2, alignItems: 'center', justifyContent: 'center' }}>
                  <Text>{t.kcal > 0 ? '🍽' : '·'}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: palette.ink, fontWeight: '700' }}>{ruShort(k)}</Text>
                  <Text style={{ color: palette.mut, fontSize: 12 }}>{t.items} записей · Б {Math.round(t.p)} / Ж {Math.round(t.f)} / У {Math.round(t.c)}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ fontWeight: '800', color: palette.ink }}>{fmtN(t.kcal)}</Text>
                  <Text style={{ fontSize: 10.5, color: palette.mut }}>{pct}% нормы</Text>
                </View>
              </TouchableOpacity>
            );
          })}
          <Btn title="Закрыть" kind="s" style={{ marginTop: 16, marginBottom: 30 }} onPress={() => setHistory(false)} />
        </ScrollView>
      </Modal>

      {editing ? (
        <ModalWrap title="Изменить запись" onClose={() => setEditing(null)}>
          <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginBottom: 6 }}>{editing.item.name}</Text>
          <GramsEditor
            entry={editing.item}
            onSave={(g) => { actions.editEntry(date, editing.meal, editing.item.uid, g); setEditing(null); setTick((t) => t + 1); }}
            onDelete={() => { actions.delEntry(date, editing.meal, editing.item.uid); setEditing(null); setTick((t) => t + 1); }}
          />
        </ModalWrap>
      ) : null}
    </ScrollView>
  );
}

function GramsEditor({ entry, onSave, onDelete }) {
  const { palette } = useStore();
  const [grams, setGrams] = useState(String(entry.grams));
  const g = parseFloat(grams.replace(',', '.')) || 0;
  return (
    <View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Field value={grams} onChangeText={setGrams} keyboardType="decimal-pad" style={{ minWidth: 120 }} />
        {[50, 100, 150, 200, 300].map((x) => <Chip key={x} label={x + ' г'} onPress={() => setGrams(String(x))} />)}
      </View>
      <View style={{ backgroundColor: palette.mint, borderRadius: 14, padding: 12, marginTop: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: palette.deep, fontWeight: '700' }}>Итого</Text>
        <Text style={{ color: palette.deep, fontWeight: '800' }}>{fmtN((entry.kcal * g) / 100)} ккал</Text>
      </View>
      <Btn title="Сохранить" style={{ marginTop: 14 }} onPress={() => onSave(g)} />
      <Btn title="Удалить из дневника" kind="d" style={{ marginTop: 10, marginBottom: 30 }} onPress={onDelete} />
    </View>
  );
}
