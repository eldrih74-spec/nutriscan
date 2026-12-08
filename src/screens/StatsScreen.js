/* Статистика: калории по дням, вес, БЖУ */
import React, { useState } from 'react';
import { Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useStore } from '../store';
import { fmtN, ruShort, shiftKey, todayKey } from '../calc';
import { Bars, LineChart } from '../components/charts';
import { Btn, Card, Field, Seg, Sub, Title } from '../components/ui';

export default function StatsScreen() {
  const { palette, state, actions } = useStore();
  const [mode, setMode] = useState('7');
  const [logOpen, setLogOpen] = useState(false);
  const [wl, setWl] = useState(String(state.user.weight));

  const n = parseInt(mode, 10);
  const days = [];
  for (let i = n - 1; i >= 0; i--) days.push(shiftKey(todayKey(), -i));
  const kcals = days.map((k) => {
    const d = state.days[k];
    if (!d) return 0;
    let sum = 0;
    Object.values(d.meals).forEach((arr) => arr.forEach((it) => (sum += (it.kcal * it.grams) / 100)));
    return Math.round(sum);
  });
  const active = kcals.filter((k) => k > 0);
  const avgKcal = active.length ? Math.round(active.reduce((a, b) => a + b, 0) / active.length) : 0;
  const okDays = active.filter((k) => k <= state.targets.kcal * 1.1 && k >= state.targets.kcal * 0.5).length;
  const okPct = active.length ? Math.round((okDays / active.length) * 100) : 0;
  const labels = days.map(ruShort);
  const wLabels = state.weights.map((w) => ruShort(w.date));
  const wVals = state.weights.map((w) => w.kg);
  const wDiff = state.weights.length > 1 ? state.weights[state.weights.length - 1].kg - state.weights[0].kg : 0;
  const tDiff = state.user.weight - state.user.targetWeight;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.bg }} contentContainerStyle={{ padding: 16, paddingTop: 54, paddingBottom: 110 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: palette.ink }}>Статистика</Text>
        <Btn title="+ Вес" style={{ width: 110, paddingVertical: 11 }} onPress={() => setLogOpen(true)} />
      </View>
      <Seg options={[['7', 'Неделя'], ['30', 'Месяц']]} value={mode} onChange={setMode} style={{ marginBottom: 14 }} />

      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
        {[['ккал в среднем', fmtN(avgKcal)], ['дней в норме', okPct + '%'], ['кг за период', (wDiff > 0 ? '+' : '') + wDiff.toFixed(1)]].map((s) => (
          <Card key={s[0]} style={{ flex: 1, padding: 12, alignItems: 'center' }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: palette.ink }}>{s[1]}</Text>
            <Text style={{ fontSize: 11, color: palette.mut, fontWeight: '700' }}>{s[0]}</Text>
          </Card>
        ))}
      </View>

      <Card>
        <Title size={16}>🔥 Калории по дням</Title>
        <View style={{ marginTop: 8 }}>
          <Bars labels={labels} values={kcals} target={state.targets.kcal} />
        </View>
        <View style={{ flexDirection: 'row', gap: 14, marginTop: 8 }}>
          <Sub>🟩 съедено</Sub>
          <Sub>цель {fmtN(state.targets.kcal)} ккал</Sub>
        </View>
      </Card>

      <Card style={{ marginTop: 14 }}>
        <Title size={16}>⚖️ Изменение веса</Title>
        <Sub style={{ marginTop: 2 }}>{state.weights.length} записей</Sub>
        {state.weights.length > 1 ? (
          <View style={{ marginTop: 8 }}>
            <LineChart labels={wLabels} values={wVals} />
          </View>
        ) : (
          <Sub style={{ textAlign: 'center', padding: 20 }}>Добавьте минимум 2 записи веса, чтобы увидеть график</Sub>
        )}
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          {[['Текущий', state.user.weight.toFixed(1) + ' кг'], ['Цель', state.user.targetWeight.toFixed(1) + ' кг'], ['Осталось', Math.abs(tDiff).toFixed(1) + ' кг']].map((b) => (
            <View key={b[0]} style={{ flex: 1, backgroundColor: palette.card2, borderRadius: 12, padding: 10 }}>
              <Text style={{ fontSize: 11, color: palette.mut, fontWeight: '700' }}>{b[0]}</Text>
              <Text style={{ fontWeight: '800', fontSize: 16, color: palette.ink }}>{b[1]}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Card style={{ marginTop: 14 }}>
        <Title size={16}>🥗 Средние БЖУ за период</Title>
        <View style={{ marginTop: 8 }}>
          <Bars labels={['Белки', 'Жиры', 'Углев.']} values={avgMacros(state, days)} />
        </View>
      </Card>

      <Modal visible={logOpen} animationType="slide" onRequestClose={() => setLogOpen(false)}>
        <ScrollView style={{ flex: 1, backgroundColor: palette.bg }} contentContainerStyle={{ padding: 18, paddingTop: 50 }}>
          <Title size={20}>Записать вес</Title>
          <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginTop: 12, marginBottom: 6 }}>Вес сегодня, кг</Text>
          <Field value={wl} onChangeText={setWl} keyboardType="decimal-pad" />
          <Btn
            title="Сохранить"
            style={{ marginTop: 14 }}
            onPress={() => {
              const v = parseFloat(wl.replace(',', '.'));
              if (!v || v < 30 || v > 300) return;
              actions.saveWeight(v);
              setLogOpen(false);
            }}
          />
          <Text style={{ color: palette.mut, fontWeight: '700', fontSize: 13, marginTop: 16, marginBottom: 4 }}>История измерений</Text>
          {state.weights.slice().reverse().map((w) => (
            <View key={w.date} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: palette.line }}>
              <Text style={{ color: palette.ink, fontWeight: '700' }}>{ruShort(w.date)}</Text>
              <Text style={{ color: palette.ink, fontWeight: '800' }}>{w.kg.toFixed(1)} кг</Text>
            </View>
          ))}
          <Btn title="Закрыть" kind="s" style={{ marginTop: 16, marginBottom: 30 }} onPress={() => setLogOpen(false)} />
        </ScrollView>
      </Modal>
    </ScrollView>
  );
}

function avgMacros(state, days) {
  const sums = { p: 0, f: 0, c: 0 };
  let cnt = 0;
  days.forEach((k) => {
    const d = state.days[k];
    if (!d) return;
    let has = false;
    Object.values(d.meals).forEach((arr) => arr.forEach((it) => { has = true; sums.p += (it.p * it.grams) / 100; sums.f += (it.f * it.grams) / 100; sums.c += (it.c * it.grams) / 100; }));
    if (has) cnt += 1;
  });
  return [sums.p / cnt || 0, sums.f / cnt || 0, sums.c / cnt || 0].map((x) => Math.round(x || 0));
}
